import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FieldErrors } from "../api-errors";
import { FieldError } from "./field-error";
import { FormSection } from "./form-section";
import { move, type LinkField, type ListingFormState, type UpdateForm } from "./form-state";
import { ReorderButton } from "./reorder-button";

const MAX_LINKS = 20;

type SectionProps = { state: ListingFormState; update: UpdateForm; errors: FieldErrors };

export function LinksSection({ state, update, errors }: SectionProps) {
  function change(key: string, changes: Partial<LinkField>) {
    update((current) => ({
      links: current.links.map((link) => (link.key === key ? { ...link, ...changes } : link)),
    }));
  }

  function add() {
    update((current) => ({
      links: [...current.links, { key: crypto.randomUUID(), label: current.links.length ? "" : "Amazon", url: "" }],
    }));
  }

  return (
    <FormSection title="Buy links" description="At least one link is needed to publish. Links must start with https://.">
      {state.links.length > 0 && (
        <ul className="grid gap-4">
          {state.links.map((link, index) => (
            <li key={link.key} className="grid gap-2 sm:grid-cols-[10rem_1fr_auto] sm:items-end">
              <div className="grid gap-2">
                <Label htmlFor={`label-${link.key}`}>Label</Label>
                <Input
                  id={`label-${link.key}`}
                  required
                  maxLength={60}
                  value={link.label}
                  onChange={(event) => change(link.key, { label: event.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`url-${link.key}`}>URL</Label>
                <Input
                  id={`url-${link.key}`}
                  type="url"
                  required
                  maxLength={2000}
                  placeholder="https://"
                  value={link.url}
                  onChange={(event) => change(link.key, { url: event.target.value })}
                />
              </div>
              <div className="flex gap-1">
                <ReorderButton
                  aria-label={`Move link ${index + 1} up`}
                  disabled={index === 0}
                  onClick={() => update((current) => ({ links: move(current.links, index, -1) }))}
                >
                  <ArrowUpIcon aria-hidden />
                </ReorderButton>
                <ReorderButton
                  aria-label={`Move link ${index + 1} down`}
                  disabled={index === state.links.length - 1}
                  onClick={() => update((current) => ({ links: move(current.links, index, 1) }))}
                >
                  <ArrowDownIcon aria-hidden />
                </ReorderButton>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-sm"
                  aria-label={`Remove link ${index + 1}`}
                  onClick={() => update((current) => ({ links: current.links.filter((l) => l.key !== link.key) }))}
                >
                  <Trash2Icon aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <FieldError id="links-error" messages={errors.links} />
      <Button type="button" variant="outline" className="w-fit" disabled={state.links.length >= MAX_LINKS} onClick={add}>
        <PlusIcon aria-hidden />
        Add link
      </Button>
    </FormSection>
  );
}
