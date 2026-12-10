import { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FiAlertCircle, FiCalendar, FiCheck, FiChevronDown } from "react-icons/fi";
import { OTHER } from "./formConfig";
import "./jobApplication.css";

export const cx = (...classes) => classes.filter(Boolean).join(" ");

/** True on small (touch) screens - used to make the date picker a full-screen portal. */
export const useIsMobile = (breakpoint = 640) => {
  const query = `(max-width: ${breakpoint - 1}px)`;
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" && window.matchMedia ? window.matchMedia(query).matches : false
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mql = window.matchMedia(query);
    const handler = (e) => setIsMobile(e.matches);
    setIsMobile(mql.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);

  return isMobile;
};

const isIOSDevice = () => {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
};

const isAndroidDevice = () => {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent || "");
};

const getPreferNativeDatePicker = () => {
  if (typeof window === "undefined") return false;
  if (isIOSDevice() || isAndroidDevice()) return true;
  if (!window.matchMedia) return false;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.matchMedia("(max-width: 1023px)").matches;
  const touch =
    "ontouchstart" in window ||
    (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0);
  return coarse || (narrow && touch);
};

let nativeMonthInputSupported;
const supportsNativeMonthInput = () => {
  if (typeof document === "undefined") return false;
  if (nativeMonthInputSupported !== undefined) return nativeMonthInputSupported;
  const probe = document.createElement("input");
  probe.setAttribute("type", "month");
  nativeMonthInputSupported = probe.type === "month";
  return nativeMonthInputSupported;
};

/** Touch / phone / tablet: reliable OS date & month sheets (Android + iOS). */
const usePreferNativeDatePicker = () => {
  const [preferNative, setPreferNative] = useState(getPreferNativeDatePicker);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const sync = () => setPreferNative(getPreferNativeDatePicker());
    sync();
    const media = ["(pointer: coarse)", "(max-width: 1023px)"].map((q) =>
      window.matchMedia(q)
    );
    media.forEach((mql) => mql.addEventListener("change", sync));
    window.addEventListener("orientationchange", sync);
    return () => {
      media.forEach((mql) => mql.removeEventListener("change", sync));
      window.removeEventListener("orientationchange", sync);
    };
  }, []);

  return preferNative;
};

const coalesceDate = (value) =>
  value instanceof Date && !Number.isNaN(value.getTime()) ? value : null;

const openNativePicker = (event) => {
  const input = event.currentTarget;
  if (input.disabled) return;
  input.focus({ preventScroll: true });
  if (typeof input.showPicker === "function") {
    try {
      input.showPicker();
    } catch {
      /* Some WebViews only open the sheet after focus */
    }
  }
};

/* --------------------------------- Styling --------------------------------- */

const inputBase =
  "jaf-field-control block w-full h-12 sm:h-11 rounded-xl border bg-white px-3.5 text-base sm:text-sm " +
  "shadow-sm transition-colors duration-150 focus:outline-none focus:ring-2 " +
  "disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 disabled:shadow-none";

const stateClass = (error) =>
  error
    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
    : "border-slate-300 hover:border-slate-400 focus:border-[#1a5d96] focus:ring-[#1a5d96]/20";

const describedBy = (id, error, hint) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

/* ------------------------------ Field wrapper ------------------------------ */

export const FieldShell = ({
  id,
  label,
  required,
  showOptionalLabel = false,
  hint,
  error,
  className,
  children,
}) => (
  <div className={cx("min-w-0", className)}>
    {label && (
      <label
        htmlFor={id}
        className="jaf-field-label flex flex-wrap items-center gap-x-1.5 gap-y-0.5"
      >
        <span className="min-w-0 break-words">{label}</span>
        {required ? (
          <>
            <span className="text-red-500" aria-hidden="true">
              *
            </span>
            <span className="sr-only">(required)</span>
          </>
        ) : (
          showOptionalLabel && (
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
              Optional
            </span>
          )
        )}
      </label>
    )}
    {children}
    {hint && !error && (
      <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">
        {hint}
      </p>
    )}
    {error && (
      <p
        id={`${id}-error`}
        role="alert"
        className="mt-1.5 flex items-start gap-1 text-xs font-medium text-red-600"
      >
        <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words">{error}</span>
      </p>
    )}
  </div>
);

/* -------------------------------- Text field ------------------------------- */

export const TextField = ({
  id,
  label,
  required,
  hint,
  error,
  value,
  onChange,
  onBlur,
  type = "text",
  inputMode,
  maxLength,
  placeholder,
  prefix,
  disabled,
  autoComplete,
  transform,
  className,
  showOptionalLabel,
}) => (
  <FieldShell
    id={id}
    label={label}
    required={required}
    showOptionalLabel={showOptionalLabel}
    hint={hint}
    error={error}
    className={className}
  >
    <div className="relative">
      {prefix && (
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-medium text-slate-500">
          {prefix}
        </span>
      )}
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        maxLength={maxLength}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        aria-invalid={error ? "true" : undefined}
        aria-required={required ? "true" : undefined}
        aria-describedby={describedBy(id, error, hint)}
        onChange={(e) => onChange(transform ? transform(e.target.value) : e.target.value)}
        onBlur={onBlur}
        className={cx(inputBase, stateClass(error), prefix && "pl-10")}
      />
    </div>
  </FieldShell>
);

