import { useState } from "react";
import {
  FaPhoneAlt,
  FaWhatsapp,
  FaUnlock,
  FaMale,
  FaFemale,
  FaRupeeSign,
} from "react-icons/fa";
import {
  MdLocationOn,
  MdSchool,
  MdWorkOutline,
  MdTrackChanges,
  MdLaptopMac,
  MdEventAvailable,
  MdPersonOutline,
  MdTranslate,
  MdSchedule,
  MdSwapHoriz,
  MdSave,
  MdExpandMore,
  MdExpandLess,
  MdAccessTime,
  MdHistory,
  MdVisibility,
  MdContentCopy,
  MdPhoneInTalk,
  MdDescription,
} from "react-icons/md";
import { CopyOutlined } from "@ant-design/icons";
import { formatLongDateAndTime } from "@/utils/dateFormatter";
import { getStatusColorClass } from "@/utils/optionsData";
import { copySingleCandidate } from "@/utils/copyUtils";
import { notifySuccess, notifyError } from "@/utils/toast";
import "./CandidatesCard.css";

// A value is "present" only if it is a non-empty, non-placeholder string
const hasValue = (v) => {
  if (v === null || v === undefined) return false;
  const s = String(v).trim();
  return s !== "" && s !== "-" && s !== "--";
};

