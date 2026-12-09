import { isJobsPublicSite } from "@/utils/jobsPublicSite";

const JOBS_FRONTEND_HOSTS = new Set(["jobs.infideaconsultancy.com"]);

const stripTrailingSlash = (value) => value.replace(/\/+$/, "");

/**
 * Builds the CRM API base used for {@code /public/job-application}.
 * On the jobs subdomain, relative env values must not hit the static site (405).
 */
export function resolveJobApplicationApiBase() {
  const candidates = [
    import.meta.env.VITE_PUBLIC_JOB_APPLICATION_API_BASE_URL,
    import.meta.env.VITE_APP_API_BASE_URL,
  ]
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean);

  for (const raw of candidates) {
    const resolved = resolveBaseCandidate(raw);
    if (resolved) return resolved;
  }

  return null;
}

function resolveBaseCandidate(raw) {
  if (/^https?:\/\//i.test(raw)) {
    const host = new URL(raw).hostname;
    if (JOBS_FRONTEND_HOSTS.has(host)) return null;
    return stripTrailingSlash(raw);
  }

  if (isJobsPublicSite()) {
    return null;
  }

  const origin =
    typeof import.meta.env.VITE_APP_CRM_ORIGIN === "string"
      ? import.meta.env.VITE_APP_CRM_ORIGIN.trim()
      : "";

  if (origin && /^https?:\/\//i.test(origin)) {
    const path = raw.startsWith("/") ? raw : `/${raw}`;
    return stripTrailingSlash(`${stripTrailingSlash(origin)}${path}`);
  }

  return stripTrailingSlash(raw);
}

/** URL used by the public job application form submit handler. */
export function resolveJobApplicationSubmitUrl() {
  if (typeof window !== "undefined" && isJobsPublicSite()) {
    return new URL("/api/public/job-application", window.location.origin).href;
  }

  const explicit = import.meta.env.VITE_PUBLIC_JOB_APPLICATION_API_URL;
  if (typeof explicit === "string" && explicit.trim()) {
    return explicit.trim();
  }

  const base = resolveJobApplicationApiBase();
  if (!base) {
    throw new Error(
      "Job application API is not configured. Set VITE_APP_API_BASE_URL (full https URL) on Vercel."
    );
  }

  return `${base}/public/job-application`;
}