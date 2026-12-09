/** Vercel serverless proxy — jobs subdomain posts here instead of the static SPA route. */

function stripTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

function resolveBackendApiBase() {
  const candidates = [
    process.env.CRM_API_BASE_URL,
    process.env.VITE_APP_API_BASE_URL,
    process.env.VITE_PUBLIC_JOB_APPLICATION_API_BASE_URL,
  ]
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean);

  for (const raw of candidates) {
    if (/^https?:\/\//i.test(raw)) {
      const host = new URL(raw).hostname;
      if (host === "jobs.infideaconsultancy.com") continue;
      return stripTrailingSlash(raw);
    }

    const origin = (
      process.env.CRM_API_ORIGIN ||
      process.env.VITE_APP_CRM_ORIGIN ||
      ""
    ).trim();

    if (origin && /^https?:\/\//i.test(origin)) {
      const path = raw.startsWith("/") ? raw : `/${raw}`;
      return stripTrailingSlash(`${stripTrailingSlash(origin)}${path}`);
    }
  }

  return null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      status: "fail",
      message: "Method not allowed",
    });
  }

  const apiBase = resolveBackendApiBase();
  if (!apiBase) {
    return res.status(500).json({
      status: "fail",
      message:
        "Server misconfiguration: set CRM_API_BASE_URL or VITE_APP_API_BASE_URL in Vercel.",
    });
  }

  const target = `${apiBase}/public/job-application`;

  try {
    const upstream = await fetch(target, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(req.body ?? {}),
    });

    const text = await upstream.text();
    res.status(upstream.status);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.send(text);
  } catch (error) {
    console.error("Job application proxy error:", error);
    return res.status(502).json({
      status: "fail",
      message: "Could not reach the application server. Please try again later.",
    });
  }
}