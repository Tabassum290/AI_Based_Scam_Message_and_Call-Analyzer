
(() => {
  const PANEL_ID = "fraudshield-gmail-panel";

  let debounceTimer = null;
  let lastScannedFingerprint = "";
  let latestRequestId = 0;

  // Check whether an element is visible.
  function isVisible(element) {
    return (
      element &&
      element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility !== "hidden"
    );
  }

  // Detect the currently opened Gmail email.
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
      document.querySelector("h2.hP")?.innerText?.trim() ||
      "No subject";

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
      "Unknown sender";

    const body = bodyElement.innerText.trim();

    const text = [
      `Subject: ${subject}`,
      `From: ${sender}`,
      "",
      body
    ].join("\n");

    return {
      subject,
      sender,
      text
    };
  }

  // Create the professional FraudShield panel.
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
        width: 330px;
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
    closeButton.setAttribute(
      "aria-label",
      "Close FraudShield panel"
    );

    closeButton.addEventListener("click", () => {
      panel.style.display = "none";
    });

    header.append(title, closeButton);

    const status = document.createElement("div");
    status.className = "fs-status";
    status.textContent = "Ready";

    const details = document.createElement("div");
    details.className = "fs-details";

    panel.append(header, status, details);
    document.body.appendChild(panel);

    return panel;
  }

  // Update panel content safely.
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

  // Display the AI scan result.
  function showScanResult(data, email) {
    const verdict = String(data.verdict || "Unknown").toUpperCase();

    const isScam =
      verdict.includes("SCAM") && !verdict.includes("NOT");

    const details = [
      `Subject: ${email.subject}`,
      `Sender: ${email.sender}`
    ];

    if (data.score !== undefined && data.score !== null) {
      details.push(`Scam score: ${data.score}%`);
    }

    if (data.risk_level) {
      details.push(`Risk level: ${data.risk_level}`);
    }

    if (data.type_label || data.type) {
      details.push(`Category: ${data.type_label || data.type}`);
    }

    if (data.message) {
      details.push(data.message);
    }

    // Format indicators correctly.
    if (Array.isArray(data.flags) && data.flags.length > 0) {
      const flagTexts = data.flags.slice(0, 4).map((flag) => {
        if (typeof flag === "string") {
          return flag;
        }

        return (
          flag.label ||
          flag.name ||
          flag.description ||
          flag.type ||
          JSON.stringify(flag)
        );
      });

      details.push(`Indicators: ${flagTexts.join(", ")}`);
    }

    updatePanel(
      `Result: ${verdict}`,
      details,
      isScam ? "scam" : "safe"
    );
  }

  // Send email content to the local FraudShield backend.
  function scanOpenedEmail() {
    const email = getOpenedEmail();

    if (!email) {
      const panel = document.getElementById(PANEL_ID);

      if (panel) {
        panel.style.display = "none";
      }

      return;
    }

    const emailText = email.text.slice(0, 2000);
    const fingerprint = emailText;

    // Avoid scanning the same email repeatedly.
    if (fingerprint === lastScannedFingerprint) {
      return;
    }

    lastScannedFingerprint = fingerprint;

    const requestId = ++latestRequestId;

    updatePanel(
      "Analyzing opened email...",
      [
        `Subject: ${email.subject}`,
        "Sending content to local FraudShield AI model."
      ]
    );

    chrome.runtime.sendMessage(
      {
        type: "FRAUDSHIELD_SCAN_EMAIL",
        text: emailText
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
              response?.error ||
              "Could not scan this email."
            ]
          );

          return;
        }

        showScanResult(response.data, email);
      }
    );
  }

  // Gmail is a single-page application.
  // Watch for changes when another email is opened.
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
