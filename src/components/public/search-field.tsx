"use client";

import { Search, X } from "lucide-react";
import { useId, useRef } from "react";

export function SearchField({
  value,
  onChange,
  label,
  placeholder,
  clearLabel,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  clearLabel: string;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  return (
    <div role="search" className={`relative ${className}`}>
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-on-surface-variant"
        aria-hidden="true"
      />
      <input
        ref={input}
        id={id}
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
        maxLength={100}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value) {
            event.preventDefault();
            onChange("");
          }
        }}
        className="min-h-12 w-full rounded-full border-2 border-outline-variant bg-surface-bright py-2 pr-12 pl-12 text-body-md text-navy shadow-card transition-[border-color,box-shadow] duration-150 placeholder:text-outline hover:border-outline focus:border-navy focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            input.current?.focus();
          }}
          aria-label={clearLabel}
          className="absolute top-1/2 right-1 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-navy hover:bg-surface-container"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
