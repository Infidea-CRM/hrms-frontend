import { isJobsPublicSite } from "@/utils/jobsPublicSite";

const JOBS_FRONTEND_HOSTS = new Set(["jobs.infideaconsultancy.com"]);

const stripTrailingSlash = (value) => value.replace(/\/+$/, "");

/** Absolute CRM API base from build-time env (works on jobs subdomain). */
function resolveAbsoluteApiBaseFromEnv() {
  const candidates = [
    import.meta.env.VITE_RESOLVED_CRM_API_BASE_URL,
    import.meta.env.VITE_PUBLIC_JOB_APPLICATION_API_BASE_URL,
    import.meta.env.VITE_APP_API_BASE_URL,
  ]
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean);

  for (const raw of candidates) {
    if (/^https?:\/\//i.test(raw)) {
      try {
        const host = new URL(raw).hostname;
        if (JOBS_FRONTEND_HOSTS.has(host)) continue;
      } catch {
        continue;
      }
      return stripTrailingSlash(raw);
    }
  }

  const relative = candidates.find((entry) => !/^https?:\/\//i.test(entry));
  const origin =
    typeof import.meta.env.VITE_APP_CRM_ORIGIN === "string"
      ? import.meta.env.VITE_APP_CRM_ORIGIN.trim()
      : "";

  if (relative && origin && /^https?:\/\//i.test(origin)) {
    const path = relative.startsWith("/") ? relative : `/${relative}`;
    return stripTrailingSlash(`${stripTrailingSlash(origin)}${path}`);
  }

  return null;
}

/** URL used by the public job application form submit handler. */
export function resolveJobApplicationSubmitUrl() {
  const explicitEndpoint = import.meta.env.VITE_PUBLIC_JOB_APPLICATION_API_URL;
  if (typeof explicitEndpoint === "string" && explicitEndpoint.trim()) {
    return explicitEndpoint.trim();
  }

  const apiBase = resolveAbsoluteApiBaseFromEnv();
  if (apiBase) {
    return `${apiBase}/public/job-application`;
  }

  if (typeof window !== "undefined" && isJobsPublicSite()) {
    return new URL("/api/public/job-application", window.location.origin).href;
  }

  throw new Error(
    "Job application API is not configured. Set VITE_APP_API_BASE_URL (https://your-api/crm/api) on Vercel and redeploy."
  );
}