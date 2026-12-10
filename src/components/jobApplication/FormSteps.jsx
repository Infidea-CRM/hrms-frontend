import { FiBriefcase, FiInfo, FiPlus, FiTrash2 } from "react-icons/fi";
import {
  ABOUT_MAX_LENGTH,
  COMPLETION_STATUS,
  COURSES_BY_QUALIFICATION,
  ENGLISH_LEVELS,
  EXPERIENCE_TYPES,
  GENDER_OPTIONS,
  NOTICE_PERIODS,
  OTHER,
  QUALIFICATIONS,
  SHIFTS,
  YES_NO_OPTIONS,
  getYearOptions,
} from "./formConfig";
import { STATES, getCities, getLocalities } from "./locations";
import {
  ChoiceGroup,
  CheckboxField,
  DateField,
  DropdownWithOther,
  FieldGrid,
  SelectField,
  SubSection,
  TextAreaField,
  TextField,
} from "./FormControls";

const digitsOnly = (v) => v.replace(/\D/g, "");

const formatRupees = (digits) =>
  digits ? `₹ ${Number(digits).toLocaleString("en-IN")}` : undefined;

/* ------------------------------ Step 1: Personal --------------------------- */

export const PersonalStep = ({ data, update, bind }) => {
  const mobileBind = bind("mobile");
  const handleMobileChange = (value) =>
    update({ mobile: value, ...(data.sameAsMobile ? { whatsapp: value } : {}) });

  return (
    <FieldGrid>
      <TextField
        {...bind("fullName")}
        label="Full Name"
        required
        placeholder="Enter your full name"
        autoComplete="name"
        maxLength={80}
      />
      <TextField
        {...bind("fatherName")}
        label="Father's Name"
        required
        placeholder="Enter your father's name"
        maxLength={80}
      />

      <TextField
        {...mobileBind}
        onChange={handleMobileChange}
        label="Primary Contact Number"
        required
        type="tel"
        inputMode="numeric"
        prefix="+91"
        placeholder="10-digit mobile number"
        autoComplete="tel-national"
        maxLength={10}
        transform={digitsOnly}
      />

      <div className="min-w-0">
        <TextField
          {...bind("whatsapp")}
          label="WhatsApp Number"
          required
          type="tel"
          inputMode="numeric"
          prefix="+91"
          placeholder="10-digit WhatsApp number"
          maxLength={10}
          transform={digitsOnly}
          disabled={data.sameAsMobile}
        />
        <CheckboxField
          id="jaf-sameAsMobile"
          label="Same as Primary Contact Number"
          checked={data.sameAsMobile}
          onChange={(checked) =>
            update(
              checked
                ? { sameAsMobile: true, whatsapp: data.mobile }
                : { sameAsMobile: false }
            )
          }
        />
      </div>

      <TextField
        {...bind("email")}
        label="Email ID"
        required
        type="email"
        inputMode="email"
        placeholder="name@example.com"
        autoComplete="email"
        maxLength={100}
      />
      <DateField
        {...bind("dob")}
        label="Date of Birth"
        required
        withDropdowns
        minDate={new Date(new Date().getFullYear() - 100, 0, 1)}
        maxDate={new Date()}
      />

      <DropdownWithOther
        label="Gender"
        required
        options={GENDER_OPTIONS}
        select={bind("gender", { clears: ["genderOther"] })}
        other={bind("genderOther")}
        otherLabel="Please specify your gender"
        otherPlaceholder="Specify gender"
      />
    </FieldGrid>
  );
};

/* ---------------------------- Step 2: Experience --------------------------- */

