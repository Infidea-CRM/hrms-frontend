import { FiEdit2, FiInfo, FiRefreshCw, FiCheckCircle } from "react-icons/fi";
import { buildSummary } from "./summary";

/**
 * Frontend-only confirmation (demo) state.
 * Nothing is sent to any API; this screen only shows the validated, in-memory form data.
 */
const ConfirmationView = ({ data, candidateId, onEdit, onReset }) => {
  const sections = buildSummary(data);

  return (
    <div className="jaf-fade-in px-4 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e6f0f9] text-[#1a5d96] ring-8 ring-[#1a5d96]/10">
          <FiCheckCircle className="h-8 w-8" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-xl font-bold text-slate-900 sm:text-2xl">
          Application submitted successfully
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Your profile has been saved. Our team will review it and contact you if it is a good fit.
        </p>
      </div>

      <div
        role="status"
        className="mx-auto mt-6 flex max-w-3xl items-start gap-3 rounded-xl border border-[#cfe1f2] bg-[#f4f8fc] p-4 text-sm text-[#134a78]"
      >
        <FiInfo className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p>
          Please keep your Candidate ID for reference. You may receive a call or message on the
          contact details you provided.
        </p>
      </div>

      <div className="mx-auto mt-4 max-w-3xl rounded-xl border-2 border-dashed border-[#1a5d96]/30 bg-[#f4f8fc] p-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Candidate ID</p>
        <p className="mt-1 break-all font-mono text-sm font-semibold text-[#134a78]">
          {candidateId || "—"}
        </p>
      </div>

      <div className="mx-auto mt-6 max-w-3xl space-y-4">
        {sections.map((section) => (
          <section
            key={section.title}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <h3 className="border-b border-slate-200 bg-[#f4f8fc] px-4 py-2.5 text-sm font-bold text-[#134a78]">
              {section.title}
            </h3>
            <dl className="divide-y divide-slate-100">
              {section.rows.map((r) => (
                <div
                  key={r.label}
                  className="grid grid-cols-1 gap-0.5 px-4 py-2.5 text-sm sm:grid-cols-3 sm:gap-4"
                >
                  <dt className="font-medium text-slate-500">{r.label}</dt>
                  <dd className="min-w-0 break-words whitespace-pre-line font-semibold text-slate-900 sm:col-span-2">
                    {r.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <div className="mx-auto mt-8 flex max-w-3xl flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5d96]/40"
        >
          <FiRefreshCw className="h-4 w-4" aria-hidden="true" />
          Start New Form
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#1a5d96] px-6 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#134a78] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5d96]/40"
        >
          <FiEdit2 className="h-4 w-4" aria-hidden="true" />
          Edit Responses
        </button>
      </div>
    </div>
  );
};

export default ConfirmationView;
