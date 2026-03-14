# Crisis Grid — Smart Power Infrastructure Failure Detection

AI-powered BESCOM Bangalore grid monitoring with Amazon Bedrock decision support,
cascade failure simulation, and real-time anomaly detection.

## AWS Services Used
| Service | Purpose |
|---------|---------|
| Amazon Bedrock (Meta Llama 3 70B) | AI fault analysis, cascade risk, citizen alerts |
| AWS Lambda | Inference + Bedrock proxy + alert processor |
| Amazon API Gateway | REST API for dashboard |
| Amazon S3 | Dataset + ML model storage |
| Amazon DynamoDB | Fault event log + historical data |
| Amazon SNS | Citizen + operator notifications |

## Kiro MCP
AWS Documentation MCP server configured at `.kiro/settings/mcp.json`

## Quick Start

### 1. Install Python deps
```bash
pip install -r requirements.txt
```

### 2. Deploy AWS infrastructure (one-time)
```bash
python deploy/setup_aws.py
```
This creates: S3 bucket, DynamoDB table, SNS topic, Lambda, API Gateway.
Saves API URL to `dashboard/.env` automatically.

### 3. Generate dataset + upload to S3
```bash
python pipeline/preprocess.py
```

### 4. Train ML models
```bash
python models/train_models.py
```

### 5. Run dashboard
```bash
cd dashboard && npm run dev
```
Open http://localhost:5173

## IAM Permissions Required
Your IAM user needs:
- AmazonS3FullAccess
- AWSLambda_FullAccess
- AmazonAPIGatewayAdministrator
- IAMFullAccess
- AmazonDynamoDBFullAccess
- AmazonBedrockFullAccess
- AmazonSNSFullAccess

## Enable Bedrock Model Access
1. Go to AWS Console → Amazon Bedrock → Model Access
2. Request access to: Anthropic Claude 3.7 Sonnet
3. Wait for approval (usually instant)

## Kiro Spec
See `.kiro/specs/crisis-grid-power.md`
