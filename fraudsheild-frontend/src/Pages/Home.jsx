import { useState } from "react";
import { Link } from "react-router-dom";
import img from "../assets/images.jpg";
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


const SCAM_LIBRARY = [
  {
    title: "Bank Phishing",
    icon: "🏦",
    tag: "Banking Fraud",
    example: "Your bank account will be blocked today. Verify your account immediately.",
    warning: "Never share your OTP, PIN or banking password."
  },
  {
    title: "Mobile Money Fraud",
    icon: "📱",
    tag: "Financial Fraud",
    example: "You received 5,000 BDT by mistake. Send it back to this number.",
    warning: "Verify every transaction through your official mobile banking app."
  },
  {
    title: "Prize & Lottery Scam",
    icon: "🎁",
    tag: "Prize Fraud",
    example: "Congratulations! You won 1,00,000 BDT. Pay a fee to claim your prize.",
    warning: "Never pay an advance fee to receive an unexpected prize."
  },
  {
    title: "Job Scam",
    icon: "💼",
    tag: "Employment Fraud",
    example: "Earn 5,000 BDT daily from home. Pay a registration fee to get started.",
    warning: "Verify the employer and never pay money to secure a job."
  },
  {
    title: "Loan & Investment Fraud",
    icon: "💰",
    tag: "Financial Fraud",
    example: "Invest 2,000 BDT today and get guaranteed 20,000 BDT tomorrow.",
    warning: "Be careful with guaranteed returns and upfront loan fees."
  },
  {
    title: "Government Impersonation",
    icon: "🏛️",
    tag: "Identity Fraud",
    example: "Your national ID has been suspended. Pay a penalty immediately.",
    warning: "Verify official notices through trusted government channels."
  },
  {
    title: "Parcel Delivery Scam",
    icon: "📦",
    tag: "Delivery Fraud",
    example: "Your parcel is on hold. Pay a small delivery fee to receive it.",
    warning: "Check delivery status through the courier's official website."
  },
  {
    title: "Romance & Sextortion",
    icon: "❤️",
    tag: "Personal Safety",
    example: "Send money now or I will share your private photos with everyone.",
    warning: "Never send money under threats. Save evidence and report the incident."
  },
  {
    title: "Legitimate Message",
    icon: "✅",
    tag: "Safe Category",
    example: "Your appointment is confirmed for tomorrow at 10 AM.",
    warning: "Still verify unexpected requests through official channels."
  }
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
  
<section className="bg-base-200 px-6 py-8">
  <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">

    {/* Left Side - Hero Content */}
    <div className="text-center md:text-left">

      <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
        <span className="h-2 w-2 rounded-full bg-success"></span>
        AI-Powered Scam Protection
      </div>

      <h1 className="font-display text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl">
        Stay Safe from
        <span className="block text-primary">Digital Scams.</span>
      </h1>

      <p className="mt-5 max-w-xl text-base leading-7 opacity-70 md:text-lg">
        Protect yourself from online fraud. Check suspicious messages
        and emails, and report scams to help others stay safe.
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
        <Link to="/scan" className="btn btn-primary text-white">
          Start Checking →
        </Link>

        <Link to="/about" className="btn btn-outline">
          Learn More
        </Link>
      </div>

      <p className="mt-8 text-sm font-medium opacity-60">
        Think Before You Click. Stay Protected.
      </p>

    </div>

    {/* Right Side - Banner Image */}
    <div className="flex justify-center md:justify-end">
      <img
        src={img}
        alt="FraudShield Scam Protection"
        className=" w-full max-w-lg object-cover shadow-xl md:h-96"
      />
    </div>

  </div>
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

{/* Scam Library */}

{/* Scam Library */}
<section className="mt-20">

  {/* Section Heading */}
  <div className="mb-10 text-center">
    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-primary">
      <span>🛡️</span>
      Fraud Awareness Center
    </div>

    <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
      Know the Scams.
      <span className="block text-primary">Stay One Step Ahead.</span>
    </h2>

    <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 opacity-65 md:text-base">
      Explore common scam techniques, understand how fraudsters
      operate and learn how to protect yourself from online threats.
    </p>
  </div>

  {/* Category Summary */}
  <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3">

    <div className="rounded-2xl border border-base-300 bg-base-100 p-4 text-center">
      <p className="text-3xl font-bold text-primary">09</p>
      <p className="mt-1 text-xs font-medium opacity-60">
        Model Categories
      </p>
    </div>

    <div className="rounded-2xl border border-base-300 bg-base-100 p-4 text-center">
      <p className="text-3xl font-bold text-error">08</p>
      <p className="mt-1 text-xs font-medium opacity-60">
        Scam Categories
      </p>
    </div>

    <div className="col-span-2 rounded-2xl border border-base-300 bg-base-100 p-4 text-center md:col-span-1">
      <p className="text-3xl font-bold text-success">01</p>
      <p className="mt-1 text-xs font-medium opacity-60">
        Legitimate Category
      </p>
    </div>

  </div>

  {/* Scam Cards */}
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

    {SCAM_LIBRARY.map((scam, index) => {
      const isLegit = scam.title === "Legitimate Message";

      return (
        <article
          key={scam.title}
          className={`group relative overflow-hidden rounded-2xl border bg-base-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
            isLegit
              ? "border-success/30 hover:border-success"
              : "border-base-300 hover:border-primary"
          }`}
        >

          {/* Top Accent */}
          <div className={`h-1 w-full ${
            isLegit ? "bg-success" : "bg-primary"
          }`}></div>

          <div className="p-5">

            {/* Card Header */}
            <div className="flex items-start justify-between gap-3">

              <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl ${
                isLegit ? "bg-success/10" : "bg-primary/10"
              }`}>
                {scam.icon}
              </div>

              <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
                isLegit
                  ? "bg-success/10 text-success"
                  : "bg-primary/10 text-primary"
              }`}>
                {scam.tag}
              </span>

            </div>

            {/* Title & Description */}
            <div className="mt-5">
              <div className="mb-2 text-xs font-semibold opacity-40">
                CATEGORY {String(index + 1).padStart(2, "0")}
              </div>

              <h3 className="font-display text-lg font-bold">
                {scam.title}
              </h3>
            </div>

            {/* Example */}
            <div className="mt-4 rounded-xl bg-base-200 p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-xs">💬</span>
                <span className="text-[11px] font-bold uppercase tracking-wider opacity-50">
                  Example Message
                </span>
              </div>

              <p className="text-sm italic leading-6">
                "{scam.example}"
              </p>
            </div>

            {/* Safety Tip */}
            <div className={`mt-4 rounded-xl p-4 ${
              isLegit ? "bg-success/10" : "bg-warning/10"
            }`}>
              <p className={`mb-1 text-xs font-bold ${
                isLegit ? "text-success" : "text-warning"
              }`}>
                {isLegit ? "✓ REMEMBER" : "🛡️ STAY PROTECTED"}
              </p>

              <p className="text-xs leading-5">
                {scam.warning}
              </p>
            </div>

          </div>
        </article>
      );
    })}

  </div>

  {/* Bottom Note */}
  <div className="mt-8 rounded-2xl border border-primary/20 bg-primary/5 px-5 py-5 text-center">
    <p className="font-display font-bold">
      Awareness is your first line of defense.
    </p>
    <p className="mt-2 text-sm opacity-65">
      Not sure about a message or email? Check it with FraudShield before taking action.
    </p>
  </div>