const CandidatesCard = ({
  candidates,
  onView,
  searchTerm = "",
  highlightText,
  selectedCandidates = [],
  onCandidateSelection,
  onUnlockDuplicacy,
  isAdmin = false,
}) => {
  const [expandedSummaries, setExpandedSummaries] = useState({});

  const getStatusColor = (status) => {
    if (!status) return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
    return getStatusColorClass(status);
  };

  const getTotalCallDuration = (employeeCallHistory) => {
    if (!employeeCallHistory || employeeCallHistory.length === 0) return "No call made yet";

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

  const formatCallHistory = (employeeCallHistory) => {
    if (!employeeCallHistory || employeeCallHistory.length === 0) return "No call history";

    const sortedHistory = [...employeeCallHistory].sort((a, b) => {
      const dateA = a.date ? new Date(a.date) : new Date(0);
      const dateB = b.date ? new Date(b.date) : new Date(0);
      return dateB - dateA;
    });

    return sortedHistory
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
        return `Call ${sortedHistory.length - index}: ${durationText} (${dateText})`;
      })
      .join("\n");
  };

  const getCallSummaryItems = (callSummary) => {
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

    return items.filter(hasValue);
  };

  const handleCopyCandidateData = (e, candidate) => {
    copySingleCandidate(
      candidate,
      {
        nameField: "name",
        mobileField: "mobileNo",
        whatsappField: "whatsappNo",
      },
      e
    );
  };

  const handleCopyField = async (e, text, label) => {
    e.stopPropagation();
    if (!hasValue(text)) {
      notifyError(`No ${label} to copy`);
      return;
    }
    try {
      await navigator.clipboard.writeText(String(text));
      notifySuccess(`${label} copied`);
    } catch {
      notifyError("Copy failed");
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    const nameParts = name.trim().split(/\s+/);
    if (nameParts.length >= 2) {
      return (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase();
    }
    return nameParts[0][0]?.toUpperCase() || "?";
  };

  const getAvatarColor = (name) => {
    if (!name) return "cc-avatar-purple";
    const classes = [
      "cc-avatar-purple",
      "cc-avatar-indigo",
      "cc-avatar-violet",
      "cc-avatar-blue",
      "cc-avatar-teal",
    ];
    return classes[name.charCodeAt(0) % classes.length];
  };

  const formatRupee = (value) => {
    if (!hasValue(value)) return null;
    return value.toString().startsWith("₹") ? value : `₹${value}`;
  };

  const buildQualificationText = (candidate) => {
    const parts = [];
    if (hasValue(candidate.qualification)) parts.push(candidate.qualification);
    if (hasValue(candidate.course)) {
      let coursePart = candidate.course;
      if (hasValue(candidate.pursuingIn)) coursePart += ` (${candidate.pursuingIn})`;
      else if (hasValue(candidate.completionStatus)) coursePart += ` — ${candidate.completionStatus}`;
      parts.push(coursePart);
    }
    return parts.length ? parts.join(" | ") : null;
  };

  const splitJobInterests = (jobInterestedIn) => {
    if (!hasValue(jobInterestedIn)) return [];
    return jobInterestedIn
      .split(/[,|/]/)
      .map((s) => s.trim())
      .filter(Boolean);
  };

  const renderHighlight = (text) => {
    if (!hasValue(text)) return null;
    return searchTerm ? highlightText(text, searchTerm) : text;
  };

  const getExperienceBadgeLabel = (experience) => {
    if (!hasValue(experience)) return null;
    const lower = experience.toLowerCase();
    if (lower.includes("fresher") || lower === "0") return "Fresher";
    return experience;
  };

  const getDataSavedBadge = (dataSaved) => {
    if (!hasValue(dataSaved)) return null;
    const saved = dataSaved.toLowerCase() === "saved";
    return {
      label: saved ? "Saved" : dataSaved,
      className: saved ? "cc-badge-success" : "cc-badge-danger",
    };
  };

  const getContactedOn = (candidate) => {
    const dateSource = candidate.updatedAt || candidate.registrationDate || candidate.createdAt;
    return {
      date: dateSource ? formatLongDateAndTime(dateSource) : "—",
      by: hasValue(candidate.lastRegisteredByName) ? candidate.lastRegisteredByName : null,
    };
  };

  const toggleSummary = (id) => {
    setExpandedSummaries((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Two columns of label : value rows — only fields that actually have data
  const buildRows = (candidate) => {
    const jobPills = splitJobInterests(candidate?.jobInterestedIn);
    const dataSavedBadge = getDataSavedBadge(candidate?.dataSaved);
    const profile =
      candidate?.currentProfile || candidate?.customCurrentDepartment || candidate?.currentDepartment;
    const pick = (v) => (hasValue(v) ? v : null);

    const left = [
      { key: "qual", icon: MdSchool, label: "Qualification", value: buildQualificationText(candidate) },
      { key: "profile", icon: MdWorkOutline, label: "Current/Last Job Profile", value: pick(profile) },
      { key: "cur", icon: FaRupeeSign, label: "Current/Last Drawn Salary", value: formatRupee(candidate?.currentSalary) },
      { key: "exp", icon: FaRupeeSign, label: "Expected Salary", value: formatRupee(candidate?.salaryExpectation) },
      { key: "jobs", icon: MdTrackChanges, label: "Jobs Interested In", value: jobPills.length ? "pills" : null, pills: jobPills },
      { key: "mode", icon: MdLaptopMac, label: "Work Mode", value: pick(candidate?.workMode) },
      { key: "notice", icon: MdEventAvailable, label: "Notice Period", value: pick(candidate?.noticePeriod) },
    ];

    const right = [
      { key: "fresher", icon: MdPersonOutline, label: "Fresher / Experienced", value: pick(candidate?.experience) },
      { key: "eng", icon: MdTranslate, label: "English Fluency Level", value: pick(candidate?.communication) },
      { key: "shift", icon: MdSchedule, label: "Preferred Shift", value: pick(candidate?.shift) },
      { key: "reloc", icon: MdSwapHoriz, label: "Relocation", value: pick(candidate?.relocation) },
      { key: "saved", icon: MdSave, label: "Data Saved", value: dataSavedBadge ? "badge" : null, badge: dataSavedBadge },
    ];

    return {
      left: left.filter((r) => r.value),
      right: right.filter((r) => r.value),
    };
  };

  const renderRow = (row) => {
    const Icon = row.icon;
    return (
      <div key={row.key} className="cc-row">
        <Icon className="cc-row-icon" aria-hidden />
        <span className="cc-row-label">{row.label}</span>
        <span className="cc-row-sep">:</span>
        <div className="cc-row-value">
          {row.pills ? (
            <div className="cc-job-pills">
              {row.pills.map((job) => (
                <span key={job} className="cc-pill cc-pill-job">
                  {renderHighlight(job)}
                </span>
              ))}
            </div>
          ) : row.badge ? (
            <span className={`cc-pill ${row.badge.className}`}>{row.badge.label}</span>
          ) : (
            renderHighlight(row.value) || row.value
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="cc-card-list">
      {candidates?.map((candidate) => {
        const isSelected = selectedCandidates.includes(candidate._id);
        const summaryItems = getCallSummaryItems(candidate?.callSummary);
        const hasSummary = summaryItems.length > 0;
        const summaryExpanded = expandedSummaries[candidate._id];
        const { left, right } = buildRows(candidate);
        const locationParts = [candidate?.locality, candidate?.city].filter(hasValue);
        const locationText = locationParts.length ? locationParts.join(", ") : null;
        const hasHistory = candidate?.employeeCallHistory?.length > 0;
        const roleText =
          candidate?.currentProfile || candidate?.customCurrentDepartment || candidate?.currentDepartment;
        const contacted = getContactedOn(candidate);
        const showUnlock =
          isAdmin &&
          (candidate?.isLocked || candidate?.alreadyInHistory || candidate?.isLastRegisteredBy);

        return (
          <div
            key={candidate._id}
            className={`candidate-card-new cc-card-refined ${isSelected ? "selected" : ""}`}
          >
            <div className="cc-card-shell">
              <div className="cc-card-main">
                {/* Header */}
                <div className="cc-card-header">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      e.stopPropagation();
                      onCandidateSelection(
                        candidate._id,
                        !selectedCandidates.includes(candidate._id)
                      );
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="candidate-checkbox cc-header-checkbox"
                    aria-label={`Select ${candidate.name || "candidate"}`}
                  />
                  <div className="cc-header-titles">
                    <div className="cc-name-row">
                      <h3 className="candidate-name cc-title" onClick={() => onView(candidate)}>
                        {searchTerm
                          ? highlightText(candidate?.name || "No Name", searchTerm)
                          : candidate?.name || "No Name"}
                      </h3>
                      {getExperienceBadgeLabel(candidate?.experience) && (
                        <span className="cc-pill cc-pill-experience">
                          {renderHighlight(getExperienceBadgeLabel(candidate.experience))}
                        </span>
                      )}
                      {showUnlock && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUnlockDuplicacy(candidate);
                          }}
                          className="action-btn-unlock-inline cc-unlock-btn"
                          title="Unlock Duplicacy"
                        >
                          <FaUnlock className="action-btn-icon" />
                          Unlock
                        </button>
                      )}
                    </div>
                    <div className="cc-meta-row">
                      {hasValue(candidate?.gender) && (
                        <span className="cc-meta-item">
                          {candidate.gender.toLowerCase() === "female" ? (
                            <FaFemale className="cc-meta-icon" aria-hidden />
                          ) : (
                            <FaMale className="cc-meta-icon" aria-hidden />
                          )}
                          {renderHighlight(candidate.gender)}
                        </span>
                      )}
                      {locationText && (
                        <span className="cc-meta-item">
                          <MdLocationOn className="cc-meta-icon" aria-hidden />
                          {renderHighlight(locationText)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Detail rows */}
                <div className="cc-rows-grid">
                  <div className="cc-rows-col">{left.map(renderRow)}</div>
                  {right.length > 0 && <div className="cc-rows-col">{right.map(renderRow)}</div>}
                </div>
              </div>

              {/* Right rail: avatar + contact + CTA */}
              <aside className="cc-right-rail">
                <div className={`cc-rail-avatar ${getAvatarColor(candidate?.name)}`}>
                  {getInitials(candidate?.name || "?")}
                </div>
                {hasValue(roleText) && (
                  <span className="cc-rail-role-pill">{renderHighlight(roleText)}</span>
                )}

                {hasValue(candidate?.mobileNo) && (
                  <div className="cc-contact-chip cc-contact-phone">
                    <FaPhoneAlt className="cc-contact-chip-icon" aria-hidden />
                    <span className="cc-contact-chip-text">
                      {renderHighlight(candidate.mobileNo)}
                    </span>
                    <button
                      type="button"
                      className="cc-copy-mini"
                      onClick={(e) => handleCopyField(e, candidate.mobileNo, "Phone")}
                      title="Copy phone"
                    >
                      <CopyOutlined />
                    </button>
                  </div>
                )}

                {hasValue(candidate?.whatsappNo) && (
                  <div className="cc-contact-chip cc-contact-wa">
                    <FaWhatsapp className="cc-contact-chip-icon" aria-hidden />
                    <span className="cc-contact-chip-text">
                      {renderHighlight(candidate.whatsappNo)}
                    </span>
                    <button
                      type="button"
                      className="cc-copy-mini"
                      onClick={(e) => handleCopyField(e, candidate.whatsappNo, "WhatsApp")}
                      title="Copy WhatsApp"
                    >
                      <CopyOutlined />
                    </button>
                  </div>
                )}

                {hasValue(candidate?.mobileNo) && (
                  <a
                    href={`tel:${candidate.mobileNo}`}
                    className="cc-btn-call"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <FaPhoneAlt className="action-btn-icon" />
                    Call Candidate
                  </a>
                )}

                <div className="cc-text-actions">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onView(candidate);
                    }}
                    className="cc-text-action"
                  >
                    <MdDescription className="cc-text-action-icon" />
                    View Details
                  </button>
                  <span className="cc-text-action-divider" aria-hidden />
                  <button
                    type="button"
                    onClick={(e) => handleCopyCandidateData(e, candidate)}
                    className="cc-text-action"
                    title="Copy name, phone, WhatsApp"
                  >
                    <MdContentCopy className="cc-text-action-icon" />
                    Copy All
                  </button>
                </div>
              </aside>

              {/* Far-right utility icons */}
              <div className="cc-util-rail">
                <button
                  type="button"
                  className="cc-util-btn"
                  title="View details"
                  onClick={(e) => {
                    e.stopPropagation();
                    onView(candidate);
                  }}
                >
                  <MdVisibility />
                </button>
                <button
                  type="button"
                  className="cc-util-btn"
                  title="Copy name, phone, WhatsApp"
                  onClick={(e) => handleCopyCandidateData(e, candidate)}
                >
                  <MdContentCopy />
                </button>
                <div className="cc-util-history-wrap group">
                  <button
                    type="button"
                    className={`cc-util-btn ${hasHistory ? "" : "cc-util-btn-disabled"}`}
                    title="Call history"
                  >
                    <MdHistory />
                  </button>
                  {hasHistory && (
                    <div className="cc-history-tooltip">
                      <pre className="cc-history-pre">
                        {formatCallHistory(candidate.employeeCallHistory)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Profile summary */}
            {hasSummary && (
              <div className="cc-summary-box">
                <div className="cc-summary-head">
                  <div className="cc-summary-title">
                    <MdDescription className="cc-summary-icon" />
                    <span>Profile Summary</span>
                  </div>
                  {summaryItems.length > 1 || summaryItems.join(" ").length > 160 ? (
                    <button
                      type="button"
                      className="cc-summary-toggle"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSummary(candidate._id);
                      }}
                    >
                      {summaryExpanded ? (
                        <>
                          Show Less <MdExpandLess />
                        </>
                      ) : (
                        <>
                          Show More <MdExpandMore />
                        </>
                      )}
                    </button>
                  ) : null}
                </div>
                <ul
                  className={`cc-summary-list ${
                    summaryExpanded ? "cc-summary-expanded" : "cc-summary-collapsed"
                  }`}
                >
                  {summaryItems.map((item, idx) => (
                    <li key={idx}>{searchTerm ? highlightText(item, searchTerm) : item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Footer */}
            <footer className="cc-card-footer">
              <div className="cc-footer-left">
                <span className="cc-footer-meta">
                  <MdPhoneInTalk className="cc-footer-icon" aria-hidden />
                  <span>
                    <strong>Contacted On:</strong> {contacted.date}
                    {contacted.by && (
                      <>
                        {" "}
                        by <strong>{contacted.by}</strong>
                      </>
                    )}
                  </span>
                </span>
                <span className="cc-footer-divider" aria-hidden />
                <span className="cc-footer-meta">
                  <MdAccessTime className="cc-footer-icon" aria-hidden />
                  {getTotalCallDuration(candidate?.employeeCallHistory)}
                </span>
              </div>
              {candidate?.callStatus && (
                <div className="cc-footer-status">
                  <MdPhoneInTalk className="cc-footer-icon" aria-hidden />
                  <span className="cc-footer-status-label">Call Status:</span>
                  <span className={`cc-status-pill ${getStatusColor(candidate.callStatus)}`}>
                    {renderHighlight(candidate.callStatus)}
                  </span>
                </div>
              )}
            </footer>
          </div>
        );
      })}
    </div>
  );
};

export default CandidatesCard;
