import type { ReactNode } from "react";

import { Switch } from "@/components/ui/switch";
import type { FormSettings, FormType } from "@/types/form";

type Props = {
  settings: FormSettings;
  formType: FormType;
  canDelete: boolean;
  onSettingsChange: (patch: Partial<FormSettings>) => void;
  onTypeChange: (type: FormType) => void;
  onDelete: () => void;
};

const FORM_TYPES: { value: FormType; label: string }[] = [
  { value: "feedback", label: "Feedback" },
  { value: "job_application", label: "Job application" },
  { value: "poll", label: "Poll" },
  { value: "survey", label: "Survey" },
];

const note =
  "mt-2 border-l-2 border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500";

// Brand colours for the shadcn switch (its default "primary" is near-black)
const switchClass = "data-checked:bg-[#050d63]";

// Today as "YYYY-MM-DD" in the creator's timezone (toISOString() would use
// UTC, which is a different day for part of the night in Lagos).
export function todayLocal() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** One setting: a label + switch on one row, a plain-language note below. */
function SettingRow({
  id,
  label,
  checked,
  disabled,
  onChange,
  children,
}: {
  id: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
  children: ReactNode; // the explanation
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className={`text-sm ${disabled ? "text-slate-400" : "text-slate-800"}`}
        >
          {label}
        </label>
        <Switch
          id={id}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onChange}
          aria-describedby={`${id}-note`}
          className={switchClass}
        />
      </div>
      <p id={`${id}-note`} className={note}>
        {children}
      </p>
    </div>
  );
}

export function SettingsPanel({
  settings,
  formType,
  canDelete,
  onSettingsChange,
  onTypeChange,
  onDelete,
}: Props) {
  return (
    <div className="space-y-5">
      <SettingRow
        id="setting-anonymous"
        label="Anonymous responses"
        checked={settings.anonymous}
        // Anonymous forms cannot limit one response per person
        onChange={(value) =>
          onSettingsChange({
            anonymous: value,
            one_response: value ? false : settings.one_response,
          })
        }
      >
        {settings.anonymous ? (
          <>
            <b className="font-semibold text-slate-700">On:</b> anyone with the
            link can answer without signing in. Answers are not linked to an
            account — even people who are signed in answer anonymously — so
            you will see what was said, but not who said it.
          </>
        ) : (
          <>
            <b className="font-semibold text-slate-700">Off:</b> people sign in
            before answering, so each response is linked to the person who sent
            it. Turn this on if people should feel safe being honest.
          </>
        )}
      </SettingRow>

      <SettingRow
        id="setting-one-response"
        label="One response per person"
        checked={settings.one_response}
        disabled={settings.anonymous}
        onChange={(value) => onSettingsChange({ one_response: value })}
      >
        {settings.anonymous
          ? "Not available while answers are anonymous: we would need to know who answered to stop a second response."
          : settings.one_response
            ? "Each person can submit once. A second try is refused with a message saying they have already answered."
            : "People can submit more than once — useful for logs or repeated check-ins."}
      </SettingRow>

      {/* Deadline */}
      <div>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="setting-deadline" className="text-sm text-slate-800">
            Deadline
          </label>
          <div className="flex items-center gap-2">
            <input
              id="setting-deadline"
              type="date"
              min={todayLocal()}
              value={settings.deadline ?? ""}
              onChange={(e) =>
                onSettingsChange({ deadline: e.target.value || null })
              }
              aria-describedby="setting-deadline-note"
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-sm font-semibold text-slate-800 outline-none focus:border-[#050d63]"
            />
            {settings.deadline && (
              <button
                type="button"
                onClick={() => onSettingsChange({ deadline: null })}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Clear
              </button>
            )}
          </div>
        </div>
        <p id="setting-deadline-note" className={note}>
          {settings.deadline
            ? "Responses are accepted until the end of that day (11:59 pm your time). After that, the link shows a “closed” message. Results and exports stay available."
            : "No deadline: the form stays open until you close it."}
        </p>
      </div>

      {/* Form type */}
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="form-type" className="text-sm text-slate-800">
          Form type
        </label>
        <select
          id="form-type"
          value={formType}
          onChange={(e) => onTypeChange(e.target.value as FormType)}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-sm font-semibold text-slate-800 outline-none focus:border-[#050d63]"
        >
          {FORM_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {canDelete && (
        <div className="border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onDelete}
            className="text-sm font-semibold text-red-600 hover:underline"
          >
            Delete this form
          </button>
        </div>
      )}
    </div>
  );
}
