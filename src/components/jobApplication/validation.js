import {
  OTHER,
  STEPS,
  COURSES_BY_QUALIFICATION,
  getYearOptions,
} from "./formConfig";

const MOBILE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HAS_DIGIT_RE = /\d/;

const isBlank = (v) => v === null || v === undefined || String(v).trim() === "";

const validateMobile = (value, label) => {
  if (isBlank(value)) return `${label} is required`;
  if (!MOBILE_RE.test(value)) return "Enter a valid 10-digit mobile number";
  return null;
};

const validateName = (value, label, required) => {
  if (isBlank(value)) return required ? `${label} is required` : null;
  const v = value.trim();
  if (v.length < 2) return `${label} must be at least 2 characters`;
  if (HAS_DIGIT_RE.test(v)) return `${label} should not contain numbers`;
  return null;
};

/* ------------------------------- Per-step --------------------------------- */

const validatePersonal = (d) => {
  const e = {};

  const nameErr = validateName(d.fullName, "Full name", true);
  if (nameErr) e.fullName = nameErr;

  const fatherErr = validateName(d.fatherName, "Father's name", true);
  if (fatherErr) e.fatherName = fatherErr;

  const mobileErr = validateMobile(d.mobile, "Primary contact number");
  if (mobileErr) e.mobile = mobileErr;

  // When "Same as Primary" is on, WhatsApp mirrors the primary number,
  // so the primary field already reports the error.
  if (!d.sameAsMobile) {
    const waErr = validateMobile(d.whatsapp, "WhatsApp number");
    if (waErr) e.whatsapp = waErr;
  }

  if (isBlank(d.email)) e.email = "Email ID is required";
  else if (!EMAIL_RE.test(d.email.trim())) {
    e.email = "Enter a valid email address";
  }

  if (!d.dob) e.dob = "Date of birth is required";
  else if (d.dob.getTime() > Date.now()) e.dob = "Date of birth cannot be in the future";

  if (isBlank(d.gender)) e.gender = "Please select your gender";
  else if (d.gender === OTHER && isBlank(d.genderOther)) {
    e.genderOther = "Please specify your gender";
  }

  return e;
};

const validateDuration = (from, to, keys, e, { toRequired }) => {
  const now = Date.now();
  if (!from) e[keys.from] = "Start date is required";
  else if (from.getTime() > now) e[keys.from] = "Start date cannot be in the future";

  if (!to) {
    if (toRequired) e[keys.to] = "End date is required";
  } else if (to.getTime() > now) {
    e[keys.to] = "End date cannot be in the future";
  } else if (from && to.getTime() < from.getTime()) {
    e[keys.to] = "End date cannot be before the start date";
  }
};

const validateExperience = (d) => {
  const e = {};
  if (!d.experienceType) {
    e.experienceType = "Select Fresher or Experienced";
    return e;
  }
  if (d.experienceType === OTHER && isBlank(d.experienceTypeOther)) {
    e.experienceTypeOther = "Please specify your experience type";
  }
  if (d.experienceType !== "Experienced") return e;

  if (!d.currentlyWorking) {
    e.currentlyWorking = "Please select Yes or No";
    return e;
  }

  const working = d.currentlyWorking === "Yes";
  if (isBlank(d.currentCompany)) {
    e.currentCompany = working
      ? "Current company name is required"
      : "Last company name is required";
  }
  if (isBlank(d.currentDesignation)) {
    e.currentDesignation = working
      ? "Current designation is required"
      : "Last designation is required";
  }

  validateDuration(
    d.currentFrom,
    d.currentTo,
    { from: "currentFrom", to: "currentTo" },
    e,
    { toRequired: !working }
  );

  d.previousExperiences.forEach((rec) => {
    if (isBlank(rec.company)) e[`exp.${rec.id}.company`] = "Company name is required";
    if (isBlank(rec.designation)) e[`exp.${rec.id}.designation`] = "Designation is required";
    validateDuration(
      rec.from,
      rec.to,
      { from: `exp.${rec.id}.from`, to: `exp.${rec.id}.to` },
      e,
      { toRequired: true }
    );
  });

  return e;
};

const validateEducation = (d) => {
  const e = {};

  if (d.completionStatus === OTHER && isBlank(d.completionStatusOther)) {
    e.completionStatusOther = "Please specify completion status";
  }

  if (d.qualification === OTHER && isBlank(d.qualificationOther)) {
    e.qualificationOther = "Please specify your qualification";
  }

  if (d.qualification && d.qualification !== OTHER && d.course === OTHER) {
    if (isBlank(d.courseOther)) e.courseOther = "Please specify your course / specialisation";
  }

  if (d.qualification && d.qualification !== OTHER && d.course) {
    const valid = COURSES_BY_QUALIFICATION[d.qualification] || [];
    if (!valid.includes(d.course)) e.course = "Please select a valid course";
  }

  if (d.completionStatus && d.completionStatus !== OTHER) {
    if (isBlank(d.completionYear)) {
      e.completionYear =
        d.completionStatus === "Pursuing"
          ? "Expected completion year is required"
          : "Completion year is required";
    } else if (d.completionYear === OTHER) {
      const y = String(d.completionYearOther || "").trim();
      if (!y) e.completionYearOther = "Please specify the year";
      else if (!/^\d{4}$/.test(y)) e.completionYearOther = "Enter a valid 4-digit year";
    } else if (!getYearOptions(d.completionStatus).includes(d.completionYear)) {
      e.completionYear = "Please select a valid year";
    }
  }

  return e;
};

const validateLocation = (d) => {
  const e = {};
  if (d.state === OTHER && isBlank(d.stateOther)) {
    e.stateOther = "Please specify your state";
  }
  if (d.state === OTHER && isBlank(d.cityOther)) {
    e.cityOther = "City is required";
  } else if (d.state && d.state !== OTHER && d.city === OTHER && isBlank(d.cityOther)) {
    e.cityOther = "Please specify your city";
  }
  if (d.state === OTHER && isBlank(d.localityOther)) {
    e.localityOther = "Please specify your locality";
  } else if (d.locality === OTHER && isBlank(d.localityOther)) {
    e.localityOther = "Please specify your locality";
  }
  return e;
};

const validatePreferences = (d) => {
  const e = {};
  if (d.noticePeriod === OTHER && isBlank(d.noticePeriodOther)) {
    e.noticePeriodOther = "Please specify your notice period";
  }
  if (d.shift === OTHER && isBlank(d.shiftOther)) {
    e.shiftOther = "Please specify your preferred shift";
  }
  if (d.englishLevel === OTHER && isBlank(d.englishLevelOther)) {
    e.englishLevelOther = "Please specify your English fluency level";
  }
  return e;
};

const validateAdditional = () => ({});

const VALIDATORS = [
  validatePersonal,
  validateExperience,
  validateEducation,
  validateLocation,
  validatePreferences,
  validateAdditional,
];

export const validateStep = (stepIndex, data) => VALIDATORS[stepIndex](data);

/** Errors for every step merged into one map (keys are unique per field). */
export const validateAll = (data) =>
  STEPS.reduce((acc, _, i) => ({ ...acc, ...validateStep(i, data) }), {});

/** Index of the first step that has validation errors, or -1. */
export const firstInvalidStep = (data) =>
  STEPS.findIndex((_, i) => Object.keys(validateStep(i, data)).length > 0);
