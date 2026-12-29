export function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {[...new Set(messages)].join(". ")}
    </p>
  );
}

export function errorProps(id: string, messages?: string[]) {
  return messages?.length ? { "aria-invalid": true, "aria-describedby": id } : {};
}
