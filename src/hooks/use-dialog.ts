import { useCallback, useRef, useState } from "react";

export function useDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback((from?: HTMLElement) => {
    trigger.current = from ?? (document.activeElement as HTMLElement | null);
    ref.current?.showModal();
    setIsOpen(true);
  }, []);

  const close = useCallback(() => ref.current?.close(), []);

  const onClose = useCallback(() => {
    setIsOpen(false);
    trigger.current?.focus();
  }, []);

  return { ref, isOpen, open, close, onClose };
}
