import {
  FiUser,
  FiBriefcase,
  FiBookOpen,
  FiMapPin,
  FiTarget,
  FiFileText,
} from "react-icons/fi";

export const OTHER = "Other";

export const STEPS = [
  {
    id: "personal",
    title: "Personal Information",
    short: "Personal",
    subtitle: "Your basic contact details.",
    icon: FiUser,
  },
  {
    id: "experience",
    title: "Work Experience",
    short: "Experience",
    subtitle: "Your employment history.",
    icon: FiBriefcase,
  },
  {
    id: "education",
    title: "Education Details",
    short: "Education",
    subtitle: "Your educational background.",
    icon: FiBookOpen,
  },
  {
    id: "location",
    title: "Location Details",
    short: "Location",
    subtitle: "Where you are located.",
    icon: FiMapPin,
  },
  {
    id: "preferences",
    title: "Job Preferences",
    short: "Preferences",
    subtitle: "The kind of job you are looking for.",
    icon: FiTarget,
  },
  {
    id: "additional",
    title: "Additional Information",
    short: "Additional",
    subtitle: "Anything else you would like to share.",
    icon: FiFileText,
  },
];

/* ----------------------------- Dropdown options ---------------------------- */

export const GENDER_OPTIONS = [
  "Male",
  "Female",
  { value: OTHER, label: "Other (Please Specify)" },
];

export const EXPERIENCE_TYPES = ["Fresher", "Experienced", OTHER];

export const YES_NO_OPTIONS = [
  { value: "Yes", label: "Yes" },
  { value: "No", label: "No" },
];

export const QUALIFICATIONS = ["Undergraduate", "Graduate", "Post Graduate", OTHER];

export const COURSES_BY_QUALIFICATION = {
  Undergraduate: ["BA", "BCom", "BBA", "BSc", "BCA", "BTech", "BPharma", "Diploma", OTHER],
  Graduate: ["BA", "BCom", "BBA", "BSc", "BCA", "BTech", "BPharma", "BEd", OTHER],
  "Post Graduate": ["MBA", "MCA", "MCom", "MSc", "MA", "MTech", OTHER],
};

export const COMPLETION_STATUS = ["Completed", "Pursuing", OTHER];

export const NOTICE_PERIODS = [
  "Immediate Joiner",
  "7 Days",
  "10 Days",
  "15 Days",
  "30 Days",
  "45 Days",
  "60 Days",
  "90 Days or More",
  OTHER,
];

export const SHIFTS = ["Day Shift", "Night Shift", "Any Shift Will Work", OTHER];

export const ENGLISH_LEVELS = [
  "Excellent",
  "Good",
  "Average",
  "Not Comfortable in English",
  OTHER,
];

/**
 * Completion year options.
 * Completed -> recent years (descending). Pursuing -> upcoming years (ascending).
 */
export const getYearOptions = (status) => {
  const current = new Date().getFullYear();
  const years =
    status === "Pursuing"
      ? Array.from({ length: 9 }, (_, i) => String(current + i))
      : Array.from({ length: current - 1979 }, (_, i) => String(current - i));
  return [...years, OTHER];
};

/* ------------------------------- Form state -------------------------------- */

let recordCounter = 0;
export const createExperienceRecord = () => {
  recordCounter += 1;
  return {
    id: `exp-${Date.now()}-${recordCounter}`,
    company: "",
    designation: "",
    salary: "",
    from: null,
    to: null,
  };
};

export const initialData = {
  // Step 1 - Personal
  fullName: "",
  fatherName: "",
  mobile: "",
  whatsapp: "",
  sameAsMobile: false,
  email: "",
  dob: null,
  gender: "",
  genderOther: "",

  // Step 2 - Work experience
  experienceType: "",
  experienceTypeOther: "",
  currentlyWorking: "",
  currentCompany: "",
  currentDesignation: "",
  currentSalary: "",
  currentFrom: null,
  currentTo: null,
  previousExperiences: [],

  // Step 3 - Education
  qualification: "",
  qualificationOther: "",
  course: "",
  courseOther: "",
  completionStatus: "",
  completionStatusOther: "",
  completionYear: "",
  completionYearOther: "",

  // Step 4 - Location
  state: "",
  stateOther: "",
  city: "",
  cityOther: "",
  locality: "",
  localityOther: "",

  // Step 5 - Job preferences
  jobInterest: "",
  expectedSalary: "",
  noticePeriod: "",
  noticePeriodOther: "",
  shift: "",
  shiftOther: "",
  englishLevel: "",
  englishLevelOther: "",

  // Step 6 - Additional
  about: "",
};

export const ABOUT_MAX_LENGTH = 1000;
