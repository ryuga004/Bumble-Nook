import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LISTING_TYPES, slugify, type ListingType } from "@/lib/validation";
import type { FieldErrors } from "../api-errors";
import { errorProps, FieldError } from "./field-error";
import { FormSection } from "./form-section";
import type { ListingFormState, UpdateForm } from "./form-state";
import { TYPE_LABELS } from "./labels";
import { OptionSelect } from "./option-select";

const typeOptions = LISTING_TYPES.map((value) => ({ value, label: TYPE_LABELS[value] }));

type SectionProps = { state: ListingFormState; update: UpdateForm; errors: FieldErrors };

export function BasicsSection({ state, update, errors }: SectionProps) {
  return (
    <FormSection title="Basics">
      <div className="grid gap-2">
        <Label htmlFor="type">Type</Label>
        <OptionSelect<ListingType>
          id="type"
          value={state.type}
          options={typeOptions}
          onChange={(type) => update(() => ({ type }))}
          className="w-full sm:w-48"
        />
        <FieldError id="type-error" messages={errors.type} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          required
          maxLength={200}
          value={state.title}
          onChange={(event) => {
            const title = event.target.value;
            update((current) => ({ title, slug: current.slugEdited ? current.slug : slugify(title) }));
          }}
          {...errorProps("title-error", errors.title)}
        />
        <FieldError id="title-error" messages={errors.title} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          maxLength={80}
          value={state.slug}
          onChange={(event) => {
            const slug = event.target.value;
            update(() => ({ slug, slugEdited: slug !== "" }));
          }}
          {...errorProps("slug-error", errors.slug)}
        />
        <p className="text-xs text-muted-foreground">Used in the page address. Lowercase letters, numbers and hyphens.</p>
        <FieldError id="slug-error" messages={errors.slug} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={6}
          maxLength={10000}
          value={state.description}
          onChange={(event) => update(() => ({ description: event.target.value }))}
          {...errorProps("description-error", errors.description)}
        />
        <FieldError id="description-error" messages={errors.description} />
      </div>
    </FormSection>
  );
}
