import { FiCheck } from "react-icons/fi";
import { STEPS } from "./formConfig";
import { cx } from "./FormControls";

/**
 * Six-step progress indicator — matches client mock (icons + labels on desktop;
 * horizontal scroll on small screens).
 */
const StepProgress = ({ current, completed, onStepClick }) => (
  <nav
    aria-label="Application progress"
    className="border-b border-slate-100 bg-white px-3 py-4 sm:px-6 sm:py-5 md:px-8"
  >
    <div className="-mx-1 overflow-x-auto pb-1 [scrollbar-width:thin] md:overflow-visible">
      <ol className="flex min-w-[42rem] items-start justify-between gap-1 px-1 md:min-w-0">
        {STEPS.map((step, i) => {
          const isDone = completed[i] && i !== current;
          const isActive = i === current;
          const clickable = i < current;
          const Icon = step.icon;
          return (
            <li
              key={step.id}
              className="relative flex min-w-0 flex-1 flex-col items-center px-0.5"
            >
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute left-[-50%] right-[50%] top-[1.125rem] hidden h-px -translate-y-1/2 md:block",
                    completed[i - 1] || i <= current ? "bg-[#1a5d96]/35" : "bg-slate-200"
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
                  "relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5d96]/40 sm:h-10 sm:w-10",
                  isActive &&
                    "border-[#1a5d96] bg-[#1a5d96] text-white shadow-md shadow-[#1a5d96]/25",
                  isDone && "border-[#1a5d96] bg-[#e8f2fa] text-[#1a5d96]",
                  !isActive && !isDone && "border-slate-200 bg-white text-slate-400",
                  clickable ? "cursor-pointer hover:scale-105" : "cursor-default"
                )}
              >
                {isDone ? (
                  <FiCheck className="h-4 w-4 sm:h-[1.125rem] sm:w-[1.125rem]" aria-hidden="true" />
                ) : (
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                )}
              </button>
              <span
                className={cx(
                  "mt-2 line-clamp-2 w-full text-center text-[0.625rem] font-semibold leading-tight sm:text-[0.6875rem]",
                  isActive ? "text-[#134a78]" : isDone ? "text-slate-600" : "text-slate-400"
                )}
              >
                {step.title}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  </nav>
);

export default StepProgress;