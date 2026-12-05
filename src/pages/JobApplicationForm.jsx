import { useCallback, useEffect, useMemo, useRef, useState, useId } from "react";
import { FiArrowLeft, FiArrowRight, FiCheck } from "react-icons/fi";
import JobApplicationHero from "@/components/jobApplication/JobApplicationHero";
import StepProgress from "@/components/jobApplication/StepProgress";
import ConfirmationView from "@/components/jobApplication/ConfirmationView";
import {
  AdditionalStep,
  EducationStep,
  ExperienceStep,
  LocationStep,
  PersonalStep,
  PreferencesStep,
} from "@/components/jobApplication/FormSteps";
import {
  STEPS,
  createExperienceRecord,
  initialData,
} from "@/components/jobApplication/formConfig";
import {
  firstInvalidStep,
  validateStep,
} from "@/components/jobApplication/validation";
import { cx } from "@/components/jobApplication/FormControls";
import { buildSubmitPayload } from "@/components/jobApplication/submitPayload";
import { submitJobApplication } from "@/components/jobApplication/jobApplicationApi";
import { firstStepForServerErrors } from "@/components/jobApplication/serverErrorRouting";

const STEP_COMPONENTS = [
  PersonalStep,
  ExperienceStep,
  EducationStep,
  LocationStep,
  PreferencesStep,
  AdditionalStep,
];

const freshData = () => ({ ...initialData, previousExperiences: [] });

