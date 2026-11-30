
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "FRAUDSHIELD_SCAN_EMAIL") {
    return;
  }

  const emailText =
    typeof message.text === "string" ? message.text.trim() : "";

  if (!emailText) {
    sendResponse({
      ok: false,
      error: "No email text provided."
    });
    return;
  }

  fetch("http://127.0.0.1:8000/api/scan", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      text: emailText.slice(0, 2000)
    })
  })
    .then(async (response) => {
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || `Backend error: ${response.status}`
        );
      }

      sendResponse({
        ok: true,
        data: data
      });
    })
    .catch((error) => {
      sendResponse({
        ok: false,
        error: error.message || "Unable to connect to FraudShield backend."
      });
    });

  // Keep the message channel open for the asynchronous response.
  return true;
});
