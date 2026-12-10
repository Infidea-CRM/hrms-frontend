import { STEPS } from "./formConfig";

/** Pick the first wizard step that has a server validation error */
export const firstStepForServerErrors = (errors = {}) => {
  const keys = Object.keys(errors);
  if (keys.length === 0) return -1;

  const stepHasError = (stepIndex) => {
    const fieldGroups = [
      ["fullName", "fatherName", "mobile", "whatsapp", "email", "dob", "gender", "genderOther"],
      [
        "experienceType",
        "experienceTypeOther",
        "currentlyWorking",
        "currentCompany",
        "currentDesignation",
        "currentSalary",
        "currentFrom",
        "currentTo",
        "previousExperiences",
      ],
      [
        "qualification",
        "qualificationOther",
        "course",
        "courseOther",
        "completionStatus",
        "completionStatusOther",
        "completionYear",
        "completionYearOther",
      ],
      ["state", "stateOther", "city", "cityOther", "locality", "localityOther"],
      [
        "jobInterest",
        "expectedSalary",
        "noticePeriod",
        "noticePeriodOther",
        "shift",
        "shiftOther",
        "englishLevel",
        "englishLevelOther",
      ],
      ["about"],
    ];

    const group = fieldGroups[stepIndex] || [];
    if (group.some((f) => keys.includes(f))) return true;
    if (stepIndex === 1 && keys.some((k) => k.startsWith("exp."))) return true;
    return false;
  };

  return STEPS.findIndex((_, i) => stepHasError(i));
};