/* ------------------------------- Select field ------------------------------ */

const normaliseOption = (o) => (typeof o === "string" ? { value: o, label: o } : o);

export const SelectField = ({
  id,
  label,
  required,
  hint,
  error,
  value,
  onChange,
  onBlur,
  options,
  placeholder = "Select an option",
  disabled,
  className,
}) => (
  <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
    <div className="relative">
      <select
        id={id}
        value={value}
        disabled={disabled}
        aria-invalid={error ? "true" : undefined}
        aria-required={required ? "true" : undefined}
        aria-describedby={describedBy(id, error, hint)}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={cx(
          inputBase,
          stateClass(error),
          "cursor-pointer appearance-none pr-10",
          !value && "text-slate-400"
        )}
      >
        <option value="">{placeholder}</option>
        {options.map(normaliseOption).map((o) => (
          <option key={o.value} value={o.value} className="text-slate-900">
            {o.label}
          </option>
        ))}
      </select>
      <FiChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
    </div>
  </FieldShell>
);

/**
 * Dropdown that reveals a manual text input whenever "Other" is selected.
 * `select` / `other` are the binding objects produced by the page.
 */
export const DropdownWithOther = ({
  label,
  required,
  hint,
  options,
  select,
  other,
  otherLabel,
  otherPlaceholder,
  placeholder,
  disabled,
  className,
}) => (
  <div className={cx("min-w-0", className)}>
    <SelectField
      {...select}
      label={label}
      required={required}
      hint={hint}
      options={options}
      placeholder={placeholder}
      disabled={disabled}
    />
    {select.value === OTHER && (
      <div className="jaf-fade-in mt-3">
        <TextField
          {...other}
          label={otherLabel}
          required
          placeholder={otherPlaceholder || "Please specify"}
          maxLength={80}
        />
      </div>
    )}
  </div>
);

/* ------------------------------- Date field -------------------------------- */

const pad2 = (n) => String(n).padStart(2, "0");

