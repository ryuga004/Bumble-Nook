import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatAgeRange, type AgeUnit } from "@/lib/age";
import type { FieldErrors } from "../api-errors";
import { errorProps, FieldError } from "./field-error";
import { FormSection } from "./form-section";
import { ageToMonths, type AgeField, type ListingFormState, type UpdateForm } from "./form-state";
import { OptionSelect } from "./option-select";

const unitOptions = [
  { value: "months" as const, label: "Months" },
  { value: "years" as const, label: "Years" },
];

type AgeInputProps = {
  id: string;
  label: string;
  field: AgeField;
  errors?: string[];
  onChange: (field: AgeField) => void;
};

function AgeInput({ id, label, field, errors, onChange }: AgeInputProps) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={field.unit === "years" ? 18 : 216}
          step="any"
          value={field.value}
          onChange={(event) => onChange({ ...field, value: event.target.value })}
          {...errorProps(`${id}-error`, errors)}
        />
        <OptionSelect<AgeUnit>
          label={`${label} unit`}
          value={field.unit}
          options={unitOptions}
          onChange={(unit) => onChange({ ...field, unit })}
          className="w-28"
        />
      </div>
      <FieldError id={`${id}-error`} messages={errors} />
    </div>
  );
}

type SectionProps = { state: ListingFormState; update: UpdateForm; errors: FieldErrors };

export function AgeSection({ state, update, errors }: SectionProps) {
  const preview = formatAgeRange(ageToMonths(state.ageMin), ageToMonths(state.ageMax));
  return (
    <FormSection title="Age" description="Leave empty if there is no age guidance.">
      <div className="grid gap-4 sm:grid-cols-2">
        <AgeInput
          id="age-min"
          label="Minimum age"
          field={state.ageMin}
          errors={errors.ageMinMonths}
          onChange={(ageMin) => update(() => ({ ageMin }))}
        />
        <AgeInput
          id="age-max"
          label="Maximum age"
          field={state.ageMax}
          errors={errors.ageMaxMonths}
          onChange={(ageMax) => update(() => ({ ageMax }))}
        />
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Shown as: {preview ? `Ages ${preview}` : "no age label"}
      </p>
    </FormSection>
  );
}
