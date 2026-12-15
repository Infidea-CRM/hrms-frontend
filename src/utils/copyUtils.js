/**
 * Reusable utility functions for copying candidate data to clipboard
 * Used in CallDetails, Lineups, and other pages
 */

import { formatLongDate, formatLongDateAndTime } from "@/utils/dateFormatter";
import { notifySuccess, notifyError } from "./toast";

const hasCopyValue = (value) => {
  if (value === null || value === undefined) return false;
  const text = String(value).trim();
  return text !== "" && text !== "-" && text !== "--";
};

const asText = (value, format) => {
  if (!hasCopyValue(value)) return null;
  return format ? format(value) : String(value).trim();
};

const formatRupee = (value) => {
  if (!hasCopyValue(value)) return null;
  const raw = String(value).trim();
  return raw.startsWith("₹") ? raw : `₹${raw}`;
};

const pushLine = (lines, label, value) => {
  if (!hasCopyValue(value)) return;
  lines.push(`${label}: ${value}`);
};

const pushSection = (lines, title) => {
  if (lines.length > 0 && lines[lines.length - 1] !== "") {
    lines.push("");
  }
  lines.push(`── ${title} ──`);
};

const buildQualificationText = (candidate) => {
  const parts = [];
  if (hasCopyValue(candidate?.qualification)) parts.push(candidate.qualification.trim());
  if (hasCopyValue(candidate?.course)) {
    let coursePart = candidate.course.trim();
    if (hasCopyValue(candidate?.pursuingIn)) {
      coursePart += ` (${candidate.pursuingIn})`;
    } else if (hasCopyValue(candidate?.completionStatus)) {
      coursePart += ` — ${candidate.completionStatus}`;
    }
    parts.push(coursePart);
  }
  return parts.length ? parts.join(" | ") : null;
};

const getCallSummaryLines = (callSummary) => {
  if (!callSummary) return [];

  let items = [];
  if (Array.isArray(callSummary)) {
    items = callSummary.map((item) => {
      if (typeof item === "object" && item?.summary) return item.summary;
      return typeof item === "string" ? item : "";
    });
  } else if (typeof callSummary === "object" && callSummary.summary) {
    items = [callSummary.summary];
  } else if (typeof callSummary === "string") {
    items = [callSummary];
  }

  return items.map((s) => String(s).trim()).filter(hasCopyValue);
};

const formatEmploymentPeriod = (period, label) => {
  if (!period || typeof period !== "object") return null;
  const chunks = [];
  if (hasCopyValue(period.company)) chunks.push(`Company: ${period.company}`);
  if (hasCopyValue(period.designation)) chunks.push(`Designation: ${period.designation}`);
  if (hasCopyValue(period.salary)) chunks.push(`Salary: ${formatRupee(period.salary)}`);
  const from = period.from ? formatLongDate(period.from) : "";
  const to = period.isPresent ? "Present" : period.to ? formatLongDate(period.to) : "";
  if (from || to) chunks.push(`Duration: ${from || "?"} – ${to || "?"}`);
  if (!chunks.length) return null;
  return `${label}\n  ${chunks.join("\n  ")}`;
};

const getTotalCallDurationText = (employeeCallHistory) => {
  if (!employeeCallHistory?.length) return "No call made yet";

  const totalMinutes = employeeCallHistory.reduce((total, call) => {
    let minutes = 0;
    if (typeof call.duration === "string") {
      const parsed = parseInt(call.duration.split(" ")[0], 10);
      minutes = Number.isNaN(parsed) ? 0 : parsed;
    } else if (typeof call.duration === "number") {
      minutes = call.duration;
    }
    return total + minutes;
  }, 0);

  if (totalMinutes === 0) return "No call made yet";
  return totalMinutes <= 1 ? `${totalMinutes} minute` : `${totalMinutes} minutes`;
};

const formatCallHistoryBlock = (employeeCallHistory) => {
  if (!employeeCallHistory?.length) return null;

  const sorted = [...employeeCallHistory].sort((a, b) => {
    const dateA = a.date ? new Date(a.date) : new Date(0);
    const dateB = b.date ? new Date(b.date) : new Date(0);
    return dateB - dateA;
  });

  return sorted
    .map((call, index) => {
      let durationText = "0 minutes";
      if (typeof call.duration === "string") {
        const parsed = parseInt(call.duration.split(" ")[0], 10);
        const minutes = Number.isNaN(parsed) ? 0 : parsed;
        durationText = minutes <= 1 ? `${minutes} minute` : `${minutes} minutes`;
      } else if (typeof call.duration === "number") {
        durationText =
          call.duration <= 1 ? `${call.duration} minute` : `${call.duration} minutes`;
      }
      const dateText = call.date ? formatLongDateAndTime(call.date) : "Date not available";
      return `Call ${sorted.length - index}: ${durationText} (${dateText})`;
    })
    .join("\n");
};

