/** Shared CRM API base resolution (Vite build + Vercel serverless). */

const JOBS_FRONTEND_HOSTS = new Set(["jobs.infideaconsultancy.com"]);

const stripTrailingSlash = (value) => value.replace(/\/+$/, "");

function resolveCrmApiBase(env = process.env) {
  const candidates = [
    env.CRM_API_BASE_URL,
    env.VITE_RESOLVED_CRM_API_BASE_URL,
    env.VITE_PUBLIC_JOB_APPLICATION_API_BASE_URL,
    env.VITE_APP_API_BASE_URL,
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
  const origin = (env.CRM_API_ORIGIN || env.VITE_APP_CRM_ORIGIN || "").trim();

  if (relative && /^https?:\/\//i.test(origin)) {
    const path = relative.startsWith("/") ? relative : `/${relative}`;
    return stripTrailingSlash(`${stripTrailingSlash(origin)}${path}`);
  }

  return null;
}

module.exports = { resolveCrmApiBase };