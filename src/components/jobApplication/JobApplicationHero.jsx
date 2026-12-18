import { FaGoogle, FaInstagram, FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { FaHeart } from "react-icons/fa6";
import { cx } from "./FormControls";

const publicAsset = (fileName) => `${import.meta.env.BASE_URL}${fileName}`;

/** Client assets (public folder) */
const INFIDEA_LOGO_SRC = publicAsset("Infidea-bg.png");

const SOCIAL_LINKS = [
  {
    href: "https://www.instagram.com/jobsbyinfidea/",
    label: "Follow Infidea on Instagram",
    Icon: FaInstagram,
    buttonClass:
      "border-0 bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white shadow-lg shadow-black/25 hover:brightness-110",
  },
  {
    href: "https://share.google/pMQZKYzKt1RNSZuPn",
    label: "Find Infidea on Google",
    Icon: FaGoogle,
    buttonClass:
      "border-0 bg-white text-[#4285F4] shadow-lg shadow-black/20 hover:bg-slate-50",
  },
  {
    href: "https://www.linkedin.com/company/jobsbyinfidea/",
    label: "Connect with Infidea on LinkedIn",
    Icon: FaLinkedinIn,
    buttonClass:
      "border-0 bg-[#0A66C2] text-white shadow-lg shadow-black/25 hover:bg-[#004182]",
  },
  {
    href: "https://wa.me/message/UVJW7DIWL3JIA1",
    label: "Message Infidea on WhatsApp",
    Icon: FaWhatsapp,
    buttonClass:
      "border-0 bg-[#25D366] text-white shadow-lg shadow-black/20 hover:bg-[#1da851]",
  },
];

const TRUST_ITEMS = [
  {
    id: "jobseekers",
    text: "Trusted by 100k+ Jobseekers",
    iconSrc: publicAsset("trusted-hy.png"),
  },
  {
    id: "no-charges",
    text: "No Charges",
    iconSrc: publicAsset("no-charges.png"),
  },
  {
    id: "verified",
    text: "Verified Jobs",
    iconSrc: publicAsset("verified.png"),
  },
];

const JobApplicationHero = () => (
  <header className="jaf-hero relative z-10 text-white">
    <div className="jaf-hero-inner mx-auto max-w-7xl px-3 pt-4 sm:px-5 sm:pt-5 md:px-6 md:pt-6">
      <div className="jaf-hero-brand w-full">
        <div className="jaf-hero-brand__grid">
          <span className="hidden sm:block" aria-hidden="true" />

          <a
            href="https://www.instagram.com/jobsbyinfidea/"
            target="_blank"
            rel="noopener noreferrer"
            className="jaf-fade-in jaf-brand-link flex justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#00347A]"
            aria-label="Infidea"
          >
            <img
              src={INFIDEA_LOGO_SRC}
              alt=""
              className="jaf-brand-logo"
              width={560}
              height={120}
              decoding="async"
              fetchPriority="high"
            />
          </a>

          <nav aria-label="Follow Infidea on social media" className="jaf-hero-social">
            {SOCIAL_LINKS.map(({ href, label, Icon, buttonClass }) => (
              <SocialButton key={href} href={href} label={label} Icon={Icon} buttonClass={buttonClass} />
            ))}
          </nav>
        </div>

        <nav
          aria-label="Follow Infidea on social media"
          className="jaf-hero-social-mobile mt-3 flex justify-center gap-2 sm:hidden"
        >
          {SOCIAL_LINKS.map(({ href, label, Icon, buttonClass }) => (
            <SocialButton
              key={`m-${href}`}
              href={href}
              label={label}
              Icon={Icon}
              buttonClass={buttonClass}
              size="md"
            />
          ))}
        </nav>
      </div>

      <div className="jaf-hero-copy mx-auto max-w-3xl text-center md:max-w-7xl">
        <PageTitle />

        <p className="jaf-hero-tagline jaf-fade-in">
          More than jobs, we share opportunities and hope{" "}
          <FaHeart className="jaf-hero-tagline__heart inline-block h-[0.95em] w-[0.95em] align-[-0.05em]" aria-hidden="true" />
        </p>

        <div className="jaf-trust-pill jaf-fade-in" role="list" aria-label="Why apply with Infidea">
          {TRUST_ITEMS.map((item, index) => (
            <span key={item.id} className="contents">
              {index > 0 && (
                <span className="jaf-trust-sep" aria-hidden="true">
                  |
                </span>
              )}
              <span role="listitem" className="jaf-trust-item">
                <span className="jaf-trust-icon-wrap" aria-hidden="true">
                  <img
                    src={item.iconSrc}
                    alt=""
                    className="jaf-trust-icon-img"
                    width={24}
                    height={24}
                    decoding="async"
                    loading="eager"
                  />
                </span>
                <span>{item.text}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  </header>
);

const SocialButton = ({ href, label, Icon, buttonClass, size = "sm" }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className={cx(
      "inline-flex items-center justify-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-95",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#00347A]",
      size === "md" ? "h-10 w-10" : "h-9 w-9 sm:h-10 sm:w-10",
      buttonClass
    )}
  >
    <Icon
      className={cx(
        size === "md" ? "h-[1.15rem] w-[1.15rem]" : "h-[1.1rem] w-[1.1rem] sm:h-[1.2rem] sm:w-[1.2rem]"
      )}
      aria-hidden="true"
    />
  </a>
);

const PageTitle = () => (
  <div className="jaf-hero-title jaf-fade-in">
    <span className="jaf-title-accent" aria-hidden="true" />
    <h1>Job Application Form</h1>
    <span className="jaf-title-accent" aria-hidden="true" />
  </div>
);

export default JobApplicationHero;