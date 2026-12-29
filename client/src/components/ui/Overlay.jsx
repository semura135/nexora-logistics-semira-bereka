import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import Button from "./Button";

function useOverlayBehavior(open, onClose, busy) {
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, busy]);
}

export function Modal({
  open,
  onClose,
  title,
  description,
  size = "md",
  busy = false,
  children,
}) {
  const titleId = useId();
  useOverlayBehavior(open, onClose, busy);

  if (!open) return null;

  const widths = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-[1px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`overlay-enter my-6 w-full ${widths[size] || widths.md} rounded-xl border border-slate-200 bg-white shadow-xl`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold text-slate-900">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-sm text-slate-500">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close dialog"
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function SlideOver({
  open,
  onClose,
  title,
  subtitle,
  busy = false,
  footer,
  children,
}) {
  const titleId = useId();
  useOverlayBehavior(open, onClose, busy);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="drawer-enter flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            {subtitle && (
              <p className="text-xs font-medium text-slate-500">{subtitle}</p>
            )}
            <h2
              id={titleId}
              className="mt-0.5 truncate text-lg font-semibold text-slate-900"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close panel"
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

function ConfirmDialogBody({
  onClose,
  onConfirm,
  message,
  confirmLabel,
  cancelLabel,
  variant,
  loading,
  noteLabel,
  notePlaceholder,
  noteRequired,
}) {
  const [note, setNote] = useState("");
  const noteId = useId();

  return (
    <>
      <p className="text-sm leading-6 text-slate-600">{message}</p>

      {noteLabel && (
        <div className="mt-4">
          <label
            htmlFor={noteId}
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {noteLabel}
          </label>
          <textarea
            id={noteId}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            maxLength={500}
            required={noteRequired}
            placeholder={notePlaceholder}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      )}

      <div className="mt-6 flex items-center justify-end gap-2.5">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          variant={variant}
          loading={loading}
          disabled={noteRequired && !note.trim()}
          onClick={() => onConfirm(note.trim())}
        >
          {confirmLabel}
        </Button>
      </div>
    </>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
  noteLabel,
  notePlaceholder,
  noteRequired = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      busy={loading}
    >
      {open && (
        <ConfirmDialogBody
          onClose={onClose}
          onConfirm={onConfirm}
          message={message}
          confirmLabel={confirmLabel}
          cancelLabel={cancelLabel}
          variant={variant}
          loading={loading}
          noteLabel={noteLabel}
          notePlaceholder={notePlaceholder}
          noteRequired={noteRequired}
        />
      )}
    </Modal>
  );
}
