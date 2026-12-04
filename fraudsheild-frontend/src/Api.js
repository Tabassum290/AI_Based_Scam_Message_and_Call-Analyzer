
// src/Api.js

const BASE = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, options);

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed (${res.status})`);
  }

  return res.json();
}

// ==========================================
// MESSAGE SCANNER — EXISTING API
// ==========================================

export const scanText = (text) =>
  request("/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

// ==========================================
// EMAIL SCANNER
// ==========================================

export const scanEmail = ({ subject, sender, body }) =>
  request("/api/scan-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      subject,
      sender,
      body,
    }),
  });

// ==========================================
// EMAIL ANALYSIS HISTORY — NEW API
// ==========================================

export const getEmailHistory = (limit = 100) =>
  request(`/api/email-history?limit=${limit}`);

// ==========================================
// EXISTING OCR API
// ==========================================

export const ocrImage = (file) => {
  const form = new FormData();
  form.append("file", file);

  return request("/api/ocr", {
    method: "POST",
    body: form,
  });
};

// ==========================================
// REPORT APIs
// ==========================================

export const createReport = (report) =>
  request("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(report),
  });

export const getReports = () => request("/api/reports");

export const getStats = () => request("/api/stats");

// ==========================================
// HIGHLIGHT SEGMENTS — EXISTING FUNCTION
// ==========================================

export function toSegments(text, highlights = []) {
  const segments = [];
  let pos = 0;

  [...highlights]
    .sort((a, b) => a[0] - b[0])
    .forEach(([a, b]) => {
      if (a < pos || b <= a) return;

      if (a > pos) {
        segments.push({
          text: text.slice(pos, a),
          hit: false,
        });
      }

      segments.push({
        text: text.slice(a, b),
        hit: true,
      });

      pos = b;
    });

  if (pos < text.length) {
    segments.push({
      text: text.slice(pos),
      hit: false,
    });
  }

  return segments;
}