</section>


{/* Ways to Stay Safe */}
<section className="mt-20">

  <div className="mb-10 text-center">
    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-success/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-success">
      🛡️ Stay Protected
    </div>

    <h2 className="font-display text-3xl font-bold md:text-4xl">
      Three Ways to Stay Safe
    </h2>

    <p className="mx-auto mt-4 max-w-xl text-sm leading-7 opacity-65 md:text-base">
      A few smart habits can protect you from online fraud.
      Stay alert, protect your information and take action.
    </p>
  </div>

  <div className="grid gap-5 md:grid-cols-3">

    {/* Verify */}
    <div className="group rounded-2xl border border-base-300 bg-base-100 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg">
      <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-3xl transition group-hover:scale-110">
        🔍
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-primary">
        Step 01
      </span>

      <h3 className="mt-2 font-display text-xl font-bold">
        Verify Before You Trust
      </h3>

      <p className="mt-3 text-sm leading-6 opacity-65">
        Don't trust unexpected messages or emails without checking them first.
      </p>

      <ul className="mt-5 space-y-3 text-sm">
        <li className="flex gap-2">
          <span className="text-success">✓</span>
          Check suspicious messages and emails.
        </li>
        <li className="flex gap-2">
          <span className="text-success">✓</span>
          Verify links and sender details.
        </li>
        <li className="flex gap-2">
          <span className="text-success">✓</span>
          Confirm through official sources.
        </li>
      </ul>
    </div>

    {/* Protect */}
    <div className="group rounded-2xl border border-base-300 bg-base-100 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg">
      <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-3xl transition group-hover:scale-110">
        🔐
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-primary">
        Step 02
      </span>

      <h3 className="mt-2 font-display text-xl font-bold">
        Protect Your Information
      </h3>

      <p className="mt-3 text-sm leading-6 opacity-65">
        Keep your personal and financial information safe from scammers.
      </p>

      <ul className="mt-5 space-y-3 text-sm">
        <li className="flex gap-2">
          <span className="text-success">✓</span>
          Never share OTP, PIN or passwords.
        </li>
        <li className="flex gap-2">
          <span className="text-success">✓</span>
          Avoid unknown links and attachments.
        </li>
        <li className="flex gap-2">
          <span className="text-success">✓</span>
          Use strong and unique passwords.
        </li>
      </ul>
    </div>

    {/* Report */}
    <div className="group rounded-2xl border border-base-300 bg-base-100 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg">
      <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-3xl transition group-hover:scale-110">
        🚩
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-primary">
        Step 03
      </span>

      <h3 className="mt-2 font-display text-xl font-bold">
        Take Action & Report
      </h3>

      <p className="mt-3 text-sm leading-6 opacity-65">
        Help stop online fraud by reporting suspicious activities.
      </p>

      <ul className="mt-5 space-y-3 text-sm">
        <li className="flex gap-2">
          <span className="text-success">✓</span>
          Don't respond to suspicious requests.
        </li>
        <li className="flex gap-2">
          <span className="text-success">✓</span>
          Save evidence of suspicious activity.
        </li>
        <li className="flex gap-2">
          <span className="text-success">✓</span>
          Report scams to help others stay safe.
        </li>
      </ul>
    </div>

  </div>