const toNativeDateValue = (date) => {
  if (!date || Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

const toNativeMonthValue = (date) => {
  if (!date || Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
};

const parseNativeDateValue = (raw) => {
  if (!raw) return null;
  const [y, m, d] = raw.split("-").map((part) => Number(part));
  if (!y || !m || !d) return null;
  const parsed = new Date(y, m - 1, d);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const parseNativeMonthValue = (raw) => {
  if (!raw) return null;
  const [y, m] = raw.split("-").map((part) => Number(part));
  if (!y || !m) return null;
  const parsed = new Date(y, m - 1, 1);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/** Phones / narrow view: OS date picker (reliable). Desktop: react-datepicker. */
export const DateField = ({
  id,
  label,
  required,
  hint,
  error,
  value,
  onChange,
  onBlur,
  monthYear = false,
  withDropdowns = false,
  minDate,
  maxDate,
  placeholder,
  disabled,
  className,
}) => {
  const preferNativePicker = usePreferNativeDatePicker();
  const useNativeMonth = monthYear && supportsNativeMonthInput();
  const useNativeDateInput = preferNativePicker && (!monthYear || useNativeMonth);
  const isIOS = isIOSDevice();
  const isMobileViewport = useIsMobile();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const selectedDate = coalesceDate(value);

  const blockManualDateTyping = (e) => {
    if (e.key === "Tab" || e.key === "Escape" || e.key === "Enter") return;
    e.preventDefault();
  };

  if (useNativeDateInput) {
    const nativeType = monthYear ? "month" : "date";
    const nativeValue = monthYear ? toNativeMonthValue(selectedDate) : toNativeDateValue(selectedDate);
    const nativeMin = monthYear
      ? minDate
        ? toNativeMonthValue(minDate)
        : undefined
      : minDate
        ? toNativeDateValue(minDate)
        : undefined;
    const nativeMax = monthYear
      ? maxDate
        ? toNativeMonthValue(maxDate)
        : undefined
      : maxDate
        ? toNativeDateValue(maxDate)
        : undefined;

    return (
      <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
        <div className="relative">
          <input
            id={id}
            type={nativeType}
            value={nativeValue}
            min={nativeMin}
            max={nativeMax}
            disabled={disabled}
            autoComplete={monthYear ? "off" : "bday"}
            aria-invalid={error ? "true" : undefined}
            aria-required={required ? "true" : undefined}
            aria-describedby={describedBy(id, error, hint)}
            onChange={(e) =>
              onChange(
                monthYear ? parseNativeMonthValue(e.target.value) : parseNativeDateValue(e.target.value)
              )
            }
            onClick={openNativePicker}
            onBlur={onBlur}
            className={cx(
              inputBase,
              stateClass(error),
              "jaf-native-date pr-10",
              isIOS && "jaf-native-date-ios",
              !nativeValue && "jaf-native-date-empty"
            )}
          />
        </div>
      </FieldShell>
    );
  }

  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      <div className="relative jaf-datepicker-anchor">
        <DatePicker
          id={id}
          selected={selectedDate}
          open={calendarOpen}
          onInputClick={() => {
            if (!disabled) setCalendarOpen(true);
          }}
          onClickOutside={() => setCalendarOpen(false)}
          onCalendarClose={() => setCalendarOpen(false)}
          onChange={(date) => {
            onChange(date || null);
            setCalendarOpen(false);
          }}
          onBlur={onBlur}
          dateFormat={monthYear ? "MMM yyyy" : "dd/MM/yyyy"}
          showMonthYearPicker={monthYear}
          showYearDropdown={withDropdowns}
          showMonthDropdown={withDropdowns}
          dropdownMode="select"
          yearDropdownItemNumber={60}
          scrollableYearDropdown
          minDate={minDate}
          maxDate={maxDate}
          placeholderText={placeholder || (monthYear ? "MMM YYYY" : "DD/MM/YYYY")}
          autoComplete="bday"
          disabled={disabled}
          readOnly
          isClearable={!!selectedDate && !disabled}
          shouldCloseOnSelect
          withPortal={isMobileViewport || preferNativePicker}
          onKeyDown={blockManualDateTyping}
          popperPlacement="bottom-start"
          popperProps={{ strategy: "fixed" }}
          popperClassName="jaf-datepicker-popper"
          calendarClassName="jaf-calendar"
          ariaInvalid={error ? "true" : undefined}
          ariaDescribedBy={describedBy(id, error, hint)}
          className={cx(inputBase, stateClass(error), "pr-10 cursor-pointer")}
        />
        {!selectedDate && (
          <FiCalendar
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
        )}
      </div>
    </FieldShell>
  );
};

/* ------------------------------- Text area --------------------------------- */

export const TextAreaField = ({
  id,
  label,
  required,
  hint,
  error,
  value,
  onChange,
  onBlur,
  maxLength,
  rows = 7,
  placeholder,
  className,
}) => (
  <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
    <textarea
      id={id}
      rows={rows}
      value={value}
      maxLength={maxLength}
      placeholder={placeholder}
      aria-invalid={error ? "true" : undefined}
      aria-describedby={describedBy(id, error, hint)}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      className={cx(inputBase, stateClass(error), "h-auto resize-y py-3 leading-relaxed")}
    />
    {maxLength && (
      <p className="mt-1 text-right text-xs text-slate-400" aria-live="polite">
        {value.length}/{maxLength}
      </p>
    )}
  </FieldShell>
);

/* ---------------------------- Segmented choice ----------------------------- */

export const ChoiceGroup = ({ id, label, required, error, value, onChange, options, className }) => (
  <FieldShell id={id} label={label} required={required} error={error} className={className}>
    <div
      id={id}
      role="radiogroup"
      aria-label={label}
      aria-invalid={error ? "true" : undefined}
      tabIndex={-1}
      className="grid grid-cols-2 gap-3 sm:max-w-sm"
    >
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              "flex h-12 sm:h-11 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5d96]/40",
              active
                ? "jaf-choice-btn--active border-[#1a5d96] bg-[#1a5d96] shadow-md"
                : error
                ? "border-red-300 bg-white text-slate-700 hover:border-red-400"
                : "border-slate-300 bg-white text-slate-700 hover:border-[#1a5d96] hover:bg-[#f4f8fc]"
            )}
          >
            {active && <FiCheck className="h-4 w-4 shrink-0" aria-hidden="true" />}
            {o.label}
          </button>
        );
      })}
    </div>
  </FieldShell>
);

/* -------------------------------- Checkbox --------------------------------- */

export const CheckboxField = ({ id, label, checked, onChange, className }) => (
  <label
    htmlFor={id}
    className={cx("mt-2.5 inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 py-1 text-sm text-slate-600 sm:min-h-0", className)}
  >
    <input
      id={id}
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-5 w-5 cursor-pointer rounded border-slate-300 text-[#1a5d96] sm:h-4 sm:w-4 focus:ring-2 focus:ring-[#1a5d96]/30"
    />
    <span>{label}</span>
  </label>
);

/* ------------------------------ Layout helpers ----------------------------- */

export const FieldGrid = ({ children, className }) => (
  <div className={cx("grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2", className)}>{children}</div>
);

export const SubSection = ({ title, icon: Icon, action, children }) => (
  <section className="jaf-fade-in rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h3 className="flex min-w-0 items-center gap-2 text-sm font-bold text-[#134a78]">
        {Icon && <Icon className="h-4 w-4 shrink-0 text-[#ee6c2a]" aria-hidden="true" />}
        <span className="min-w-0 break-words">{title}</span>
      </h3>
      {action}
    </div>
    {children}
  </section>
);
