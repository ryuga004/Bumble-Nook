import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CategoryDto } from "@/lib/api-types";
import type { CategoryInput } from "@/lib/validation";
import type { FieldErrors } from "../api-errors";
import { errorProps, FieldError } from "../listings/field-error";

export function readCategoryForm(form: HTMLFormElement): CategoryInput {
  const data = new FormData(form);
  return {
    name: String(data.get("name") ?? ""),
    slug: String(data.get("slug") ?? ""),
    position: Number(data.get("position") || 0),
  };
}

type CategoryFieldsProps = { idPrefix: string; category?: CategoryDto; errors: FieldErrors };

export function CategoryFields({ idPrefix, category, errors }: CategoryFieldsProps) {
  const fields = [
    { name: "name", label: "Name", props: { required: true, maxLength: 60, defaultValue: category?.name } },
    { name: "slug", label: "Slug", props: { maxLength: 80, placeholder: "From name", defaultValue: category?.slug } },
    {
      name: "position",
      label: "Position",
      props: { type: "number", min: 0, max: 1000, step: 1, defaultValue: category?.position ?? 0 },
    },
  ];
  return fields.map(({ name, label, props }) => {
    const id = `${idPrefix}-${name}`;
    return (
      <div key={name} className="grid content-start gap-2">
        <Label htmlFor={id}>{label}</Label>
        <Input id={id} name={name} {...props} {...errorProps(`${id}-error`, errors[name])} />
        <FieldError id={`${id}-error`} messages={errors[name]} />
      </div>
    );
  });
}