</section>


{/* Final CTA */}
{/* <section className="mt-16 overflow-hidden rounded-3xl bg-primary px-6 py-12 text-center text-primary-content md:py-16">

  <div className="mx-auto max-w-2xl">
    <div className="mb-4 text-4xl">🛡️</div>

    <h2 className="font-display text-3xl font-bold md:text-4xl">
      Think Before You Click.
      <span className="block">Stay Protected.</span>
    </h2>

    <p className="mx-auto mt-4 max-w-xl text-sm leading-7 opacity-80 md:text-base">
      One careful check can prevent a costly mistake.
      Use FraudShield to identify suspicious messages and emails.
    </p>

    <div className="mt-7 flex flex-wrap justify-center gap-3">
      <Link
        to="/scan"
        className="btn border-0 bg-white text-primary hover:bg-base-200"
      >
        Check a Message →
      </Link>

      <Link
        to="/email"
        className="btn btn-outline border-white/60 text-white hover:bg-white hover:text-primary"
      >
        Check an Email
      </Link>
    </div>
  </div>
</section> */}


{/* Footer */}
<footer className="mt-16 border-t border-base-300 pt-10">

  <div className="grid gap-10 pb-10 md:grid-cols-2 lg:grid-cols-4">

    {/* Brand */}
    <div>
      <Link to="/" className="font-display text-2xl font-bold">
        <span className="text-primary">Fraud</span>Shield
      </Link>

      <p className="mt-4 max-w-xs text-sm leading-6 opacity-65">
        Your digital safety companion. Detect suspicious messages,
        identify phishing emails and help prevent online fraud.
      </p>

      <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-2 text-xs font-semibold text-success">
        <span className="h-2 w-2 rounded-full bg-success"></span>
        Stay Alert. Stay Safe.
      </div>
    </div>

    {/* Quick Links */}
    <div>
      <h3 className="mb-4 font-display font-bold">Quick Links</h3>

      <div className="flex flex-col gap-3 text-sm opacity-70">
        <Link to="/" className="hover:text-primary">Home</Link>
        <Link to="/dashboard" className="hover:text-primary">Dashboard</Link>
        <Link to="/about" className="hover:text-primary">About Us</Link>
      </div>
    </div>

    {/* Protection Tools */}
    <div>
      <h3 className="mb-4 font-display font-bold">Protection Tools</h3>

      <div className="flex flex-col gap-3 text-sm opacity-70">
        <Link to="/scan" className="hover:text-primary">Message Checker</Link>
        <Link to="/email" className="hover:text-primary">Email Checker</Link>
        <Link to="/reports" className="hover:text-primary">Message Reports</Link>
        <Link to="/email-reports" className="hover:text-primary">Email Reports</Link>
      </div>
    </div>

    {/* Safety */}
    <div>
      <h3 className="mb-4 font-display font-bold">Stay Safe Online</h3>

      <p className="text-sm leading-6 opacity-65">
        Always verify unexpected requests, protect your personal
        information and report suspicious activities.
      </p>

      <p className="mt-4 text-sm font-semibold text-primary">
        Your Safety Matters.
      </p>
    </div>

  </div>

  <div className="flex flex-col items-center text-center justify-between gap-3 border-t border-base-300 py-6 text-center text-xs opacity-60 md:flex-row md:text-left">
    <p>© {new Date().getFullYear()} FraudShield. All rights reserved.</p>

    <p>Built to make the digital world safer.</p>
  </div>

</footer>

    </main>
  );
}