const { resolveCrmApiBase } = require("../../shared/resolveCrmApiBase.cjs");

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    return req.body;
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw.trim()) return {};

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      status: "fail",
      message: "Method not allowed",
    });
  }

  const apiBase = resolveCrmApiBase(process.env);
  if (!apiBase) {
    return res.status(500).json({
      status: "fail",
      message:
        "Server misconfiguration: set VITE_APP_API_BASE_URL to your backend (https://host/crm/api), or set CRM_API_BASE_URL / VITE_APP_CRM_ORIGIN on Vercel.",
    });
  }

  const payload = await readJsonBody(req);
  if (payload === null) {
    return res.status(400).json({
      status: "fail",
      message: "Invalid JSON body",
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
      body: JSON.stringify(payload),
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
};