/**
 * Full Call Details card / CRM profile — label:value blocks for WhatsApp, email, notes.
 */
export const formatCallDetailsCandidateForClipboard = (candidate) => {
  const c = candidate || {};
  const lines = [];
  const jobApp = c.jobApplication;
  const locationParts = [c.locality, c.city, c.state].filter(hasCopyValue);

  pushSection(lines, "Basic Information");
  pushLine(lines, "Candidate Name", asText(c.name));
  pushLine(lines, "Gender", asText(c.gender));
  pushLine(lines, "Fresher / Experienced", asText(c.experience));
  pushLine(lines, "Father's Name", asText(c.fatherName));
  pushLine(
    lines,
    "Date of Birth",
    asText(c.dateOfBirth, (d) => formatLongDate(d))
  );

  pushSection(lines, "Contact");
  pushLine(lines, "Phone Number", asText(c.mobileNo));
  pushLine(lines, "WhatsApp Number", asText(c.whatsappNo));
  pushLine(lines, "Email", asText(c.email));

  pushSection(lines, "Location");
  if (locationParts.length) {
    pushLine(lines, "Location", locationParts.join(", "));
  }
  pushLine(lines, "State", asText(c.state));
  pushLine(lines, "City", asText(c.city));
  pushLine(lines, "Locality", asText(c.locality));

  pushSection(lines, "Education");
  pushLine(lines, "Qualification", buildQualificationText(c));
  pushLine(lines, "Course", asText(c.customCourse || c.course));
  pushLine(lines, "Completion Status", asText(c.completionStatus));
  pushLine(lines, "Expected Completion Year", asText(c.pursuingIn));
  pushLine(lines, "Completion Year", asText(c.completionYear));
  pushLine(lines, "Passing Year", asText(c.passingYear));

  pushSection(lines, "Employment & Salary");
  pushLine(
    lines,
    "Current / Last Job Profile",
    asText(c.currentProfile || c.customCurrentDepartment || c.currentDepartment)
  );
  pushLine(
    lines,
    "Current Department",
    asText(c.currentDepartment || c.customCurrentDepartment)
  );
  pushLine(
    lines,
    "Company (Latest Role)",
    asText(c.companyProfile || c.customCompanyProfile)
  );
  pushLine(lines, "Current / Last Drawn Salary", formatRupee(c.currentSalary));
  pushLine(lines, "Expected Salary", formatRupee(c.salaryExpectation));
  pushLine(lines, "Jobs Interested In", asText(c.jobInterestedIn));

  if (jobApp) {
    pushLine(lines, "Currently Working", asText(jobApp.currentlyWorking));
    const primary = formatEmploymentPeriod(jobApp.primaryEmployment, "Primary employment");
    if (primary) lines.push(primary);
    (jobApp.additionalExperiences || []).forEach((exp, idx) => {
      const block = formatEmploymentPeriod(exp, `Previous experience ${idx + 1}`);
      if (block) lines.push(block);
    });
    if (hasCopyValue(jobApp.about)) {
      lines.push("");
      lines.push("About (Job Application):");
      lines.push(jobApp.about.trim());
    }
    pushLine(
      lines,
      "Application Submitted On",
      asText(jobApp.submittedAt, (d) => formatLongDateAndTime(d))
    );
  }

  pushSection(lines, "Preferences");
  pushLine(lines, "English Fluency Level", asText(c.communication));
  pushLine(lines, "Notice Period", asText(c.noticePeriod));
  pushLine(lines, "Preferred Shift", asText(c.shift));
  pushLine(lines, "Relocation", asText(c.relocation));
  pushLine(lines, "Work Mode", asText(c.workMode));

  pushSection(lines, "CRM & Status");
  pushLine(lines, "Source", asText(c.source));
  pushLine(lines, "Registered / Contacted By", asText(c.lastRegisteredByName));
  pushLine(
    lines,
    "Record Created On",
    asText(c.createdAt, (d) => formatLongDateAndTime(d))
  );
  pushLine(
    lines,
    "Last Updated On",
    asText(c.updatedAt, (d) => formatLongDateAndTime(d))
  );
  pushLine(lines, "Call Status", asText(c.callStatus));
  pushLine(lines, "Data Saved", asText(c.dataSaved));
  pushLine(lines, "Total Call Time", getTotalCallDurationText(c.employeeCallHistory));

  if (hasCopyValue(c.jdReferenceCompany)) {
    pushLine(lines, "Company JD", c.jdReferenceCompany);
  }
  if (hasCopyValue(c.jdReferenceProcess)) {
    pushLine(lines, "JD Process", c.jdReferenceProcess);
  }

  const statusLower = String(c.callStatus || "").toLowerCase();
  if (statusLower === "lineup") {
    pushLine(lines, "Lineup Company", asText(c.lineupCompany || c.customLineupCompany));
    pushLine(lines, "Lineup Process", asText(c.lineupProcess || c.customLineupProcess));
    pushLine(lines, "Lineup Date", asText(c.lineupDate, (d) => formatLongDate(d)));
    pushLine(lines, "Interview Date", asText(c.interviewDate, (d) => formatLongDate(d)));
  }
  if (statusLower === "walkin at infidea") {
    pushLine(lines, "Walk-in Date", asText(c.walkinDate, (d) => formatLongDate(d)));
  }

  const summaryLines = getCallSummaryLines(c.callSummary);
  if (summaryLines.length) {
    pushSection(lines, "Profile Summary");
    summaryLines.forEach((item, index) => {
      lines.push(`${index + 1}. ${item}`);
    });
  }

  const historyBlock = formatCallHistoryBlock(c.employeeCallHistory);
  if (historyBlock) {
    pushSection(lines, "Call History");
    lines.push(historyBlock);
  }

  return lines.join("\n").trim();
};

