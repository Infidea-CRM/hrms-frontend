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
    <div className="jaf-root jaf-page min-h-screen w-full overflow-x-hidden text-slate-900">
      <div className="jaf-page-deco" aria-hidden="true">
        <div className="jaf-page-deco__wave jaf-page-deco__wave--left" />
        <div className="jaf-page-deco__wave jaf-page-deco__wave--right" />
        <div className="jaf-page-deco__glow jaf-page-deco__glow--orange" />
        <div className="jaf-page-deco__glow jaf-page-deco__glow--cyan" />
      </div>

      <JobApplicationHero />

      <main className="relative z-10 mx-auto max-w-5xl px-3 pb-28 sm:px-4 sm:pb-14 md:pb-16">
        <div
          ref={cardRef}
          className="jaf-card scroll-mt-4 overflow-hidden rounded-[1.35rem] border border-white/80 bg-white shadow-[0_24px_64px_rgba(8,32,58,0.35)] sm:rounded-[1.75rem]"
        >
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

              <form
                noValidate
                onSubmit={handleFormSubmit}
                className="px-4 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-7"
              >
                <div className="jaf-step-header mb-6 flex items-start gap-3 pb-5 sm:gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8f2fa] text-[#1a5d96] sm:h-12 sm:w-12">
                    <StepIcon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-slate-500 sm:text-xs">
                      Step {step + 1} of {STEPS.length}
                    </p>
                    <h2
                      className="mt-0.5 text-lg font-bold text-slate-900 sm:text-[1.35rem]"
                      tabIndex={-1}
                    >
                      {stepMeta.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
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

                <div className="jaf-form-actions fixed inset-x-0 bottom-0 z-30 flex flex-row gap-3 border-t border-slate-200 bg-white/96 px-4 py-3 shadow-[0_-10px_28px_rgba(15,45,74,0.12)] backdrop-blur-sm pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:z-auto sm:mt-8 sm:justify-between sm:border-t sm:border-slate-100 sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-6 sm:shadow-none sm:backdrop-blur-none">
                  <button
                    type="button"
                    onClick={handlePrevious}
                    disabled={step === 0}
                    className={cx(
                      "inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5d96]/35 sm:h-11 sm:min-w-[8.5rem] sm:flex-none sm:px-6",
                      step === 0 && "cursor-not-allowed opacity-45 hover:border-slate-300 hover:bg-white"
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
                      "inline-flex h-12 min-w-0 flex-[1.35] items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold text-white shadow-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:h-11 sm:min-w-[9.5rem] sm:flex-none sm:px-6",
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
