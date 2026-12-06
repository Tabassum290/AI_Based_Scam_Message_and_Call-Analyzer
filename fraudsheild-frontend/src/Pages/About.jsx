
import { Link } from "react-router-dom";

const FEATURES = [
  {
    icon: "💬",
    title: "Message Scam Detection",
    description:
      "Analyze suspicious text messages and identify possible scam patterns using AI-powered detection.",
  },
  {
    icon: "📧",
    title: "Email Scam Detection",
    description:
      "Scan suspicious emails using their subject, sender address, and email content to identify potential threats.",
  },
  {
    icon: "🧠",
    title: "AI Risk Analysis",
    description:
      "View scam probability, risk level, detection verdict, and category to better understand potential threats.",
  },
  {
    icon: "🛡️",
    title: "Community Reporting",
    description:
      "Submit suspicious scam reports and help others become aware of possible online fraud.",
  },
];

const PRINCIPLES = [
  [
    "Show the reasons",
    "We provide detection results and useful information to help users understand suspicious messages and emails.",
  ],
  [
    "Keep it simple",
    "We present results in clear and understandable language so users can make better decisions.",
  ],
  [
    "Protect each other",
    "Community reporting helps people share information about suspicious activities and possible scams.",
  ],
];

const FAQ = [
  [
    "What is FraudShield?",
    "FraudShield is an AI-powered platform designed to help users identify suspicious messages and emails.",
  ],
  [
    "How does the Message Scanner work?",
    "Users can submit suspicious text messages for analysis. The AI model examines the content and provides a detection result.",
  ],
  [
    "How does the Email Scanner work?",
    "Users can provide an email body and optionally add its subject and sender address. The system analyzes the information and displays a verdict, scam probability, risk level, and category.",
  ],
  [
    "Can FraudShield guarantee that an email is safe?",
    "No. AI detection provides an estimate, not a guarantee. Always verify suspicious messages and emails independently.",
  ],
  [
    "What should I do if I find a suspicious message?",
    "Avoid clicking unknown links or sharing personal information. Verify the sender and use the reporting feature to help others.",
  ],
];

export default function About() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 md:px-10">

      {/* About Introduction */}
      <section className="max-w-4xl">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">
          About FraudShield
        </p>

        <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-5xl">
          Helping people stay safe from online scams.
        </h1>

        <p className="mt-5 max-w-[70ch] text-lg leading-relaxed opacity-70">
          FraudShield is an AI-powered scam detection platform
          designed to help people identify suspicious messages
          and emails. In a world where online fraud is becoming
          increasingly common, recognizing a scam can be difficult.
          Our goal is to make scam detection easier by providing
          useful analysis, clear results, and community reporting
          features in one place.
        </p>

        <p className="mt-4 max-w-[70ch] leading-relaxed opacity-70">
          Whether you receive a suspicious text message or an
          unexpected email, FraudShield helps you examine the
          content, understand potential risks, and make more
          informed decisions before taking action.
        </p>
      </section>

      {/* Key Features */}
      <section className="mt-12">
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">
            What We Offer
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold md:text-3xl">
            Our Key Features
          </h2>
          <p className="mt-2 max-w-2xl text-sm opacity-70">
            Explore the tools designed to help users recognize
            suspicious online activities.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="card border border-base-300 bg-base-100 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="card-body">
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-2xl">
                  {feature.icon}
                </div>

                <h3 className="font-display text-lg font-bold">
                  {feature.title}
                </h3>

                <p className="text-sm leading-relaxed opacity-70">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Our Principles */}
      <section className="mt-12">
        <h2 className="font-display mb-5 text-2xl font-bold">
          Our Principles
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          {PRINCIPLES.map(([title, description]) => (
            <div
              key={title}
              className="card border border-base-300 bg-base-100"
            >
              <div className="card-body">
                <h3 className="font-display text-base font-bold">
                  {title}
                </h3>
                <p className="text-sm leading-relaxed opacity-70">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-12 grid gap-6 md:grid-cols-[1.1fr_.9fr]">
        <div className="card border border-base-300 bg-base-100">
          <div className="card-body">
            <p className="text-sm font-bold uppercase tracking-widest text-primary">
              Need Help?
            </p>

            <h2 className="font-display text-2xl font-bold">
              Frequently Asked Questions
            </h2>

            <div className="mt-3 grid gap-2">
              {FAQ.map(([question, answer]) => (
                <div
                  key={question}
                  className="collapse collapse-arrow border border-base-300 bg-base-200"
                >
                  <input type="checkbox" aria-label={question} />
                  <div className="collapse-title font-semibold">
                    {question}
                  </div>
                  <div className="collapse-content text-sm leading-relaxed opacity-80">
                    <p>{answer}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="card border border-base-300 bg-base-100">
          <div className="card-body">
            <p className="text-sm font-bold uppercase tracking-widest text-primary">
              Get Involved
            </p>

            <h2 className="font-display text-2xl font-bold">
              Help Make the Internet Safer
            </h2>

            <p className="text-sm leading-relaxed opacity-70">
              Found a suspicious message or possible scam?
              Submit a report and help others become more aware
              of online threats.
            </p>

            <Link
              to="/reports"
              className="btn btn-primary mt-3 w-fit text-white"
            >
              Report a Scam
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
