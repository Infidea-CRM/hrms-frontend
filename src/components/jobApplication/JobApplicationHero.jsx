import { FiClock, FiExternalLink } from "react-icons/fi";
import { FaGoogle, FaInstagram, FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import logo from "@/assets/img/logo/infidea_icon.png";
import { cx } from "./FormControls";

const SOCIAL_LINKS = [
  {
    href: "https://www.instagram.com/jobsbyinfidea/",
    label: "Follow Infidea on Instagram",
    shortName: "Instagram",
    Icon: FaInstagram,
    buttonClass:
      "border-0 bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white shadow-md shadow-pink-900/25 hover:brightness-110",
  },
  {
    href: "https://share.google/pMQZKYzKt1RNSZuPn",
    label: "Find Infidea on Google",
    shortName: "Google",
    Icon: FaGoogle,
    buttonClass:
      "border-0 bg-white text-[#4285F4] shadow-md shadow-slate-900/10 hover:bg-slate-50",
  },
  {
    href: "https://www.linkedin.com/company/jobsbyinfidea/",
    label: "Connect with Infidea on LinkedIn",
    shortName: "LinkedIn",
    Icon: FaLinkedinIn,
    buttonClass: "border-0 bg-[#0A66C2] text-white shadow-md shadow-blue-900/25 hover:bg-[#004182]",
  },
  {
    href: "https://wa.me/message/UVJW7DIWL3JIA1",
    label: "Message Infidea on WhatsApp",
    shortName: "WhatsApp",
    Icon: FaWhatsapp,
    buttonClass: "border-0 bg-[#25D366] text-white shadow-md shadow-green-900/20 hover:bg-[#1da851]",
  },
];

const TRUST_ITEMS = [
  { emoji: "🤝", text: "Trusted by 100K+ Job Seekers" },
  { emoji: "❌", text: "No Charges" },
  { emoji: "🔥", text: "Verified Jobs" },
  { emoji: "✨", text: "Daily Updates" },
];

const JobApplicationHero = () => (
  <header className="relative overflow-hidden bg-gradient-to-br from-[#134a78] via-[#1a5d96] to-[#2f78b5] pb-8 pt-4 text-white sm:pb-10 sm:pt-6">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/10 blur-3xl"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-28 left-0 h-72 w-72 rounded-full bg-[#ee6c2a]/20 blur-3xl"
    />

    <div className="relative mx-auto max-w-4xl px-3 sm:px-4">
      {/* Brand row + social */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-lg sm:h-14 sm:w-14">
            <img src={logo} alt="Infidea" className="h-full w-full object-contain" />
          </span>
          <p className="text-left text-xs font-medium uppercase tracking-wider text-white/70 sm:text-sm">
            Official registration
          </p>
        </div>

        <nav
          aria-label="Follow Infidea on social media"
          className="flex flex-wrap items-center justify-center gap-2 sm:justify-end sm:gap-2.5"
        >
          {SOCIAL_LINKS.map(({ href, label, Icon, buttonClass }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={cx(
                "inline-flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-200 hover:scale-105 active:scale-95",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a5d96]",
                buttonClass
              )}
            >
              <Icon className="h-[1.35rem] w-[1.35rem]" aria-hidden="true" />
            </a>
          ))}
        </nav>
      </div>

      {/* Title & tagline */}
      <div className="mt-6 text-center sm:mt-8 sm:text-left">
        <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-[2rem]">
          Infidea – Job Application Form
        </h1>
        <p className="mt-2 text-base font-semibold leading-snug text-white sm:text-lg">
          More than jobs, we share opportunities &amp; hope{" "}
          <span aria-hidden="true" className="inline-block">
            ❤️
          </span>
        </p>
      </div>

      {/* Intro + disclaimer + trust */}
      <div className="jaf-fade-in mt-6 rounded-2xl border border-white/20 bg-white p-4 text-slate-700 shadow-xl shadow-[#0f2d4a]/25 sm:mt-7 sm:p-6">
        <p className="text-sm leading-relaxed sm:text-[0.95rem]">
          Thank you for showing interest in job opportunities through Infidea{" "}
          <span aria-hidden="true">🧡💙</span>
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[0.95rem]">
          To help us understand your profile better, please fill out this form. Once we receive your
          response, our team will screen your profile and connect with you if it&apos;s a good fit.
        </p>

        <div
          role="note"
          className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm leading-relaxed text-amber-950 sm:px-4"
        >
          <p>
            <strong className="underline decoration-amber-600/50 underline-offset-2">
              Important Note:
            </strong>{" "}
            Infidea never asks candidates for money in exchange for a job or interview. We advise you
            to stay cautious and beware of fraudulent emails, messages, or calls.
          </p>
        </div>

        <ul className="mt-5 grid grid-cols-1 gap-2 xss:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map(({ emoji, text }) => (
            <li
              key={text}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-800 sm:text-[0.8125rem]"
            >
              <span className="text-base leading-none" aria-hidden="true">
                {emoji}
              </span>
              <span className="min-w-0 leading-snug">{text}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#e6f0f9] px-3 py-1.5 text-xs font-semibold text-[#134a78] sm:justify-start">
            <FiClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            6 short steps · takes only a few minutes
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-500 sm:justify-end">
            <span className="font-medium text-slate-600">Stay connected:</span>
            {SOCIAL_LINKS.map(({ href, shortName, label }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex items-center gap-0.5 rounded font-semibold text-[#1a5d96] underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5d96]/30"
              >
                {shortName}
                <FiExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
              </a>
            ))}
          </p>
        </div>
      </div>
    </div>
  </header>
);

export default JobApplicationHero;