# RAG Chat — Technical Reference

Retrieval-Augmented Generation (RAG) chat lets users upload any text file, index it into overlapping chunks stored in MongoDB, then ask natural-language questions that are answered by Amazon Nova Lite using only the retrieved context.

---

## Architecture Overview

```
User uploads file
      │
      ▼
Frontend reads file as text
      │
      ▼
POST /api/rag/index  ──►  chunk_text()  ──►  get_embedding() per chunk  ──►  MongoDB rag_chunks
      │
      ▼
User types question
      │
      ▼
POST /api/rag/chat  ──►  get_embedding(question)  ──►  cosine_similarity() top-K  ──►  Amazon Bedrock Nova Lite  ──►  answer
```

---

## Environment Variables

```env
# ─── RAG ───────────────────────────────────────────────────────────────────────
RAG_CHUNK_SIZE=500        # words per chunk
RAG_CHUNK_OVERLAP=50      # overlapping words between consecutive chunks
RAG_TOP_K=5               # number of top chunks retrieved per question
```

---

## Backend — `Backend/main.py`

### Configuration

```python
RAG_CHUNK_SIZE    = int(os.getenv("RAG_CHUNK_SIZE", 500))
RAG_CHUNK_OVERLAP = int(os.getenv("RAG_CHUNK_OVERLAP", 50))
RAG_TOP_K         = int(os.getenv("RAG_TOP_K", 5))
```

---

### MongoDB Collection: `rag_chunks`

Created and indexed at startup:

```python
rag_collection = db["rag_chunks"]
await rag_collection.create_indexes([
    IndexModel(
        [("userEmail", ASCENDING), ("sessionId", ASCENDING)],
        name="rag_session_idx"
    ),
])
```

Document shape per chunk:

```json
{
  "userEmail":   "user@example.com",
  "sessionId":   "rag_1717000000000",
  "fileName":    "myfile.py",
  "chunkIndex":  0,
  "text":        "...chunk content...",
  "embedding":   [0.12, 0.04, ...],   // 128-dim float array
  "createdAt":   "2024-01-01T00:00:00Z"
}
```

---

### DB Helper Functions

```python
async def db_save_chunks(docs: list) -> None:
    """Bulk-insert RAG chunk documents."""
    if rag_collection is not None:
        await rag_collection.insert_many(docs)


async def db_get_chunks(email: str, session_id: str) -> list:
    """Return all chunks for a RAG session."""
    if rag_collection is not None:
        cursor = rag_collection.find(
            {"userEmail": email, "sessionId": session_id},
            {"_id": 0}
        )
        return await cursor.to_list(length=2000)
    return []


async def db_delete_chunks(email: str, session_id: str) -> None:
    """Remove all chunks for a RAG session."""
    if rag_collection is not None:
        await rag_collection.delete_many({"userEmail": email, "sessionId": session_id})
```

---

### Chunking & Embedding Utilities

```python
def chunk_text(text: str, chunk_size: int = RAG_CHUNK_SIZE,
               overlap: int = RAG_CHUNK_OVERLAP) -> List[str]:
    """Split text into overlapping chunks by word boundaries."""
    words = text.split()
    chunks, i = [], 0
    while i < len(words):
        chunk = " ".join(words[i: i + chunk_size])
        chunks.append(chunk)
        i += chunk_size - overlap
    return chunks


def get_embedding(text: str) -> List[float]:
    """
    Keyword-hash pseudo-embedding (128-dim) using SHA-256.
    Used because Bedrock Titan Embed is unavailable in ap-south-1.
    """
    import hashlib
    words = text.lower().split()
    vec = [0.0] * 128
    for word in words[:50]:
        h = int(hashlib.sha256(word.encode()).hexdigest(), 16)
        vec[h % 128] += 1.0
    magnitude = sum(x * x for x in vec) ** 0.5
    if magnitude > 0:
        vec = [x / magnitude for x in vec]
    return vec


def cosine_similarity(a: List[float], b: List[float]) -> float:
    """Dot-product cosine similarity."""
    return sum(x * y for x, y in zip(a, b))
```

---

### Pydantic Schemas

```python
class RagIndexRequest(BaseModel):
    sessionId: str
    content: str       # raw file text sent from frontend
    fileName: str


class RagChatRequest(BaseModel):
    sessionId: str
    question: str
```

