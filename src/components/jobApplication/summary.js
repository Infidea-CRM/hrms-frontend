import { OTHER } from "./formConfig";

const EMPTY = "—";

const resolveOther = (value, other) => (value === OTHER ? other : value);

const formatDate = (date) =>
  date
    ? date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : null;

const formatMonth = (date) =>
  date ? date.toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : null;

const rupees = (digits) => (digits ? `₹ ${Number(digits).toLocaleString("en-IN")}` : null);

const row = (label, value) => ({ label, value: value && String(value).trim() ? value : EMPTY });

const duration = (from, to, present) => {
  const start = formatMonth(from);
  if (!start) return null;
  return `${start} – ${present ? "Present" : formatMonth(to) || EMPTY}`;
};

/**
 * Builds a read-only summary of ONLY the fields that are currently visible
 * (e.g. work experience is skipped for freshers, hidden "Other" values are ignored).
 */
export const buildSummary = (d) => {
  const sections = [];

  sections.push({
    title: "Personal Information",
    rows: [
      row("Full Name", d.fullName.trim()),
      row("Father's Name", d.fatherName.trim()),
      row("Primary Contact Number", d.mobile ? `+91 ${d.mobile}` : null),
      row("WhatsApp Number", d.whatsapp ? `+91 ${d.whatsapp}` : null),
      row("Email ID", d.email.trim()),
      row("Date of Birth", formatDate(d.dob)),
      row("Gender", resolveOther(d.gender, d.genderOther.trim())),
    ],
  });

  const experienceRows = [
    row("Fresher / Experienced", resolveOther(d.experienceType, d.experienceTypeOther.trim())),
  ];
  if (d.experienceType === "Experienced") {
    const working = d.currentlyWorking === "Yes";
    experienceRows.push(row("Currently Working", d.currentlyWorking));
    experienceRows.push(row(working ? "Current Company" : "Last Company", d.currentCompany.trim()));
    experienceRows.push(
      row(working ? "Current Designation" : "Last Designation", d.currentDesignation.trim())
    );
    experienceRows.push(
      row(
        working ? "Current Salary (Monthly)" : "Last Drawn Salary (Monthly)",
        rupees(d.currentSalary)
      )
    );
    experienceRows.push(
      row("Duration", duration(d.currentFrom, d.currentTo, working))
    );
    d.previousExperiences.forEach((rec, i) => {
      experienceRows.push(
        row(
          `Previous Experience ${i + 1}`,
          [
            rec.company.trim(),
            rec.designation.trim(),
            duration(rec.from, rec.to, false),
            rupees(rec.salary),
          ]
            .filter(Boolean)
            .join(" · ")
        )
      );
    });
  }
  sections.push({ title: "Work Experience", rows: experienceRows });

  const isOtherQualification = d.qualification === OTHER;
  sections.push({
    title: "Education Details",
    rows: [
      row("Highest Qualification", resolveOther(d.qualification, d.qualificationOther.trim())),
      row(
        "Course / Specialisation",
        isOtherQualification ? d.courseOther.trim() : resolveOther(d.course, d.courseOther.trim())
      ),
      row("Completion Status", resolveOther(d.completionStatus, d.completionStatusOther.trim())),
      ...(d.completionStatus && d.completionStatus !== OTHER
        ? [
            row(
              d.completionStatus === "Pursuing" ? "Expected Completion Year" : "Completion Year",
              resolveOther(d.completionYear, d.completionYearOther.trim())
            ),
          ]
        : []),
    ],
  });

  sections.push({
    title: "Location Details",
    rows: [
      row("State", resolveOther(d.state, d.stateOther.trim())),
      row(
        "City",
        d.state === OTHER ? d.cityOther.trim() : resolveOther(d.city, d.cityOther.trim())
      ),
      row(
        "Locality",
        d.state === OTHER ? d.localityOther.trim() : resolveOther(d.locality, d.localityOther.trim())
      ),
    ],
  });

  sections.push({
    title: "Job Preferences",
    rows: [
      row("Job Interested In", d.jobInterest.trim()),
      row("Expected Salary", rupees(d.expectedSalary)),
      row("Notice Period", resolveOther(d.noticePeriod, d.noticePeriodOther.trim())),
      row("Preferred Shift", resolveOther(d.shift, d.shiftOther.trim())),
      row("English Fluency Level", resolveOther(d.englishLevel, d.englishLevelOther.trim())),
    ],
  });

  sections.push({
    title: "Additional Information",
    rows: [row("About Yourself", d.about.trim())],
  });

  return sections;
};
