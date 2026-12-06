import { useState } from "react";
import { Link } from "react-router-dom";
import ScanResult from "./ScanResult";
import { useApp } from "./AppProvider";
import { scanText, toSegments } from "../Api";

// const SAMPLE = "You have won a $500 gift card! Claim your reward within 1 hour at http://claim-prize.example and send the OTP to confirm.";

const FEATURES = [
  { to: "/scan", title: "Message scanner", text: "Highlights pressure, fake links and requests for codes." },
  { to: "/reports", title: "Fraud reports", text: "Report a scam so others can be warned." },
];
const STEPS = [
  ["Paste or upload.", "Add the message or a screenshot."],
  ["Decide and report.", "Ignore it, confirm through a trusted number, or report it."],
];
const TIPS = [
  "Never share an OTP, PIN or password. Real companies don’t ask.",
  "Don’t pay to claim a prize or refund.",
  "Call the company on a number you already trust.",
];

export default function Home() {
  const { addCheck } = useApp();
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCheck() {
    const text = message.trim();
    if (!text) { setError("Paste a message first."); setResult(null); return; }
    setError("");
    setLoading(true);
    try {
      const data = await scanText(text);
      setResult({ ...data, segments: toSegments(text, data.highlights) });
      addCheck({ type: "Message", summary: text.slice(0, 44) + (text.length > 44 ? "…" : ""), score: data.score });
    } catch (e) {
      setResult(null);
      setError(e.message || "Could not reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 md:px-10">
    
<section className=" bg-base-200 px-6 py-8 text-center ">

  {/* Hero Content */}
  <div className="mx-auto max-w-3xl">

    <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
      <span className="h-2 w-2 rounded-full bg-success"></span>
      AI-Powered Scam Protection
    </div>

    <h1 className="font-display text-4xl font-bold leading-tight tracking-tight md:text-6xl">
      Stay Safe from
      <span className="block text-primary">Digital Scams.</span>
    </h1>

    <p className="mx-auto mt-5 max-w-2xl text-base leading-7 opacity-70 md:text-lg">
      Protect yourself from online fraud. Check suspicious messages
      and emails, and report scams to help others stay safe.
    </p>

    <div className="mt-7 flex justify-center gap-3">
      <Link to="/scan" className="btn btn-primary text-white">
        Start Checking →
      </Link>

      <Link to="/about" className="btn btn-outline">
        Learn More
      </Link>
    </div>

  </div>

  {/* Feature Cards */}
  {/* <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

    <Link to="/scan" className="card border border-base-300 bg-base-100 transition hover:-translate-y-1 hover:border-primary">
      <div className="card-body items-center text-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-3xl">
          💬
        </div>
        <h3 className="font-display font-bold">Message Checker</h3>
        <p className="text-sm opacity-60">
          Check suspicious messages
        </p>
      </div>
    </Link>

    <Link to="/email" className="card border border-base-300 bg-base-100 transition hover:-translate-y-1 hover:border-primary">
      <div className="card-body items-center text-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-3xl">
          ✉️
        </div>
        <h3 className="font-display font-bold">Email Checker</h3>
        <p className="text-sm opacity-60">
          Detect phishing emails
        </p>
      </div>
    </Link>

    <Link to="/reports" className="card border border-base-300 bg-base-100 transition hover:-translate-y-1 hover:border-primary">
      <div className="card-body items-center text-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-3xl">
          🚩
        </div>
        <h3 className="font-display font-bold">Message Report</h3>
        <p className="text-sm opacity-60">
          Report scam messages
        </p>
      </div>
    </Link>

    <Link to="/email-reports" className="card border border-base-300 bg-base-100 transition hover:-translate-y-1 hover:border-primary">
      <div className="card-body items-center text-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-3xl">
          📩
        </div>
        <h3 className="font-display font-bold">Email Report</h3>
        <p className="text-sm opacity-60">
          Report scam emails
        </p>
      </div>
    </Link>

  </div> */}

  <p className="mt-8 text-sm font-medium opacity-60">
    Think Before You Click. Stay Protected.
  </p>

</section>


{/* Quick Protection Tools */}
<section className="mt-14">

  <div className="mb-7 text-center">
    <p className="text-lg font-semibold uppercase tracking-widest text-primary">
      Our Services
    </p>

    <h2 className="mt-2 font-display text-2xl font-bold md:text-3xl">
      Quick Protection Tools
    </h2>

    <p className="mx-auto mt-3 max-w-xl text-sm opacity-70 md:text-base">
      Choose a tool to check suspicious content or report
      potential scams and help protect others.
    </p>
  </div>

  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

    {/* Message Checker */}
    <Link
      to="/scan"
      className="group card border border-base-300 bg-base-100 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg"
    >
      <div className="card-body">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-2xl transition group-hover:bg-primary group-hover:text-white">
          💬
        </div>

        <h3 className="mt-2 font-display text-lg font-bold">
          Message Checker
        </h3>

        <p className="text-sm opacity-70">
          Analyze suspicious SMS and chat messages to identify possible scams.
        </p>

        <div className="mt-2 font-semibold text-primary">
          Check Message →
        </div>
      </div>
    </Link>

    {/* Email Checker */}
    <Link
      to="/email-scan"
      className="group card border border-base-300 bg-base-100 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg"
    >
      <div className="card-body">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-2xl transition group-hover:bg-primary group-hover:text-white">
          ✉️
        </div>

        <h3 className="mt-2 font-display text-lg font-bold">
          Email Checker
        </h3>

        <p className="text-sm opacity-70">
          Check suspicious emails for phishing attempts and fraudulent content.
        </p>

        <div className="mt-2 font-semibold text-primary">
          Check Email →
        </div>
      </div>
    </Link>

    {/* Message Report */}
    <Link
      to="/reports"
      className="group card border border-base-300 bg-base-100 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg"
    >
      <div className="card-body">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-2xl transition group-hover:bg-primary group-hover:text-white">
          🚩
        </div>

        <h3 className="mt-2 font-display text-lg font-bold">
          Message Report
        </h3>

        <p className="text-sm opacity-70">
          Report suspicious messages and help others stay aware of scams.
        </p>

        <div className="mt-2 font-semibold text-primary">
          Report Message →
        </div>
      </div>
    </Link>

    {/* Email Report */}
    <Link
      to="/email-history"
      className="group card border border-base-300 bg-base-100 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg"
    >
      <div className="card-body">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-2xl transition group-hover:bg-primary group-hover:text-white">
          📩
        </div>

        <h3 className="mt-2 font-display text-lg font-bold">
          Email History
        </h3>

        <p className="text-sm opacity-70">
          Submit suspicious emails to help identify email-based fraud.
        </p>

        <div className="mt-2 font-semibold text-primary">
          Email History →
        </div>
      </div>
    </Link>

  </div>
</section>


      <h2 className="font-display mb-4 mt-10 text-xl font-bold">Ways to stay safe</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {FEATURES.map((f) => (
          <Link key={f.title} to={f.to} className="card border border-base-300 bg-base-100 transition-colors hover:border-primary">
            <div className="card-body">
              <h3 className="font-display text-base font-bold">{f.title}</h3>
              <p className="text-sm opacity-70">{f.text}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="card border border-base-300 bg-base-100"><div className="card-body">
          <h2 className="font-display text-lg font-bold">How a check works</h2>
          <ol className="mt-2 grid list-decimal gap-3 pl-5">
            {STEPS.map(([b, r]) => <li key={b}><b>{b}</b> {r}</li>)}
          </ol>
        </div></div>
        <div className="card border border-base-300 bg-base-100"><div className="card-body">
          <h2 className="font-display text-lg font-bold">Four rules that stop most scams</h2>
          <ul className="mt-2 grid list-disc gap-3 pl-5">{TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
        </div></div>
      </div>

      <p className="mt-8 text-sm opacity-70">
        Checkpoint gives guidance, not a guarantee. If you’ve already lost money, contact your bank straight away.
      </p>
    </main>
  );
}