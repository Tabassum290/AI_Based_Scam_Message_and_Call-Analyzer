
(() => {
  "use strict";

  // ============================================
  // FRAUDSHIELD GMAIL CONTENT SCRIPT
  // ============================================

  const PANEL_ID = "fraudshield-gmail-panel";
  const STYLE_ID = "fraudshield-gmail-style";
  const MESSAGE_TYPE = "FRAUDSHIELD_SCAN_EMAIL";

  const ROUTE_SETTLE_TIME = 900;
  const STABILITY_INTERVAL = 350;
  const MAX_EMAIL_LENGTH = 12000;

  let currentRoute = location.hash;
  let routeChangedAt = Date.now();

  let scanTimer = null;
  let stableTimer = null;

  let candidateFingerprint = "";
  let scannedFingerprint = "";

  let latestRequestId = 0;
  let scanning = false;

  let observer = null;
  let periodicCheck = null;

  // ============================================
  // 1. UTILITIES
  // ============================================

  function log(...args) {
    console.log("[FraudShield]", ...args);
  }

  function isVisible(element) {
    return Boolean(
      element &&
      element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility !== "hidden"
    );
  }

  function getRoute() {
    return location.hash || "";
  }

  function getEmailRouteId() {
    const hash = getRoute();

    // Gmail message URLs generally contain a message ID
    // after the mailbox/search route.
    const parts = hash.split("/").filter(Boolean);

    if (parts.length < 2) {
      return "";
    }

    return parts[parts.length - 1];
  }

  // ============================================
  // 2. EMAIL EXTRACTION
  // ============================================

  function getOpenedEmail() {
    const subjectElement =
      document.querySelector("h2.hP");

    if (!subjectElement || !isVisible(subjectElement)) {
      return null;
    }

    const bodyElements = Array.from(
      document.querySelectorAll(".a3s")
    ).filter(element => {
      return (
        isVisible(element) &&
        element.innerText.trim().length > 0
      );
    });

    if (!bodyElements.length) {
      return null;
    }

    // The last visible body normally belongs to the
    // currently opened message in the conversation.
    const bodyElement = bodyElements[bodyElements.length - 1];

    const subject = subjectElement.innerText.trim();
    const body = bodyElement.innerText.trim();

    if (!body) {
      return null;
    }

    let senderElement = null;

    let parent = bodyElement.closest(".gs, .adn, .h7");

    for (let i = 0; parent && i < 6; i++) {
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

    return {
      subject,
      sender,
      body
    };
  }

  function createFingerprint(email, route) {
    return JSON.stringify({
      route,
      subject: email.subject,
      sender: email.sender,
      body: email.body
    });
  }

  // ============================================
  // 3. PANEL STYLES
  // ============================================

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }

    const style = document.createElement("style");

    style.id = STYLE_ID;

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
        box-shadow: 0 12px 35px rgba(0,0,0,0.16);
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
  }

  // ============================================
  // 4. PANEL CREATION AND DISPLAY
  // ============================================

  function createPanel() {
    let panel = document.getElementById(PANEL_ID);

    if (panel) {
      return panel;
    }

    injectStyles();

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
    closeButton.setAttribute("aria-label", "Close panel");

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
      "AI prediction is an estimate, not a guarantee. Always verify suspicious emails independently.";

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

    detailLines.forEach(line => {
      const paragraph = document.createElement("p");
      paragraph.textContent = line;
      details.appendChild(paragraph);
    });
  }

  function hidePanel() {
    const panel = document.getElementById(PANEL_ID);

    if (panel) {
      panel.style.display = "none";
    }
  }

  // ============================================
  // 5. RESET WHEN EMAIL CHANGES
  // ============================================

  function resetForNewRoute() {
    latestRequestId++;

    candidateFingerprint = "";
    scannedFingerprint = "";

    scanning = false;

    clearTimeout(scanTimer);
    clearTimeout(stableTimer);

    hidePanel();

    log("Gmail navigation detected:", currentRoute);
  }

  // ============================================
  // 6. RESULT DISPLAY
  // ============================================

  function showResult(data, email, requestId) {
    if (requestId !== latestRequestId) {
      return;
    }

    const verdict = String(
      data?.verdict || "UNKNOWN"
    ).toUpperCase();

    const isScam = verdict === "SCAM";

    const isLegitimate =
      verdict === "LEGITIMATE" ||
      verdict === "LEGIT";

    const displayVerdict = isScam
      ? "SCAM DETECTED"
      : isLegitimate
        ? "LEGITIMATE"
        : verdict;

    const details = [
      `Subject: ${email.subject || "Not provided"}`,
      `Sender: ${email.sender || "Not provided"}`
    ];

    if (data.scam_probability != null) {
      details.push(
        `Scam score: ${data.scam_probability}%`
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

    if (data.category_probability != null) {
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

  // ============================================
  // 7. SEND REQUEST TO SERVICE WORKER
  // ============================================

  function requestScan(email, fingerprint) {
    const requestId = ++latestRequestId;

    scanning = true;
    scannedFingerprint = fingerprint;

    updatePanel(
      "Analyzing opened email...",
      [
        `Subject: ${email.subject || "Not provided"}`,
        "FraudShield AI is analyzing this email."
      ]
    );

    const runtime = globalThis.chrome?.runtime;

    if (!runtime || !runtime.sendMessage) {
      scanning = false;

      updatePanel("Extension connection error", [
        "Chrome extension context is unavailable.",
        "Refresh Gmail after reloading the extension."
      ]);

      return;
    }

    try {
      runtime.sendMessage(
        {
          type: MESSAGE_TYPE,
          subject: email.subject,
          sender: email.sender,
          body: email.body.slice(0, MAX_EMAIL_LENGTH)
        },
        response => {
          // Ignore any old response after navigation.
          if (requestId !== latestRequestId) {
            return;
          }

          scanning = false;

          if (runtime.lastError) {
            updatePanel("Connection error", [
              runtime.lastError.message,
              "Check whether the FraudShield backend is running."
            ]);

            log("Runtime error:", runtime.lastError.message);
            return;
          }

          if (!response || !response.ok) {
            updatePanel("Scan failed", [
              response?.error || "Could not scan this email."
            ]);

            return;
          }

          showResult(response.data, email, requestId);
        }
      );

    } catch (error) {
      scanning = false;

      if (requestId === latestRequestId) {
        updatePanel("Connection error", [
          error.message
        ]);
      }

      log("Send message failed:", error);
    }
  }

  // ============================================
  // 8. STABLE EMAIL DETECTION
  // ============================================

  function checkEmail() {
    if (document.visibilityState === "hidden") {
      return;
    }

    const route = getRoute();

    // Detect route changes even if Gmail does not
    // trigger a useful DOM mutation.
    if (route !== currentRoute) {
      currentRoute = route;
      routeChangedAt = Date.now();

      resetForNewRoute();
    }

    const email = getOpenedEmail();

    // No opened email: hide the panel.
    if (!email) {
      candidateFingerprint = "";
      scannedFingerprint = "";
      scanning = false;

      hidePanel();
      return;
    }

    const fingerprint = createFingerprint(email, route);

    // Do not repeatedly scan the same email.
    if (
      fingerprint === scannedFingerprint ||
      fingerprint === candidateFingerprint
    ) {
      return;
    }

    candidateFingerprint = fingerprint;

    clearTimeout(stableTimer);

    // Gmail must finish rendering the new message first.
    const elapsed = Date.now() - routeChangedAt;

    const remainingWait = Math.max(
      0,
      ROUTE_SETTLE_TIME - elapsed
    );

    stableTimer = setTimeout(() => {
      if (document.visibilityState === "hidden") {
        return;
      }

      const latestEmail = getOpenedEmail();

      if (!latestEmail) {
        candidateFingerprint = "";
        hidePanel();
        return;
      }

      const latestRoute = getRoute();

      const latestFingerprint = createFingerprint(
        latestEmail,
        latestRoute
      );

      // If Gmail changed the message while waiting,
      // process the newest one instead.
      if (latestFingerprint !== fingerprint) {
        candidateFingerprint = "";
        scheduleCheck(100);
        return;
      }

      if (latestFingerprint === scannedFingerprint) {
        return;
      }

      requestScan(latestEmail, latestFingerprint);

    }, Math.max(STABILITY_INTERVAL, remainingWait));
  }

  // ============================================
  // 9. SCHEDULER
  // ============================================

  function scheduleCheck(delay = 300) {
    clearTimeout(scanTimer);

    scanTimer = setTimeout(() => {
      checkEmail();
    }, delay);
  }

  // ============================================
  // 10. GMAIL NAVIGATION EVENTS
  // ============================================

  window.addEventListener("hashchange", () => {
    const newRoute = getRoute();

    if (newRoute !== currentRoute) {
      currentRoute = newRoute;
      routeChangedAt = Date.now();

      resetForNewRoute();

      scheduleCheck(200);
    }
  });

  window.addEventListener("popstate", () => {
    scheduleCheck(200);
  });

  // ============================================
  // 11. TAB VISIBILITY / FOCUS
  // ============================================

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      log("Gmail tab active. Checking current email.");

      scheduleCheck(100);
    }
  });

  window.addEventListener("focus", () => {
    scheduleCheck(100);
  });

  window.addEventListener("pageshow", () => {
    scheduleCheck(100);
  });

  // ============================================
  // 12. GMAIL DOM OBSERVER
  // ============================================

  observer = new MutationObserver(mutations => {
    // Ignore mutations generated by our own panel.
    const relevantMutation = mutations.some(mutation => {
      const target = mutation.target;

      if (
        target instanceof Element &&
        target.closest(`#${PANEL_ID}`)
      ) {
        return false;
      }

      return true;
    });

    if (relevantMutation) {
      scheduleCheck(300);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });

  // ============================================
  // 13. LIGHTWEIGHT FALLBACK CHECK
  // ============================================

  // Detect navigation when Gmail updates its internal
  // state without a reliable mutation/hash event.
  periodicCheck = setInterval(() => {
    if (document.visibilityState !== "hidden") {
      checkEmail();
    }
  }, 1200);

  // ============================================
  // 14. INITIALIZE
  // ============================================

  log("Gmail scanner initialized.");

  scheduleCheck(1000);

})();
