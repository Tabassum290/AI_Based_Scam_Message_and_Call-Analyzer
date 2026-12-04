# FraudShield

FraudShield is an AI-based scam detection project with separate workflows for suspicious messages and email content. The project includes a web frontend, a Python API backend, MongoDB-backed scan history, and a Chrome extension that scans the currently opened Gmail message.

> **Important:** Model predictions are estimates, not guarantees. A `LEGITIMATE` result does not prove that a message is safe, and a high scam score is not a calibrated real-world probability.

## Features

- **Message Scam Detector** — analyzes message text using the existing message-classification model.
- **Email Scam Detector** — analyzes an email's subject, sender, and body using a separate email-classification model.
- **Email Analysis History** — displays stored email prediction metadata with search, filters, and pagination.
- **Gmail Chrome Extension** — detects the currently opened Gmail message, extracts its visible subject/sender/body, and sends those fields to the Email Scanner API.
- **MongoDB persistence** — stores scan history metadata. Email subject, sender, and body are not stored in the email-history collection.

## Architecture

```text
                         ┌──────────────────────────┐
                         │       React / Vite       │
                         │      Web Frontend        │
                         └────────────┬─────────────┘
                                      │ HTTP
                                      ▼
┌──────────────────────┐   ┌──────────────────────────┐
│ Chrome Extension     │──▶│       FastAPI Backend    │
│ Gmail content script │   │                          │
│ + service worker     │   │  /api/scan                │
└──────────────────────┘   │  /api/scan-email          │
                           │  /api/email-history       │
                           └────────────┬─────────────┘
                                        │
                         ┌──────────────┴──────────────┐
                         ▼                             ▼
                ┌────────────────┐            ┌────────────────┐
                │ Message Model  │            │  Email Model   │
                │ Separate path  │            │ Separate path  │
                └────────────────┘            └────────────────┘
                                        │
                                        ▼
                                ┌──────────────┐
                                │   MongoDB    │
                                │ Scan metadata│
                                └──────────────┘
```

The Message and Email models use separate model services. The Gmail extension uses the Email Scanner endpoint; it does not call the Message Scanner endpoint.

## Repository structure

```text
.
├── backend/
│   ├── main.py
│   ├── model_service.py
│   ├── email_model_service.py
│   ├── db_mongo.py
│   └── requirements.txt
├── browser-extension/
│   ├── manifest.json
│   ├── content.js
│   ├── service-worker.js
│   └── README.md
└── fraudsheild-frontend/
    ├── package.json
    └── src/
```

The frontend directory is intentionally named `fraudsheild-frontend` in this repository.

## Requirements

- Python 3.10+ (use the version compatible with the installed PyTorch/Transformers packages)
- Node.js and npm
- MongoDB connection
- Google Chrome
- Internet connection for the first model download from Hugging Face

## Backend setup

Open a terminal in the repository root:

```bat
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Configure the MongoDB connection using the environment variable(s) expected by `db_mongo.py` in your local setup. Do not commit `.env` files, database credentials, or access tokens.

Start the API from the `backend` directory:

```bat
python -m uvicorn main:app --reload
```

The local API should be available at:

- API root: `http://127.0.0.1:8000/`
- Swagger UI: `http://127.0.0.1:8000/docs`

The first startup may download model files from Hugging Face and can take time. The email model repository configured for this project is `tabassum02/fraudshield-email-model`; the message model repository is `tabassum02/fraudshield-model`.

## Frontend setup

Open a second terminal from the repository root:

```bat
cd fraudsheild-frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (commonly `http://localhost:5173`).

The frontend expects the backend API to be available at the URL configured in `src/Api.js`.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Backend health/root response |
| `POST` | `/api/scan` | Analyze message text with the Message model |
| `POST` | `/api/scan-email` | Analyze email subject, sender, and body with the Email model |
| `GET` | `/api/email-history` | Retrieve email prediction history |
| `GET` | `/api/test-db` | Check database connectivity (if enabled in the current backend) |

### Email scan request

`POST /api/scan-email`

```json
{
  "subject": "Account security notification",
  "sender": "security@example.com",
  "body": "The email body to analyze."
}
```

- `body` is required.
- `subject` is optional.
- `sender` is optional. When supplied through the web UI, it is checked for a basic email-address format.
- The API response includes the verdict, scam prediction score, predicted scam category, category score, model information, and any model notice returned by the service.

### Email history

`GET /api/email-history?limit=100`

The email history stores prediction metadata (for example, verdict, prediction score, category, model name, and timestamp), not the original email text.

## Gmail Chrome extension

See [`browser-extension/README.md`](browser-extension/README.md) for installation and usage.

The extension scans only the currently opened Gmail message. It does not crawl the inbox or automatically inspect unopened emails. The extracted subject, sender, and body are sent to the configured local FraudShield backend for analysis.

## Privacy and security

- Gmail content is read from the currently opened message in the Gmail tab where the extension is active.
- The extension sends the extracted email fields to the configured FraudShield API. With the development configuration, this is `http://127.0.0.1:8000`.
- The email history implementation stores prediction metadata only; it does not store the original email body, subject, or sender.
- Do not expose API tokens, Hugging Face tokens, MongoDB credentials, or `.env` files in source control.
- Before sharing or deploying the extension, review the requested Chrome permissions and update the API host permission to the production HTTPS backend if applicable.
- A locally hosted backend is accessible only while it is running on the user's machine.

## Testing checklist

- [ ] Backend starts and both model services load.
- [ ] `POST /api/scan` still analyzes message text.
- [ ] `POST /api/scan-email` analyzes subject/sender/body independently.
- [ ] Email body validation works.
- [ ] Email history records prediction metadata.
- [ ] Frontend Message Scanner remains functional.
- [ ] Frontend Email Scanner returns a result.
- [ ] Email History search, filters, refresh, and pagination work.
- [ ] Chrome extension loads without manifest or service-worker errors.
- [ ] Opening a Gmail message triggers an email scan.
- [ ] Navigating between messages updates the result.
- [ ] Returning to the inbox hides the result panel.
- [ ] Chrome restart does not break the extension.

## Known limitations

- Gmail extraction depends on Gmail's current page structure and may need maintenance if Gmail changes its DOM.
- The extension analyzes the currently opened email only; it does not scan the whole inbox.
- The prediction score is a model output and should not be interpreted as a calibrated probability of fraud.
- A model can produce false positives and false negatives. Verify suspicious requests independently using trusted channels.
- The development extension uses a local HTTP API URL. Production deployment requires a reachable HTTPS API and corresponding manifest host permissions.

## Disclaimer

FraudShield is an assistive detection tool, not a guarantee of authenticity or safety. Never share passwords, one-time passcodes, payment details, or recovery codes in response to an email. When in doubt, open the service's official app or type its known website address yourself.