/** Excel paste: header row + tab-separated columns */
export const EXCEL_CANDIDATE_HEADERS = [
  "Candidate Name",
  "Phone Number",
  "WhatsApp Number",
];

const sanitizeExcelCell = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/[\t\r\n]+/g, " ");
};

/**
 * One tab-separated row: Name, Phone, WhatsApp (Excel-friendly).
 */
export const formatCandidateExcelRow = (candidate, options = {}) => {
  const {
    nameField = "name",
    mobileField = "mobileNo",
    whatsappField = "whatsappNo",
  } = options;

  const name = sanitizeExcelCell(
    candidate?.[nameField] || candidate?.candidateName || candidate?.name
  );
  const mobileNo = sanitizeExcelCell(
    candidate?.[mobileField] || candidate?.contactNumber || candidate?.mobileNo
  );
  let whatsappNo = sanitizeExcelCell(candidate?.[whatsappField] || candidate?.whatsappNo);
  if (whatsappNo === "-" || whatsappNo === "--") whatsappNo = "";

  return [name, mobileNo, whatsappNo].join("\t");
};

/**
 * Multiple candidates for Excel: header row + one row per selected id (selection order).
 */
export const formatMultipleCandidatesForExcel = (selectedIds, allCandidates, options = {}) => {
  const { idField = "_id", includeHeader = true, ...rowOptions } = options;

  const rows = (selectedIds || [])
    .map((candidateId) => allCandidates.find((c) => c[idField] === candidateId))
    .filter(Boolean)
    .map((candidate) => formatCandidateExcelRow(candidate, rowOptions));

  if (rows.length === 0) return "";

  return includeHeader
    ? [EXCEL_CANDIDATE_HEADERS.join("\t"), ...rows].join("\n")
    : rows.join("\n");
};

/**
 * Compact tab-separated row (legacy — Lineups / Walk-ins bulk paste).
 */
export const formatCandidateForClipboard = (candidate, options = {}) => {
  const {
    nameField = "name",
    mobileField = "mobileNo",
    whatsappField = "whatsappNo",
  } = options;

  const name = candidate?.[nameField] || candidate?.candidateName || candidate?.name || "";

  const mobileNo =
    candidate?.[mobileField] || candidate?.contactNumber || candidate?.mobileNo || "";

  const whatsappNo =
    candidate?.[whatsappField] && candidate[whatsappField] !== "-"
      ? candidate[whatsappField]
      : candidate?.whatsappNo && candidate.whatsappNo !== "-"
        ? candidate.whatsappNo
        : "";

  return `${name}\t${mobileNo}\t${whatsappNo}`;
};

/**
 * Copy a single candidate's data to clipboard
 * @param {Object} options.format - "callDetails" for full CRM profile, default compact row
 */
