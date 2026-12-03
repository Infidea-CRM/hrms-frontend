import { FiCheck } from "react-icons/fi";
import { STEPS } from "./formConfig";
import { cx } from "./FormControls";

/**
 * Six-step progress indicator.
 * - md+  : full stepper with icons, connectors and labels
 * - <md  : compact dots + current step label (no horizontal overflow at 320px)
 */
const StepProgress = ({ current, completed, onStepClick }) => {
  const completedCount = completed.filter(Boolean).length;
  const percent = Math.round((completedCount / STEPS.length) * 100);

  return (
    <nav aria-label="Application progress" className="px-4 pt-5 sm:px-8 sm:pt-7">
      {/* Overall completion */}
      <div className="mb-5 flex items-center gap-3">
        <div
          className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label="Overall completion"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#1a5d96] to-[#ee6c2a] transition-all duration-500 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="shrink-0 text-xs font-bold tabular-nums text-[#134a78]">
          {percent}% complete
        </span>
      </div>

      {/* Desktop / tablet stepper */}
      <ol className="hidden items-start md:flex">
        {STEPS.map((step, i) => {
          const isDone = completed[i] && i !== current;
          const isActive = i === current;
          const clickable = i < current;
          const Icon = step.icon;
          return (
            <li key={step.id} className="relative flex flex-1 flex-col items-center">
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute left-[-50%] right-[50%] top-5 h-0.5 -translate-y-1/2 transition-colors duration-300",
                    completed[i - 1] || i <= current ? "bg-[#1a5d96]" : "bg-slate-200"
                  )}
                />
              )}
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick(i)}
                aria-current={isActive ? "step" : undefined}
                aria-label={`Step ${i + 1}: ${step.title}${isDone ? " (completed)" : ""}`}
                className={cx(
                  "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5d96]/40",
                  isActive &&
                    "border-[#1a5d96] bg-[#1a5d96] text-white shadow-lg shadow-[#1a5d96]/30 ring-4 ring-[#1a5d96]/15",
                  isDone && "border-[#1a5d96] bg-[#e6f0f9] text-[#1a5d96]",
                  !isActive && !isDone && "border-slate-300 bg-white text-slate-400",
                  clickable ? "cursor-pointer hover:scale-105" : "cursor-default"
                )}
              >
                {isDone ? (
                  <FiCheck className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Icon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <span
                className={cx(
                  "mt-2 px-1 text-center text-xs font-semibold leading-tight",
                  isActive ? "text-[#134a78]" : isDone ? "text-slate-600" : "text-slate-400"
                )}
              >
                {step.title}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Mobile compact stepper */}
      <div className="md:hidden">
        <ol className="flex items-center justify-between gap-1.5">
          {STEPS.map((step, i) => {
            const isDone = completed[i] && i !== current;
            const isActive = i === current;
            const clickable = i < current;
            return (
              <li key={step.id} className="flex flex-1 items-center">
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onStepClick(i)}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`Step ${i + 1}: ${step.title}${isDone ? " (completed)" : ""}`}
                  className={cx(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-300",
                    isActive && "border-[#1a5d96] bg-[#1a5d96] text-white shadow-md ring-4 ring-[#1a5d96]/15",
                    isDone && "border-[#1a5d96] bg-[#e6f0f9] text-[#1a5d96]",
                    !isActive && !isDone && "border-slate-300 bg-white text-slate-400"
                  )}
                >
                  {isDone ? <FiCheck className="h-4 w-4" aria-hidden="true" /> : i + 1}
                </button>
                {i < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cx(
                      "ml-1.5 h-0.5 flex-1 rounded transition-colors duration-300",
                      completed[i] ? "bg-[#1a5d96]" : "bg-slate-200"
                    )}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
};

export default StepProgress;