const newSubmissionToken = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
  : `jaf-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

const JobApplicationForm = () => {
  const [data, setData] = useState(freshData);
  const [step, setStep] = useState(0);
  const [maxReached, setMaxReached] = useState(0);
  const [attempted, setAttempted] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [serverErrors, setServerErrors] = useState({});
  const [candidateId, setCandidateId] = useState("");
  const [submissionToken, setSubmissionToken] = useState(() => newSubmissionToken());
  const cardRef = useRef(null);
  const formAlertId = useId();

  const isLast = step === STEPS.length - 1;
  const StepComponent = STEP_COMPONENTS[step];

  useEffect(() => {
    const previous = document.title;
    document.title = "Infidea – Job Application Form";
    return () => {
      document.title = previous;
    };
  }, []);

  const errors = useMemo(() => validateStep(step, data), [step, data]);

  // A step counts as complete once the user has moved past it and it is still valid.
  const completed = useMemo(
    () =>
      STEPS.map((_, i) =>
        submitted ? true : i < maxReached && Object.keys(validateStep(i, data)).length === 0
      ),
    [data, maxReached, submitted]
  );

  const update = useCallback((patch) => setData((d) => ({ ...d, ...patch })), []);

  const showError = (key) =>
    serverErrors[key] ||
    (attempted[step] || touched[key] ? errors[key] : undefined);
  const markTouched = (key) => setTouched((t) => (t[key] ? t : { ...t, [key]: true }));

  const bind = (name, { clears = [] } = {}) => ({
    id: `jaf-${name}`,
    value: data[name],
    error: showError(name),
    onChange: (value) => {
      const patch = { [name]: value };
      clears.forEach((c) => {
        patch[c] = initialData[c];
      });
      update(patch);
    },
    onBlur: () => markTouched(name),
  });

  const bindRecord = (recId, field) => {
    const key = `exp.${recId}.${field}`;
    const rec = data.previousExperiences.find((r) => r.id === recId);
    return {
      id: `jaf-exp-${recId}-${field}`,
      value: rec ? rec[field] : "",
      error: showError(key),
      onChange: (value) =>
        setData((d) => ({
          ...d,
          previousExperiences: d.previousExperiences.map((r) =>
            r.id === recId ? { ...r, [field]: value } : r
          ),
        })),
      onBlur: () => markTouched(key),
    };
  };

  const addRecord = () =>
    setData((d) => ({
      ...d,
      previousExperiences: [...d.previousExperiences, createExperienceRecord()],
    }));

  const removeRecord = (recId) =>
    setData((d) => ({
      ...d,
      previousExperiences: d.previousExperiences.filter((r) => r.id !== recId),
    }));

  const scrollToCard = () => {
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const focusFirstError = () => {
    setTimeout(() => {
      const el = cardRef.current?.querySelector('[aria-invalid="true"]');
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus?.({ preventScroll: true });
      }
    }, 60);
  };

  const goToStep = (index) => {
    setStep(index);
    scrollToCard();
  };

  const handleNext = () => {
    setAttempted((a) => ({ ...a, [step]: true }));
    if (Object.keys(errors).length > 0) {
      focusFirstError();
      return;
    }
    setMaxReached((m) => Math.max(m, step + 1));
    goToStep(step + 1);
  };

  const handlePrevious = () => {
    if (step > 0) goToStep(step - 1);
  };

  const handleSubmit = async () => {
    if (submitting) return;

    const invalid = firstInvalidStep(data);
    if (invalid !== -1) {
      setAttempted((a) => ({ ...a, [invalid]: true }));
      setMaxReached((m) => Math.max(m, STEPS.length - 1));
      goToStep(invalid);
      focusFirstError();
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    setServerErrors({});

    try {
      const payload = buildSubmitPayload(data, submissionToken);
      const result = await submitJobApplication(payload);
      setCandidateId(result?.data?.candidateId || "");
      setSubmitted(true);
      scrollToCard();
    } catch (err) {
      if (err.errors && Object.keys(err.errors).length > 0) {
        setServerErrors(err.errors);
        const serverStep = firstStepForServerErrors(err.errors);
        if (serverStep !== -1) {
          setAttempted((a) => ({ ...a, [serverStep]: true }));
          goToStep(serverStep);
        }
        focusFirstError();
      }
      setSubmitError(
        err.message ||
          "We could not save your application. Please check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isLast) handleSubmit();
    else handleNext();
  };

  const handleReset = () => {
    setData(freshData());
    setStep(0);
    setMaxReached(0);
    setAttempted({});
    setTouched({});
    setSubmitted(false);
    setCandidateId("");
    setSubmitError("");
    setServerErrors({});
    setSubmissionToken(newSubmissionToken());
    scrollToCard();
  };

  const stepMeta = STEPS[step];
  const StepIcon = stepMeta.icon;

  return (
    <div className="jaf-root min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#f4f8fc] via-white to-[#fdf3ec] text-slate-900">
      <JobApplicationHero />

      <main className="relative mx-auto max-w-4xl px-3 pb-28 pt-4 sm:px-4 sm:pb-12 sm:pt-6">
        <div
          ref={cardRef}
          className="scroll-mt-4 overflow-visible rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-[#134a78]/10"
        >
          <div className="h-1.5 bg-gradient-to-r from-[#1a5d96] via-[#4a90c8] to-[#ee6c2a]" />

          {submitted ? (
            <ConfirmationView
              data={data}
              candidateId={candidateId}
              onEdit={() => setSubmitted(false)}
              onReset={handleReset}
            />
          ) : (
            <>
              <StepProgress current={step} completed={completed} onStepClick={goToStep} />

              <form noValidate onSubmit={handleFormSubmit} className="px-4 pb-6 pt-6 sm:px-8 sm:pb-8">
                <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-5 sm:gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e6f0f9] text-[#1a5d96] sm:h-12 sm:w-12">
                    <StepIcon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#ee6c2a]">
                      Step {step + 1} of {STEPS.length}
                    </p>
                    <h2 className="text-lg font-semibold text-slate-900 sm:text-xl" tabIndex={-1}>
                      {stepMeta.title}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {stepMeta.subtitle} Fields marked with{" "}
                      <span className="font-bold text-red-500">*</span> are required.
                    </p>
                  </div>
                </div>

                {submitError && (
                  <div
                    id={formAlertId}
                    role="alert"
                    className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    {submitError}
                  </div>
                )}

                <div key={step} className="jaf-fade-in">
                  <StepComponent
                    data={data}
                    update={update}
                    bind={bind}
                    bindRecord={bindRecord}
                    addRecord={addRecord}
                    removeRecord={removeRecord}
                  />
                </div>

                <div className="fixed inset-x-0 bottom-0 z-30 flex flex-row gap-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(19,74,120,0.10)] backdrop-blur sm:static sm:z-auto sm:mt-8 sm:flex-row sm:justify-between sm:border-t sm:border-slate-100 sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-6 sm:shadow-none sm:backdrop-blur-none">
                  <button
                    type="button"
                    onClick={handlePrevious}
                    disabled={step === 0}
                    className={cx(
                      "inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm sm:px-6 font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5d96]/40 sm:h-11 sm:flex-none sm:min-w-[130px]",
                      step === 0 && "cursor-not-allowed opacity-50 hover:bg-white"
                    )}
                  >
                    <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </button>

                  <button
                    type="submit"
                    disabled={isLast && submitting}
                    aria-busy={isLast && submitting}
                    className={cx(
                      "inline-flex h-12 flex-[1.4] items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-white sm:px-6 shadow-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:h-11 sm:flex-none sm:min-w-[170px]",
                      isLast
                        ? "bg-[#ee6c2a] hover:bg-[#d95d1f] focus-visible:ring-[#ee6c2a]/50"
                        : "bg-[#1a5d96] hover:bg-[#134a78] focus-visible:ring-[#1a5d96]/50",
                      isLast && submitting && "cursor-wait opacity-80 hover:bg-[#ee6c2a]"
                    )}
                  >
                    {isLast ? (
                      <>
                        <FiCheck className="h-4 w-4" aria-hidden="true" />
                        {submitting ? "Submitting…" : "Submit Application"}
                      </>
                    ) : (
                      <>
                        Next
                        <FiArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default JobApplicationForm;