---

### API Routes

#### `POST /api/rag/index`

Rate limit: **10/minute · 30/day**

Chunks the file content, embeds each chunk, and stores them in MongoDB for the session.

```python
@app.post("/api/rag/index")
@limiter.limit("10/minute;30/day")
async def rag_index(
    request: Request,
    body: RagIndexRequest,
    current_user: str = Depends(verify_current_user),
):
    await db_delete_chunks(current_user, body.sessionId)   # clear old session

    content = _sanitize(body.content, max_len=200_000)
    if not content.strip():
        raise HTTPException(400, "No content to index.")

    chunks = chunk_text(content)

    docs = []
    for idx, chunk in enumerate(chunks):
        embedding = get_embedding(chunk)
        docs.append({
            "userEmail": current_user,
            "sessionId": body.sessionId,
            "fileName":  body.fileName,
            "chunkIndex": idx,
            "text":      chunk,
            "embedding": embedding,
            "createdAt": datetime.now(timezone.utc),
        })

    await db_save_chunks(docs)
    return {"indexed": len(docs), "sessionId": body.sessionId}
```

**Request body:**
```json
{
  "sessionId": "rag_1717000000000",
  "content": "...full file text...",
  "fileName": "myfile.py"
}
```

**Response:**
```json
{
  "indexed": 42,
  "sessionId": "rag_1717000000000"
}
```

---

#### `POST /api/rag/chat`

Rate limit: **15/minute · 100/day**

Embeds the question, retrieves top-K chunks via cosine similarity, and sends them with the question to Amazon Nova Lite for a grounded answer.

```python
@app.post("/api/rag/chat")
@limiter.limit("15/minute;100/day")
async def rag_chat(
    request: Request,
    body: RagChatRequest,
    current_user: str = Depends(verify_current_user),
):
    all_chunks = await db_get_chunks(current_user, body.sessionId)
    if not all_chunks:
        raise HTTPException(404, "No indexed content found. Upload and index a file first.")

    question = _sanitize(body.question, max_len=1000)
    if not question.strip():
        raise HTTPException(400, "Question cannot be empty.")

    q_vec = get_embedding(question)

    scored = [
        (cosine_similarity(q_vec, c["embedding"]), c["text"])
        for c in all_chunks
    ]
    scored.sort(key=lambda x: x[0], reverse=True)
    top_chunks = [text for _, text in scored[:RAG_TOP_K]]

    context = "\n\n---\n\n".join(top_chunks)
    prompt = (
        f"You are a code assistant. Answer the question using ONLY the context below.\n\n"
        f"CONTEXT:\n{context}\n\nQUESTION: {question}\n\nANSWER:"
    )

    body_payload = json.dumps({
        "inferenceConfig": {"maxTokens": 1024, "temperature": 0.2},
        "messages": [{"role": "user", "content": [{"text": prompt}]}],
    })

    resp = bedrock_client.invoke_model(
        body=body_payload,
        modelId=BEDROCK_MODEL_ID,
        accept="application/json",
        contentType="application/json",
    )
    raw = json.loads(resp["body"].read().decode())
    answer = raw["output"]["message"]["content"][0]["text"].strip()
    return {"answer": answer, "chunksUsed": len(top_chunks)}
```

**Request body:**
```json
{
  "sessionId": "rag_1717000000000",
  "question": "What does the authenticate function do?"
}
```

**Response:**
```json
{
  "answer": "The authenticate function verifies the JWT token...",
  "chunksUsed": 5
}
```

---

## Frontend — `Frontend/src/pages/Dashboard.jsx`

### `RagChatPanel` Component

The RAG Chat tab in the dashboard. Handles file upload, indexing, chat history, and question submission.

**State:**

| State | Type | Description |
|---|---|---|
| `file` | `File \| null` | Currently loaded file |
| `sessionId` | `string` | Unique session ID (`rag_<timestamp>`) |
| `indexed` | `boolean` | Whether the file has been indexed |
| `indexing` | `boolean` | Indexing in progress |
| `messages` | `Array` | Chat history `[{ role, text }]` |
| `input` | `string` | Current question input |
| `thinking` | `boolean` | Waiting for Bedrock response |

