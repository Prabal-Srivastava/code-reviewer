# 1. Specify the cloud provider and region
provider "aws" {
  region = "us-east-1"
}

# 2. Define a security group resource
resource "aws_security_group" "web_sg" {
  name        = "web-server-sg"
  description = "Allow web traffic"

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# 3. Define the virtual machine resource
resource "aws_instance" "web_server" {
  ami           = "ami-0c55b159cbfafe1f0" # Ubuntu image ID
  instance_type = "t2.micro"

  # Link the security group defined above
  vpc_security_group_ids = [aws_security_group.web_sg.id]

  tags = {
    Name = "MyFirstWebServer"
  }
}