export const copySingleCandidate = async (candidate, options = {}, event = null) => {
  if (event) {
    event.stopPropagation();
  }

  if (!candidate) {
    notifyError("No candidate data to copy");
    return false;
  }

  const dataToCopy =
    options.format === "callDetails"
      ? formatCallDetailsCandidateForClipboard(candidate)
      : options.format === "excel"
        ? formatCandidateExcelRow(candidate, options)
        : formatCandidateForClipboard(candidate, options);

  if (!hasCopyValue(dataToCopy)) {
    notifyError("No candidate data to copy");
    return false;
  }

  try {
    await navigator.clipboard.writeText(dataToCopy);
    notifySuccess(
      options.format === "callDetails"
        ? "All candidate details copied!"
        : options.format === "excel"
          ? "Name, phone & WhatsApp copied!"
          : "Copied to clipboard!"
    );
    return true;
  } catch (err) {
    console.error("Failed to copy candidate data:", err);
    notifyError("Failed to copy to clipboard");
    return false;
  }
};

/**
 * Copy multiple candidates' data to clipboard
 */
export const copyMultipleCandidates = async (selectedIds, allCandidates, options = {}) => {
  const { idField = "_id", format, ...formatOptions } = options;

  if (!selectedIds || selectedIds.length === 0) {
    notifyError("No candidates selected");
    return false;
  }

  const isFullProfile = format === "callDetails";
  const isExcel = format === "excel";

  let candidatesData = "";
  if (isExcel) {
    candidatesData = formatMultipleCandidatesForExcel(selectedIds, allCandidates, {
      idField,
      includeHeader: formatOptions.includeHeader !== false,
      ...formatOptions,
    });
  } else {
    const betweenSeparator = isFullProfile ? `\n\n${"=".repeat(48)}\n\n` : "\n";
    candidatesData = selectedIds
      .map((candidateId) => {
        const candidate = allCandidates.find((c) => c[idField] === candidateId);
        if (!candidate) return null;
        return isFullProfile
          ? formatCallDetailsCandidateForClipboard(candidate)
          : formatCandidateForClipboard(candidate, formatOptions);
      })
      .filter(Boolean)
      .join(betweenSeparator);
  }

  if (!candidatesData) {
    notifyError("Could not find selected candidates");
    return false;
  }

  try {
    await navigator.clipboard.writeText(candidatesData);
    const count = selectedIds.length;
    notifySuccess(
      isFullProfile
        ? `Full details copied for ${count} candidate${count !== 1 ? "s" : ""}!`
        : isExcel
          ? `${count} candidate${count !== 1 ? "s" : ""} copied (Excel format)!`
          : `${count} candidate${count !== 1 ? "s" : ""} copied to clipboard!`
    );
    return true;
  } catch (err) {
    console.error("Failed to copy candidate data:", err);
    notifyError("Failed to copy to clipboard");
    return false;
  }
};

/**
 * React hook for managing candidate selection and copy functionality
 */
export const createSelectionHandlers = (setSelectedCandidates, setSelectAll) => {
  const handleSelectAll = (visibleCandidates, currentSelectAll, idField = "_id") => {
    if (currentSelectAll) {
      setSelectedCandidates([]);
    } else {
      const visibleIds = visibleCandidates.map((candidate) => candidate[idField]);
      setSelectedCandidates(visibleIds);
    }
    setSelectAll(!currentSelectAll);
  };

  const handleCandidateSelection = (candidateId, isSelected, visibleCandidates, idField = "_id") => {
    if (isSelected) {
      setSelectedCandidates((prev) => {
        const newSelected = [...prev, candidateId];
        const visibleIds = visibleCandidates.map((c) => c[idField]);
        if (visibleIds.every((id) => newSelected.includes(id))) {
          setSelectAll(true);
        }
        return newSelected;
      });
    } else {
      setSelectedCandidates((prev) => prev.filter((id) => id !== candidateId));
      setSelectAll(false);
    }
  };

  const clearSelection = () => {
    setSelectedCandidates([]);
    setSelectAll(false);
  };

  return {
    handleSelectAll,
    handleCandidateSelection,
    clearSelection,
  };
};

export default {
  formatCallDetailsCandidateForClipboard,
  formatCandidateForClipboard,
  formatCandidateExcelRow,
  formatMultipleCandidatesForExcel,
  EXCEL_CANDIDATE_HEADERS,
  copySingleCandidate,
  copyMultipleCandidates,
  createSelectionHandlers,
};