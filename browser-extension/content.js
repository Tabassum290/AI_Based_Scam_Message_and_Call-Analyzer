
(() => {
  const PANEL_ID = "fraudshield-gmail-panel";

  let debounceTimer = null;
  let lastScannedFingerprint = "";
  let latestRequestId = 0;

  function isVisible(element) {
    return (
      element &&
      element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility !== "hidden"
    );
  }

  // Extract the currently opened Gmail email.
  function getOpenedEmail() {
    const bodies = Array.from(
      document.querySelectorAll(".a3s")
    ).filter((element) => {
      return isVisible(element) && element.innerText.trim().length > 0;
    });

    const bodyElement = bodies[bodies.length - 1];

    if (!bodyElement) {
      return null;
    }

    const subject =
      document.querySelector("h2.hP")?.innerText?.trim() || "";

    let senderElement = null;
    let parent = bodyElement.closest(".gs, .adn, .h7");

    for (let i = 0; parent && i < 5; i++) {
      senderElement = parent.querySelector(".gD[email]");

      if (senderElement) {
        break;
      }

      parent = parent.parentElement;
    }

    if (!senderElement) {
      const senders = Array.from(
        document.querySelectorAll(".gD[email]")
      ).filter(isVisible);

      senderElement = senders[senders.length - 1];
    }

    const sender =
      senderElement?.getAttribute("email") ||
      senderElement?.innerText?.trim() ||
      "";

    const body = bodyElement.innerText.trim();

    if (!body) {
      return null;
    }

    return {
      subject,
      sender,
      body
    };
  }

  // Create the FraudShield result panel.
  function createPanel() {
    let panel = document.getElementById(PANEL_ID);

    if (panel) {
      return panel;
    }

    const style = document.createElement("style");

    style.textContent = `
      #${PANEL_ID} {
        position: fixed;
        top: 90px;
        right: 20px;
        width: 340px;
        max-width: calc(100vw - 40px);
        max-height: calc(100vh - 120px);
        overflow-y: auto;
        box-sizing: border-box;
        background: #ffffff;
        color: #1f2937;
        border: 1px solid #e5e7eb;
        border-radius: 16px;
        padding: 20px;
        z-index: 2147483647;
        box-shadow: 0 12px 35px rgba(0, 0, 0, 0.16);
        font-family: Arial, sans-serif;
        font-size: 13px;
        line-height: 1.6;
      }

      #${PANEL_ID} .fs-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 18px;
        padding-bottom: 12px;
        border-bottom: 1px solid #edf0f4;
        font-size: 19px;
        font-weight: 700;
        color: #111827;
      }

      #${PANEL_ID} .fs-close {
        border: none;
        background: #f3f4f6;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        font-size: 20px;
        cursor: pointer;
        color: #6b7280;
      }

      #${PANEL_ID} .fs-close:hover {
        background: #e5e7eb;
      }

      #${PANEL_ID} .fs-status {
        font-size: 15px;
        font-weight: 700;
        margin-bottom: 14px;
        padding: 10px 12px;
        border-radius: 8px;
        background: #f3f4f6;
      }

      #${PANEL_ID}[data-verdict="scam"] .fs-status {
        color: #b42318;
        background: #fef3f2;
      }

      #${PANEL_ID}[data-verdict="safe"] .fs-status {
        color: #027a48;
        background: #ecfdf3;
      }

      #${PANEL_ID}[data-verdict="unknown"] .fs-status {
        color: #344054;
        background: #f2f4f7;
      }

      #${PANEL_ID} .fs-details {
        color: #475467;
        overflow-wrap: anywhere;
      }

      #${PANEL_ID} .fs-details p {
        margin: 9px 0;
        padding-bottom: 7px;
        border-bottom: 1px solid #f2f4f7;
      }

      #${PANEL_ID} .fs-details p:last-child {
        border-bottom: none;
      }

      #${PANEL_ID} .fs-notice {
        margin-top: 12px;
        padding: 10px;
        border-radius: 8px;
        background: #f9fafb;
        color: #667085;
        font-size: 11px;
      }
    `;

    document.head.appendChild(style);

    panel = document.createElement("div");
    panel.id = PANEL_ID;
    panel.dataset.verdict = "unknown";

    const header = document.createElement("div");
    header.className = "fs-header";

    const title = document.createElement("span");
    title.textContent = "FraudShield";

    const closeButton = document.createElement("button");
    closeButton.className = "fs-close";
    closeButton.textContent = "×";
    closeButton.setAttribute("aria-label", "Close FraudShield panel");

    closeButton.addEventListener("click", () => {
      panel.style.display = "none";
    });

    header.append(title, closeButton);

    const status = document.createElement("div");
    status.className = "fs-status";
    status.textContent = "Ready";

    const details = document.createElement("div");
    details.className = "fs-details";

    const notice = document.createElement("div");
    notice.className = "fs-notice";
    notice.textContent =
      "AI prediction score is an estimate, not a guarantee. Always verify suspicious emails independently.";

    panel.append(header, status, details, notice);
    document.body.appendChild(panel);

    return panel;
  }

  function updatePanel(
    statusText,
    detailLines = [],
    verdict = "unknown"
  ) {
    const panel = createPanel();

    panel.style.display = "block";
    panel.dataset.verdict = verdict;

    panel.querySelector(".fs-status").textContent = statusText;

    const details = panel.querySelector(".fs-details");
    details.replaceChildren();

    detailLines.forEach((line) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = line;
      details.appendChild(paragraph);
    });
  }

  // Display the response from the Email Scam Detection API.
  function showScanResult(data, email) {
    const verdict = String(data.verdict || "UNKNOWN").toUpperCase();

    const isScam = verdict === "SCAM";
    const isLegitimate =
      verdict === "LEGITIMATE" || verdict === "LEGIT";

    const displayVerdict = isScam
      ? "SCAM DETECTED"
      : isLegitimate
        ? "LEGITIMATE"
        : verdict;

    const details = [
      `Subject: ${email.subject || "Not provided"}`,
      `Sender: ${email.sender || "Not provided"}`
    ];

    if (
      data.scam_probability !== undefined &&
      data.scam_probability !== null
    ) {
      details.push(
        `Scam probability: ${data.scam_probability}%`
      );
    }

    if (data.scam_category_label) {
      details.push(
        `Scam category: ${data.scam_category_label}`
      );
    } else if (data.scam_category) {
      details.push(
        `Scam category: ${data.scam_category}`
      );
    }

    if (
      data.category_probability !== undefined &&
      data.category_probability !== null
    ) {
      details.push(
        `Category confidence: ${data.category_probability}%`
      );
    }

    if (data.model) {
      details.push(`Model: ${data.model}`);
    }

    updatePanel(
      `Result: ${displayVerdict}`,
      details,
      isScam ? "scam" : isLegitimate ? "safe" : "unknown"
    );
  }

  // Send the opened email to the Email Scanner API.
  function scanOpenedEmail() {
    const email = getOpenedEmail();

    if (!email) {
      latestRequestId++;

      const panel = document.getElementById(PANEL_ID);

      if (panel) {
        panel.style.display = "none";
      }

      lastScannedFingerprint = "";
      return;
    }

    const fingerprint = JSON.stringify({
      subject: email.subject,
      sender: email.sender,
      body: email.body
    });

    if (fingerprint === lastScannedFingerprint) {
      return;
    }

    lastScannedFingerprint = fingerprint;

    const requestId = ++latestRequestId;

    updatePanel(
      "Analyzing opened email...",
      [
        `Subject: ${email.subject || "Not provided"}`,
        "Sending email content to the local FraudShield Email Model."
      ]
    );

    chrome.runtime.sendMessage(
      {
        type: "FRAUDSHIELD_SCAN_EMAIL",
        subject: email.subject,
        sender: email.sender,
        body: email.body.slice(0, 12000)
      },
      (response) => {
        if (requestId !== latestRequestId) {
          return;
        }

        if (chrome.runtime.lastError) {
          updatePanel(
            "Connection error",
            [
              chrome.runtime.lastError.message,
              "Make sure the FraudShield backend is running."
            ]
          );

          return;
        }

        if (!response || !response.ok) {
          updatePanel(
            "Scan failed",
            [
              response?.error || "Could not scan this email."
            ]
          );

          return;
        }

        showScanResult(response.data, email);
      }
    );
  }

  // Gmail is a single-page application.
  function scheduleScan() {
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
      scanOpenedEmail();
    }, 1000);
  }

  const observer = new MutationObserver(() => {
    scheduleScan();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });

  // Initial scan after Gmail loads.
  setTimeout(scanOpenedEmail, 1500);
})();
