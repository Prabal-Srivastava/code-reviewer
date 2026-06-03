import boto3
import json

try:
    # 1. Start the runtime client pointing directly to Mumbai
    client = boto3.client(service_name="bedrock-runtime", region_name="ap-south-1")

    # 2. Use the APAC cross-region inference profile for Amazon Nova Lite
    model_id = "apac.amazon.nova-lite-v1:0"

    body_payload = json.dumps({
        "inferenceConfig": {"maxTokens": 50, "temperature": 0.1},
        "messages": [
            {"role": "user", "content": [{"text": "Respond with the single word 'Connected' only."}]}
        ]
    })

    # 3. Request execution
    response = client.invoke_model(
        body=body_payload,
        modelId=model_id,
        accept="application/json",
        contentType="application/json"
    )

    # 4. Extract data using Nova response schema
    response_body = json.loads(response.get("body").read())
    output_text = response_body["output"]["message"]["content"][0]["text"].strip()

    print("\n✅ --- CONFIGURATION SUCCESSFUL ---")
    print(f"Bedrock API Connection Status: {output_text}")
    print(f"Region: ap-south-1 (Mumbai) | Model: {model_id}\n")

except Exception as e:
    print("\n❌ --- CONFIGURATION FAILED ---")
    print(f"Error Diagnostic String: {str(e)}\n")
