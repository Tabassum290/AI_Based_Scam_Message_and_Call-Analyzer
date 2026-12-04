
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "FRAUDSHIELD_SCAN_EMAIL") {
    return;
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
    return;
  }

  fetch("http://127.0.0.1:8000/api/scan-email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      subject: subject,
      sender: emailSender,
      body: body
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
        error:
          error.message ||
          "Unable to connect to FraudShield Email Scanner."
      });
    });

  return true;
});
