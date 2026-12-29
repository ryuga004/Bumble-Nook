export function errorMessage(error: unknown) {
  if (typeof error === "object" && error && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return "Something went wrong";
}

export type FieldErrors = Record<string, string[] | undefined>;

export function fieldErrors(error: unknown): FieldErrors {
  const details = (error as { details?: { fieldErrors?: FieldErrors } } | undefined)?.details;
  return details?.fieldErrors ?? {};
}

export function errorStatus(error: unknown) {
  return (error as { status?: number | string } | undefined)?.status;
}
