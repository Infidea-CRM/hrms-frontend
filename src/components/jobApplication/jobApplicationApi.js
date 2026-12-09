import { resolveJobApplicationSubmitUrl } from "@/utils/resolveJobApplicationSubmitUrl";

export async function submitJobApplication(payload) {
  const url = resolveJobApplicationSubmitUrl();

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  const contentType = response.headers.get("content-type") || "";
  let body = {};

  if (contentType.includes("application/json")) {
    try {
      body = await response.json();
    } catch {
      body = { message: "Unexpected server response" };
    }
  } else {
    body = {
      message:
        response.status === 405
          ? "Submission could not reach the server. Please refresh and try again."
          : "Unexpected server response",
    };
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