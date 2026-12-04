# FraudShield Gmail Chrome Extension

The FraudShield extension scans the **currently opened Gmail message** and displays the Email Model's prediction in a floating panel.

## What it does

1. Runs a content script on `https://mail.google.com/*`.
2. Detects the currently opened Gmail message.
3. Extracts the visible subject, sender email address, and message body.
4. Sends those fields through the extension service worker to `POST http://127.0.0.1:8000/api/scan-email`.
5. Displays the verdict, scam prediction score, predicted category, and category confidence when provided by the API.

The extension does not scan unopened messages or crawl the inbox.

## Files

- `manifest.json` — Chrome Manifest V3 configuration and permissions.
- `content.js` — Gmail page detection, email extraction, and result panel.
- `service-worker.js` — receives the content-script message and calls the local Email Scanner API.

## Prerequisites

- Google Chrome
- FraudShield backend running locally at `http://127.0.0.1:8000`
- Email model successfully loaded by the backend

Start the backend from the `backend` directory:

```bat
venv\Scripts\activate
python -m uvicorn main:app --reload
```

## Install in Chrome (Developer mode)

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose the repository's `browser-extension` folder (the folder containing `manifest.json`).
5. Confirm that FraudShield appears in the extensions list.
6. Open or refresh Gmail at `https://mail.google.com/`.

When a message is opened, the extension should display the FraudShield analysis panel. Navigate to another message to test that the panel updates.

After editing extension files, return to `chrome://extensions`, click the extension's **Reload** control, and refresh the Gmail tab.

## API request

The service worker sends a JSON request to:

`POST http://127.0.0.1:8000/api/scan-email`

Example request:

```json
{
  "subject": "Example subject",
  "sender": "sender@example.com",
  "body": "Example email body"
}
```

The email body is required by the backend. Subject and sender may be empty.

## Permissions

The current manifest requests:

- `storage`
- Host access to `https://mail.google.com/*`
- Host access to `http://127.0.0.1:8000/*`

The Gmail host permission allows the content script to run on Gmail. The local API host permission allows the extension service worker to call the local FraudShield backend. Review permissions before distributing the extension.

## Privacy

- The extension reads the currently opened Gmail message to extract its subject, sender, and body.
- Those extracted fields are sent to the configured FraudShield backend for analysis.
- The email-history feature stores prediction metadata only; it does not store the original email content.
- The extension does not automatically inspect unopened emails or the entire inbox.
- Do not share screenshots or logs containing private email content, credentials, or personal information.

## Troubleshooting

### Panel does not appear

- Confirm the backend is running.
- Confirm the Email Model loaded successfully in the backend terminal.
- Confirm the extension is enabled at `chrome://extensions`.
- Reload the extension and refresh Gmail.
- Open a message (not only the inbox list).

### Connection error

- Open `http://127.0.0.1:8000/docs` and confirm the API is reachable.
- Confirm the backend exposes `POST /api/scan-email`.
- Check the extension's service-worker errors from `chrome://extensions` → FraudShield → **Service worker**.

### Results do not update when navigating

- Wait briefly after opening the next message.
- Refresh the Gmail tab.
- Check the content script and service-worker errors in Chrome's extension page.

### Extension changes do not appear

1. Save the changed files.
2. Open `chrome://extensions`.
3. Click **Reload** on FraudShield.
4. Refresh the Gmail tab.

## Limitations

- Gmail's internal DOM selectors can change, which may require updates to the content script.
- Only the currently opened message is analyzed.
- The model score is an estimate, not a calibrated real-world probability or a guarantee.
- False positives and false negatives are possible.
- The current manifest and service worker target a local development backend. For production, use a reachable HTTPS API and update the host permissions accordingly.