export const ExperienceStep = ({ data, update, bind, bindRecord, addRecord, removeRecord }) => {
  const isExperienced = data.experienceType === "Experienced";
  const working = data.currentlyWorking === "Yes";
  const answered = !!data.currentlyWorking;
  const now = new Date();

  return (
    <div className="space-y-6">
      <FieldGrid>
        <DropdownWithOther
          label="Fresher / Experienced"
          options={EXPERIENCE_TYPES}
          select={bind("experienceType", {
            clears: [
              "experienceTypeOther",
              "currentlyWorking",
              "currentCompany",
              "currentDesignation",
              "currentSalary",
              "currentFrom",
              "currentTo",
            ],
          })}
          other={bind("experienceTypeOther")}
          otherLabel="Please specify"
          otherPlaceholder="Describe your experience level"
        />
      </FieldGrid>

      {data.experienceType === "Fresher" && (
        <div className="jaf-fade-in flex items-start gap-3 rounded-xl border border-[#cfe1f2] bg-[#f4f8fc] p-4 text-sm text-[#134a78]">
          <FiInfo className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            No work experience details are needed for freshers. Click <strong>Next</strong> to
            continue.
          </p>
        </div>
      )}

      {isExperienced && (
        <div className="jaf-fade-in space-y-6">
          <ChoiceGroup
            {...bind("currentlyWorking", { clears: ["currentTo"] })}
            label="Are you currently working?"
            required
            options={YES_NO_OPTIONS}
          />

          {answered && (
            <>
              <SubSection title={working ? "Current Employment" : "Last Employment"} icon={FiBriefcase}>
                <FieldGrid>
                  <TextField
                    {...bind("currentCompany")}
                    label={working ? "Current Company Name" : "Last Company Name"}
                    required
                    placeholder="Enter company name"
                    maxLength={100}
                  />
                  <TextField
                    {...bind("currentDesignation")}
                    label={working ? "Current Designation" : "Last Designation"}
                    required
                    placeholder="Enter designation"
                    maxLength={100}
                  />
                  <TextField
                    {...bind("currentSalary")}
                    label={working ? "Current Salary (Monthly)" : "Last Drawn Salary (Monthly)"}
                    prefix="₹"
                    inputMode="numeric"
                    placeholder="Enter monthly amount"
                    maxLength={9}
                    transform={digitsOnly}
                    hint={formatRupees(data.currentSalary)}
                  />
                  <div className="grid grid-cols-1 gap-5 xs:grid-cols-2">
                    <DateField
                      {...bind("currentFrom")}
                      label="Duration - From"
                      required
                      monthYear
                      maxDate={now}
                    />
                    {working ? (
                      <TextField
                        id="jaf-currentTo-present"
                        label="Duration - To"
                        required
                        value="Present"
                        onChange={() => {}}
                        disabled
                      />
                    ) : (
                      <DateField
                        {...bind("currentTo")}
                        label="Duration - To"
                        required
                        monthYear
                        minDate={data.currentFrom || undefined}
                        maxDate={now}
                      />
                    )}
                  </div>
                </FieldGrid>
              </SubSection>

              {data.previousExperiences.map((rec, index) => (
                <SubSection
                  key={rec.id}
                  title={`Previous Experience ${index + 1}`}
                  icon={FiBriefcase}
                  action={
                    <button
                      type="button"
                      onClick={() => removeRecord(rec.id)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                      aria-label={`Remove previous experience ${index + 1}`}
                    >
                      <FiTrash2 className="h-4 w-4" aria-hidden="true" />
                      Remove
                    </button>
                  }
                >
                  <FieldGrid>
                    <TextField
                      {...bindRecord(rec.id, "company")}
                      label="Company Name"
                      required
                      placeholder="Enter company name"
                      maxLength={100}
                    />
                    <TextField
                      {...bindRecord(rec.id, "designation")}
                      label="Designation"
                      required
                      placeholder="Enter designation"
                      maxLength={100}
                    />
                    <TextField
                      {...bindRecord(rec.id, "salary")}
                      label="Salary (Monthly)"
                      prefix="₹"
                      inputMode="numeric"
                      placeholder="Enter amount"
                      maxLength={9}
                      transform={digitsOnly}
                      hint={formatRupees(rec.salary)}
                    />
                    <DateField
                      {...bindRecord(rec.id, "from")}
                      label="Duration - From"
                      required
                      monthYear
                      maxDate={now}
                    />
                    <DateField
                      {...bindRecord(rec.id, "to")}
                      label="Duration - To"
                      required
                      monthYear
                      minDate={rec.from || undefined}
                      maxDate={now}
                    />
                  </FieldGrid>
                </SubSection>
              ))}

              <button
                type="button"
                onClick={addRecord}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#1a5d96]/40 bg-white px-4 py-3.5 text-sm font-semibold text-[#1a5d96] transition-all duration-150 hover:border-[#1a5d96] hover:bg-[#f4f8fc] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5d96]/40 sm:w-auto"
              >
                <FiPlus className="h-4 w-4" aria-hidden="true" />
                Add Another Experience
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

/* ----------------------------- Step 3: Education --------------------------- */

export const EducationStep = ({ data, bind }) => {
  const qualification = data.qualification;
  const courseOptions = COURSES_BY_QUALIFICATION[qualification] || [];
  const isOtherQualification = qualification === OTHER;

  return (
    <FieldGrid>
      <DropdownWithOther
        label="Highest Qualification"
        options={QUALIFICATIONS}
        select={bind("qualification", {
          clears: ["qualificationOther", "course", "courseOther"],
        })}
        other={bind("qualificationOther")}
        otherLabel="Please specify your qualification"
        otherPlaceholder="Enter your qualification"
      />

      {isOtherQualification ? (
        <TextField
          {...bind("courseOther")}
          label="Course / Specialisation"
          placeholder="Enter your course / specialisation"
          maxLength={80}
        />
      ) : (
        <DropdownWithOther
          label="Course / Specialisation"
          options={courseOptions}
          select={bind("course", { clears: ["courseOther"] })}
          other={bind("courseOther")}
          otherLabel="Please specify your course / specialisation"
          otherPlaceholder="Enter your course / specialisation"
          disabled={!qualification}
          placeholder={qualification ? "Select course" : "Select qualification first"}
        />
      )}

      <DropdownWithOther
        label="Completion Status"
        options={COMPLETION_STATUS}
        select={bind("completionStatus", {
          clears: ["completionStatusOther", "completionYear", "completionYearOther"],
        })}
        other={bind("completionStatusOther")}
        otherLabel="Please specify completion status"
        otherPlaceholder="e.g. Distance Learning"
      />

      {data.completionStatus && data.completionStatus !== OTHER && (
        <DropdownWithOther
          label={
            data.completionStatus === "Pursuing" ? "Expected Completion Year" : "Completion Year"
          }
          required
          options={getYearOptions(data.completionStatus)}
          select={bind("completionYear", { clears: ["completionYearOther"] })}
          other={bind("completionYearOther")}
          otherLabel="Please specify the year"
          otherPlaceholder="e.g. 2018"
          placeholder="Select year"
          className="jaf-fade-in"
        />
      )}
    </FieldGrid>
  );
};

/* ----------------------------- Step 4: Location ---------------------------- */

export const LocationStep = ({ data, bind }) => {
  const cities = getCities(data.state);
  const localities = getLocalities(data.state, data.city);

  return (
    <div className="space-y-5">
      <FieldGrid>
        <DropdownWithOther
          label="State"
          options={[...STATES, OTHER]}
          select={bind("state", {
            clears: ["stateOther", "city", "cityOther", "locality", "localityOther"],
          })}
          other={bind("stateOther")}
          otherLabel="Please specify your state"
          otherPlaceholder="Enter state / UT"
          placeholder="Select state / UT"
        />
        {data.state === OTHER ? (
          <TextField
            {...bind("cityOther")}
            label="City"
            required
            placeholder="Enter your city"
            maxLength={80}
          />
        ) : (
          <DropdownWithOther
            label="City"
            options={[...cities, OTHER]}
            select={bind("city", { clears: ["cityOther", "locality", "localityOther"] })}
            other={bind("cityOther")}
            otherLabel="Please specify your city"
            otherPlaceholder="Enter your city"
            disabled={!data.state}
            placeholder={data.state ? "Select city" : "Select state first"}
          />
        )}
        {data.state === OTHER ? (
          <TextField
            {...bind("localityOther")}
            label="Locality"
            placeholder="Enter your locality"
            maxLength={80}
          />
        ) : (
          <DropdownWithOther
            label="Locality"
            options={[...localities, OTHER]}
            select={bind("locality", { clears: ["localityOther"] })}
            other={bind("localityOther")}
            otherLabel="Please specify your locality"
            otherPlaceholder="Enter your locality"
            disabled={!data.city}
            placeholder={data.city ? "Select locality" : "Select city first"}
            hint={
              data.city && localities.length === 0
                ? "No locality list is available for this city. Choose Other to enter it manually."
                : undefined
            }
          />
        )}
      </FieldGrid>
      <p className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
        <FiInfo className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          City and locality lists are a limited sample for this preview and will be replaced with
          complete data during CRM integration.
        </span>
      </p>
    </div>
  );
};

/* --------------------------- Step 5: Preferences --------------------------- */

export const PreferencesStep = ({ data, bind }) => (
  <FieldGrid>
    <TextField
      {...bind("jobInterest")}
      label="Job Interested In?"
      placeholder="e.g. Customer Support, HR, Sales"
      maxLength={100}
    />
    <TextField
      {...bind("expectedSalary")}
      label="Expected Salary"
      prefix="₹"
      inputMode="numeric"
      placeholder="Enter expected amount"
      maxLength={9}
      transform={digitsOnly}
      hint={formatRupees(data.expectedSalary)}
    />

    <DropdownWithOther
      label="Notice Period"
      options={NOTICE_PERIODS}
      select={bind("noticePeriod", { clears: ["noticePeriodOther"] })}
      other={bind("noticePeriodOther")}
      otherLabel="Please specify your notice period"
      otherPlaceholder="e.g. 20 Days"
    />
    <DropdownWithOther
      label="Preferred Shift"
      options={SHIFTS}
      select={bind("shift", { clears: ["shiftOther"] })}
      other={bind("shiftOther")}
      otherLabel="Please specify your preferred shift"
      otherPlaceholder="Specify shift"
    />
    <DropdownWithOther
      label="English Fluency Level"
      options={ENGLISH_LEVELS}
      select={bind("englishLevel", { clears: ["englishLevelOther"] })}
      other={bind("englishLevelOther")}
      otherLabel="Please specify your English fluency level"
      otherPlaceholder="Specify level"
    />
  </FieldGrid>
);

/* --------------------------- Step 6: Additional ---------------------------- */

export const AdditionalStep = ({ bind }) => (
  <TextAreaField
    {...bind("about")}
    label="Tell Us More About Yourself"
    placeholder="Share any additional information you would like us to know."
    maxLength={ABOUT_MAX_LENGTH}
    rows={9}
  />
);
