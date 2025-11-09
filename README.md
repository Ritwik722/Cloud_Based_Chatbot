
# Cloud‑Based Chatbot for College Admin FAQs (Ready-to-Run)

## Quick Start (Local Demo)

Requirements: Node.js 18+

```bash
cd backend
npm install
npm run dev
```
Open the UI:
```bash
# In another terminal
# Serve the static frontend (any static server). Easiest:
npx serve ../frontend -p 5500
# Then open http://localhost:5500 in your browser
# The frontend calls http://localhost:8080/chat
```

**What works locally?**
- A minimal NLU (token overlap) serves answers from `dataset/faqs.json`.
- Endpoint `POST /chat` accepts `{ "message": "your question" }` and returns the best FAQ answer.
- Health check: `GET /healthz`.

## Cloud Webhook (Dialogflow CX)

This backend also exposes a **Dialogflow CX**-compatible webhook at `POST /webhook/cx`.

- In CX, set **Fulfillment → Webhook** URL to your deployed service URL.
- In each Intent, set the **tag** to the desired `intent_name` from `dataset/faqs.json` (e.g., `fees_and_payment`).
- The webhook returns the `answer_html` for that tag.

### Deploy to Cloud Run

1. **Build and push container**
   ```bash
   cd backend
   docker build -t gcr.io/PROJECT_ID/cloud-faq-chatbot:v1 .
   docker push gcr.io/PROJECT_ID/cloud-faq-chatbot:v1
   ```

## Files & Structure

```
cloud-faq-chatbot/
├─ dataset/
│  ├─ faqs.json                 # Q–A knowledge base (edit here)
│  └─ faqs.csv                  # Same content in CSV for convenience
├─ backend/
│  ├─ server.js                 # Express server: /chat and /webhook/cx
│  ├─ package.json              # Node dependencies & scripts
│  ├─ Dockerfile                # Container for Cloud Run or any host
│  ├─ tools/
│  │  └─ seed_local.js          # Placeholder for seeding (not needed locally)
│  └─ test.js                   # Example local test against /chat
└─ frontend/
   └─ index.html                # Minimal web widget calling /chat
```

## Extending the Dataset

Add entries to `dataset/faqs.json`. Each item:
```json
{
  "intent_name": "fees_and_payment",
  "question_canonical": "How can I pay my semester fees?",
  "paraphrases": ["Fee payment options", "How to pay college fees"],
  "answer_html": "Pay via online portal...",
  "tags": ["finance"],
  "confidence_threshold": 0.45
}
```
Restart the backend to reload.
