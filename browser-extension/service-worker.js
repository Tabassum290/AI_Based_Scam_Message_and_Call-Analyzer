
"use strict";

const API_URL = "http://127.0.0.1:8000/api/scan-email";
const MESSAGE_TYPE = "FRAUDSHIELD_SCAN_EMAIL";

console.log("[FraudShield] Service worker started.");

// Handle requests from Gmail content.js.
chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {

    if (message?.type !== MESSAGE_TYPE) {
      return false;
    }

    // Only accept requests from the Gmail content script.
    if (
      !sender.url ||
      !sender.url.startsWith("https://mail.google.com/")
    ) {
      sendResponse({
        ok: false,
        error: "Unauthorized extension request."
      });

      return false;
    }

    const subject =
      typeof message.subject === "string"
        ? message.subject.trim()
        : "";

    const emailSender =
      typeof message.sender === "string"
        ? message.sender.trim()
        : "";

    const body =
      typeof message.body === "string"
        ? message.body.trim()
        : "";

    if (!body) {
      sendResponse({
        ok: false,
        error: "Email body is required."
      });

      return false;
    }

    // Keep the message channel open while the API request runs.
    scanEmail({
      subject,
      sender: emailSender,
      body
    })
      .then(result => {
        sendResponse({
          ok: true,
          data: result
        });
      })
      .catch(error => {
        console.error("[FraudShield] Scan error:", error);

        sendResponse({
          ok: false,
          error: error.message ||
            "Unable to connect to FraudShield backend."
        });
      });

    return true;
  }
);

// ============================================
// EMAIL SCAN API
// ============================================

async function scanEmail(email) {
  const controller = new AbortController();

  // Allow enough time for the AI model to perform inference.
  const timeout = setTimeout(() => {
    controller.abort();
  }, 120000);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(email),
      signal: controller.signal
    });

    const responseText = await response.text();

    let data;

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      throw new Error(
        "Backend returned an invalid response."
      );
    }

    if (!response.ok) {
      const detail =
        typeof data.detail === "string"
          ? data.detail
          : `Backend returned HTTP ${response.status}`;

      throw new Error(detail);
    }

    return data;

  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(
        "Email scanning timed out. Please try again."
      );
    }

    if (
      error instanceof TypeError ||
      error.message === "Failed to fetch"
    ) {
      throw new Error(
        "Cannot connect to backend. Check whether FastAPI is running at 127.0.0.1:8000."
      );
    }

    throw error;

  } finally {
    clearTimeout(timeout);
  }
}