**Key handlers:**

```jsx
// Index a file when selected
const handleIndex = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  setFile(f);
  setIndexed(false);
  setMessages([]);
  setIndexing(true);
  try {
    const text = await f.text();
    const data = await apiFetch("/api/rag/index", {
      method: "POST",
      token: user.token,
      body: JSON.stringify({ sessionId, content: text, fileName: f.name }),
    });
    setIndexed(true);
    showToast(`Indexed ${data.indexed} chunks from ${f.name}`, "success");
  } catch (err) {
    setFile(null);
    showToast(err.message, "error");
  } finally { setIndexing(false); }
};

// Send a question
const handleAsk = async () => {
  if (!input.trim() || !indexed) return;
  const q = input.trim();
  setInput("");
  setMessages(prev => [...prev, { role: "user", text: q }]);
  setThinking(true);
  try {
    const data = await apiFetch("/api/rag/chat", {
      method: "POST",
      token: user.token,
      body: JSON.stringify({ sessionId, question: q }),
    });
    setMessages(prev => [...prev, { role: "assistant", text: data.answer }]);
  } catch (err) { showToast(err.message, "error"); }
  finally { setThinking(false); }
};
```

**UI features:**
- Upload button (purple → green after indexing)
- Indexing progress indicator with spinner
- Chat message bubbles (user = purple right, assistant = slate left)
- Animated "Thinking..." indicator (three pulsing dots)
- "Clear Chat" button
- "New File" button to reset the session
- Enter key to send (Shift+Enter for newline)

---

## Frontend — `Frontend/src/utils/apiFetch.js`

Shared fetch wrapper used by all RAG API calls:

```js
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function apiFetch(path, { token, ...options } = {}) {
  const headers = { ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (res.status === 429) {
    const retryAfter = res.headers.get('Retry-After') || '60';
    const err = new Error(`Rate limit reached — please wait ${retryAfter}s before retrying.`);
    err.status = 429;
    err.retryAfter = Number(retryAfter);
    throw err;
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.detail || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return res.json();
}
```

---

## Dependencies

### Backend (`Backend/requirements.txt`)

| Package | Purpose |
|---|---|
| `fastapi` | API framework |
| `motor` | Async MongoDB driver |
| `pymongo` | MongoDB index models |
| `boto3` | AWS Bedrock client |
| `slowapi` | Rate limiting |
| `python-dotenv` | `.env` loading |

### Frontend (`Frontend/package.json`)

| Package | Purpose |
|---|---|
| `react` | UI framework |
| `framer-motion` | Animations (indexing spinner, thinking dots) |
| `lucide-react` | Icons (`MessageSquare`, `Upload`, `Send`, etc.) |

---

## Session Flow

```
1. User opens "RAG Chat" tab (scopeTab === "rag_chat")
2. A new sessionId is generated: `rag_<Date.now()>`
3. User clicks "Upload File" → file text is read client-side
4. POST /api/rag/index  →  chunks stored in MongoDB
5. User types question + Enter (or clicks Send)
6. POST /api/rag/chat   →  top-K chunks retrieved → Bedrock → answer displayed
7. User clicks "New File" → sessionId resets, old chunks stay in DB (isolated by sessionId)
8. User clicks "Clear Chat" → messages cleared locally (DB chunks preserved)
```

---

## Rate Limits

| Endpoint | Per Minute | Per Day |
|---|---|---|
| `POST /api/rag/index` | 10 | 30 |
| `POST /api/rag/chat` | 15 | 100 |

Exceeding limits returns HTTP 429 with a `Retry-After` header. The frontend displays the wait time via `showToast`.

---

## Notes

- **Embedding approach:** SHA-256 keyword-hash (128-dim) is used instead of Bedrock Titan Embed because the Titan Embed model is not available in `ap-south-1`. This is a functional substitute for keyword-heavy code files.
- **Session isolation:** Each upload creates a new `sessionId`. Chunks from different sessions cannot be mixed.
- **Content limit:** Files are sanitized and capped at 200,000 characters on index, and questions at 1,000 characters.
- **Answer grounding:** The Nova Lite prompt explicitly instructs the model to answer using ONLY the retrieved context, reducing hallucination.
