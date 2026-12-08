const JOBS_PUBLIC_HOSTS = new Set(["jobs.infideaconsultancy.com"]);

/** True on the public job-application subdomain (not the main CRM host). */
export const isJobsPublicSite = () => {
  if (typeof window === "undefined") return false;
  return JOBS_PUBLIC_HOSTS.has(window.location.hostname);
};