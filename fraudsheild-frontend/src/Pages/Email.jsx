
import { useState } from "react";
import { scanEmail } from "../Api";

const CATEGORY_DESCRIPTIONS = {
  credential_phishing:
    "Attempts to steal passwords, login credentials, or OTPs.",
  business_email_compromise:
    "Impersonates a trusted business or individual to request money or sensitive information.",
  advance_fee_419:
    "Promises money or rewards in exchange for an upfront payment.",
  lottery_prize_scam:
    "Claims you have won a prize or lottery that requires verification or payment.",
  job_recruitment_scam:
    "Uses fake job offers to collect money or personal information.",
  tech_support_scam:
    "Pretends to provide technical support to gain access or payment.",
  legit:
    "No known scam category was identified by the model."
};

export default function Email() {
  const [subject, setSubject] = useState("");
  const [sender, setSender] = useState("");
  const [body, setBody] = useState("");

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleScan = async (e) => {
    e.preventDefault();

    setResult(null);
    setError("");

    // Email body is mandatory
    if (!body.trim()) {
      setError("Email body is required. Please paste the email content.");
      return;
    }

    // Validate sender only when provided
    if (sender.trim()) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(sender.trim())) {
        setError("Please enter a valid sender email address.");
        return;
      }
    }

    setLoading(true);

    try {
      const data = await scanEmail({
        subject: subject.trim(),
        sender: sender.trim(),
        body: body.trim(),
      });

      setResult(data);
    } catch (err) {
      setError(err.message || "Email scanning failed.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSubject("");
    setSender("");
    setBody("");
    setResult(null);
    setError("");
  };

  const isScam = result?.verdict === "SCAM";

  const probability = Math.min(
    100,
    Math.max(0, Number(result?.scam_probability) || 0)
  );

  const riskLevel =
    probability >= 70
      ? "High"
      : probability >= 40
      ? "Medium"
      : "Low";

  const categoryDescription =
    CATEGORY_DESCRIPTIONS[result?.scam_category] ||
    "The model identified this category based on the email content.";

  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-10">

      {/* Page Header */}
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">
          FraudShield AI
        </p>

        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-base-content sm:text-4xl">
          Email Scam Detector
        </h1>

        <p className="mt-3 max-w-2xl text-base text-base-content/65">
          Analyze suspicious emails using our AI-powered
          email scam detection model.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">

        {/* Email Input Card */}
        <section className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-7">

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-xl">
              ✉
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Email Information
              </h2>
              <p className="mt-1 text-sm text-base-content/55">
                Provide the email details for analysis
              </p>
            </div>
          </div>

          <form onSubmit={handleScan} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Email Subject
                <span className="ml-2 font-normal text-base-content/50">
                  (Optional)
                </span>
              </label>

              <input
                type="text"
                className="input input-bordered h-12 w-full focus:input-primary"
                placeholder="Enter email subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={1000}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Sender Email
                <span className="ml-2 font-normal text-base-content/50">
                  (Optional)
                </span>
              </label>

              <input
                type="text"
                className="input input-bordered h-12 w-full focus:input-primary"
                placeholder="example@domain.com"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                maxLength={1000}
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-semibold">
                  Email Body
                  <span className="ml-2 text-error">
                    (Required)
                  </span>
                </label>

                <span className="text-xs text-base-content/45">
                  {body.length.toLocaleString()} / 50,000
                </span>
              </div>

              <textarea
                required
                className="textarea textarea-bordered min-h-56 w-full resize-y leading-relaxed focus:textarea-primary"
                placeholder="Paste the complete email content here..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={50000}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-error/20 bg-error/10 p-4 text-sm text-error"
              >
                <strong>Validation / Scanning Error</strong>
                <p className="mt-1">{error}</p>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">

              <button
                type="submit"
                className="btn btn-primary text-blue-800 border border-blue-900 h-12 flex-1 text-base"
                disabled={loading || !body.trim()}
              >
                {loading ? (
                  <>
                    <span className="loading loading-spinner loading-sm" />
                    Analyzing Email...
                  </>
                ) : (
                  "Scan Email"
                )}
              </button>

              <button
                type="button"
                className="btn btn-outline h-12 sm:px-6"
                onClick={resetForm}
                disabled={loading}
              >
                Clear
              </button>

            </div>

          </form>
        </section>

        {/* Detection Result Card */}
        <section className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-7">

          <div className="mb-6">
            <h2 className="text-xl font-bold">
              Detection Result
            </h2>
            <p className="mt-1 text-sm text-base-content/55">
              AI-powered email analysis report
            </p>
          </div>

          {/* Empty State */}
          {!result && !loading && (
            <div className="flex min-h-[430px] flex-col items-center justify-center rounded-xl border border-dashed border-base-300 bg-base-200/30 px-6 text-center">

              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-4xl">
                ✉
              </div>

              <h3 className="text-lg font-bold">
                Ready to Analyze
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-relaxed text-base-content/55">
                Enter the email body. Subject and sender are optional.
                Your detection report will appear here.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <span className="badge badge-outline">Scam Detection</span>
                <span className="badge badge-outline">Risk Score</span>
                <span className="badge badge-outline">Category</span>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex min-h-[430px] flex-col items-center justify-center rounded-xl bg-base-200/30">

              <span className="loading loading-spinner loading-lg text-primary" />

              <h3 className="mt-5 font-bold">
                Analyzing Email
              </h3>

              <p className="mt-2 text-sm text-base-content/55">
                Our AI model is examining the email content...
              </p>
            </div>
          )}

          {/* Result State */}
          {result && (
            <div className="space-y-5">

              {/* Verdict */}
              <div
                className={`rounded-2xl border p-6 text-center ${
                  isScam
                    ? "border-error/20 bg-error/5"
                    : "border-success/20 bg-success/5"
                }`}
              >
                <div
                  className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full text-2xl ${
                    isScam
                      ? "bg-error/10 text-error"
                      : "bg-success/10 text-success"
                  }`}
                >
                  {isScam ? "!" : "✓"}
                </div>

                <p className="text-sm font-semibold text-base-content/60">
                  Detection Verdict
                </p>

                <h3
                  className={`mt-2 text-3xl font-extrabold tracking-wide ${
                    isScam ? "text-error" : "text-success"
                  }`}
                >
                  {result.verdict}
                </h3>

                <p className="mt-2 text-sm text-base-content/60">
                  {isScam
                    ? "This email has suspicious characteristics."
                    : "The model did not identify this email as a scam."}
                </p>
              </div>

              {/* Probability */}
              <div className="rounded-xl border border-base-300 p-5">

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      Scam Probability
                    </p>
                    <p className="mt-1 text-xs text-base-content/50">
                      Model prediction score
                    </p>
                  </div>

                  <span
                    className={`text-2xl font-extrabold ${
                      isScam ? "text-error" : "text-success"
                    }`}
                  >
                    {probability.toFixed(2)}%
                  </span>
                </div>

                <progress
                  className={`progress mt-4 h-3 w-full ${
                    isScam ? "progress-error" : "progress-success"
                  }`}
                  value={probability}
                  max="100"
                />

                <div className="mt-3 flex items-center justify-between text-xs text-base-content/55">
                  <span>Low</span>
                  <span>Medium</span>
                  <span>High</span>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-lg bg-base-200 px-4 py-3">
                  <span className="text-sm text-base-content/65">
                    Estimated Risk Level
                  </span>

                  <span
                    className={`badge ${
                      riskLevel === "High"
                        ? "badge-error"
                        : riskLevel === "Medium"
                        ? "badge-warning"
                        : "badge-success"
                    }`}
                  >
                    {riskLevel} Risk
                  </span>
                </div>
              </div>

              {/* Category */}
              <div className="rounded-xl border border-base-300 p-5">

                <p className="text-sm font-semibold text-base-content/55">
                  Detected Scam Category
                </p>

                <h3 className="mt-2 text-lg font-bold">
                  {result.scam_category_label || "Not identified"}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                  {categoryDescription}
                </p>
              </div>

              {/* Disclaimer */}
              <div className="rounded-xl bg-base-200 p-4">
                <p className="text-xs leading-relaxed text-base-content/65">
                  <strong>Important:</strong>{" "}
                  {result.notice ||
                    "This is an AI-generated estimate, not a guarantee of fraud. Always independently verify suspicious emails."}
                </p>
              </div>

            </div>
          )}
        </section>

      </div>
    </main>
  );
}
