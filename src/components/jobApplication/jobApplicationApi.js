const baseUrl = import.meta.env.VITE_APP_API_BASE_URL;

export async function submitJobApplication(payload) {
  const response = await fetch(`${baseUrl}/public/job-application`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  let body = {};
  try {
    body = await response.json();
  } catch {
    body = { message: "Unexpected server response" };
  }

  if (!response.ok) {
    const err = new Error(body.message || "Submission failed");
    err.status = response.status;
    err.errors = body.errors || {};
    err.code = body.code;
    throw err;
  }

  return body;
}