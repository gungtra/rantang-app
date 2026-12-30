"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import {
  DishIllustration,
  type DishKind,
} from "../illustrations/dish-illustration";
import { MiniRantang } from "../illustrations/rantang-loader";
import { Button, buttonClasses } from "./button";
import { IconWarning } from "./icons";

export interface PhotoPickerProps {
  /** Visible group label, e.g. "Foto masakan". */
  label: string;
  /** Object URL or local `/foto/...` path; null/undefined shows the illustration fallback. */
  previewSrc?: string | null;
  /** Fallback dish illustration shown when there is no preview or the image fails to load. */
  illustration: DishKind;
  /** Shows MiniRantang inside the trigger button with no width shift and disables interaction. */
  busy?: boolean;
  /** Optional busy copy shown alongside the loader, e.g. "Memperkecil foto…". */
  busyLabel?: string;
  /** Error message shown below with role="alert" and danger tones. */
  error?: string | null;
  /** Helper note below the actions, e.g. "Foto diperkecil otomatis di browser supaya ringan dan disimpan lokal." */
  hint?: string;
  /** Called with the chosen image File whenever the user picks a photo. */
  onPick: (file: File) => void;
  /** When given and a preview is present, renders a ghost button to remove the photo. */
  onRemove?: () => void;
  /** Trigger button label when no preview is set. Defaults to "Pilih foto masakan". */
  pickLabel?: string;
  /** Trigger button label when a preview is set. Defaults to "Ganti foto". */
  replaceLabel?: string;
  /** Ghost remove button label. Defaults to "Hapus foto". */
  removeLabel?: string;
  /** Disables picking and removing while keeping WCAG AA readability. */
  disabled?: boolean;
}

function CameraGlyph() {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      <path d="M4 8.5C4 7.4 4.9 6.5 6 6.5H8.2L9.5 4.8C9.9 4.3 10.5 4 11.1 4H12.9C13.5 4 14.1 4.3 14.5 4.8L15.8 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z" />
      <circle cx="12" cy="13" r="3.4" />
    </svg>
  );
}

/**
 * Presentational recipe photo picker with a `media-recipe-card` preview frame,
 * `<DishIllustration />` fallback, keyboard-operable native file input,
 * width-stable `MiniRantang` busy state, and accessible error/hint feedback.
 */
export function PhotoPicker({
  label,
  previewSrc,
  illustration,
  busy = false,
  busyLabel,
  error,
  hint,
  onPick,
  onRemove,
  pickLabel = "Pilih foto masakan",
  replaceLabel = "Ganti foto",
  removeLabel = "Hapus foto",
  disabled = false,
}: PhotoPickerProps) {
  const groupId = useId();
  const labelId = `${groupId}-label`;
  const inputId = `${groupId}-input`;

  const trimmedPreviewSrc = previewSrc?.trim() ?? "";
  const trimmedError = error?.trim() ?? "";
  const trimmedHint = hint?.trim() ?? "";
  const trimmedBusyLabel = busyLabel?.trim() ?? "";

  const hasPreview = trimmedPreviewSrc.length > 0;
  const isDisabled = Boolean(disabled || busy);
  const isVisuallyDisabled = Boolean(disabled && !busy);

  const errorId = trimmedError ? `${groupId}-error` : undefined;
  const hintId = trimmedHint ? `${groupId}-hint` : undefined;
  const describedBy =
    [errorId, hintId].filter(Boolean).join(" ") || undefined;

  const [prevSrc, setPrevSrc] = useState(trimmedPreviewSrc);
  const [imageError, setImageError] = useState(false);

  if (trimmedPreviewSrc !== prevSrc) {
    setPrevSrc(trimmedPreviewSrc);
    setImageError(false);
  }

  const showImage = hasPreview && !imageError;
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Catch preview images that already failed before hydration attached onError.
  useEffect(() => {
    const img = imgRef.current;
    if (!img || !showImage || !trimmedPreviewSrc) return;
    if (!img.complete || img.naturalWidth > 0) return;

    let cancelled = false;
    if (typeof img.decode === "function") {
      img.decode().catch(() => {
        if (!cancelled) {
          setImageError(true);
        }
      });
    } else {
      const frameId = window.requestAnimationFrame(() => {
        if (!cancelled) {
          setImageError(true);
        }
      });
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(frameId);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [trimmedPreviewSrc, showImage]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset value so picking the same file again still triggers onChange.
    event.target.value = "";
    if (!file || isDisabled) return;
    onPick(file);
  }

  const actionLabel = hasPreview ? replaceLabel : pickLabel;
  const hasVisibleBusyLabel = trimmedBusyLabel.length > 0;

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="flex flex-col gap-2.5"
    >
      <span id={labelId} className="text-sm font-semibold text-ink">
        {label}
      </span>

      <div
        className={[
          "media-recipe-card",
          trimmedError ? "border-2 border-danger" : "border border-line",
        ].join(" ")}
        data-media-state={showImage ? "photo" : "fallback"}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- local/object-URL photo previews avoid next/image optimizer
          <img
            ref={imgRef}
            src={trimmedPreviewSrc}
            alt={`Pratinjau ${label.toLowerCase()}`}
            decoding="async"
            onError={() => setImageError(true)}
          />
        ) : (
          <DishIllustration kind={illustration} size={104} />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={[
            "relative inline-flex",
            busy
              ? "cursor-wait"
              : isVisuallyDisabled
                ? "cursor-not-allowed"
                : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <input
            id={inputId}
            type="file"
            accept="image/*"
            disabled={isDisabled}
            aria-invalid={trimmedError ? true : undefined}
            aria-describedby={describedBy}
            aria-busy={busy || undefined}
            onChange={handleFileChange}
            className="rantang-photo-input sr-only"
          />
          <label
            htmlFor={inputId}
            data-busy={busy ? "true" : undefined}
            data-disabled={isVisuallyDisabled ? "true" : undefined}
            className={buttonClasses({
              variant: "secondary",
              size: "md",
              loading: busy,
              disabled: isVisuallyDisabled,
              className: [
                "rantang-photo-label",
                isDisabled ? "pointer-events-none" : "cursor-pointer",
              ].join(" "),
            })}
          >
            <span className="rantang-photo-label-stack">
              <span
                aria-hidden={busy && hasVisibleBusyLabel ? true : undefined}
                className={[
                  "rantang-photo-label-layer inline-flex items-center justify-center gap-2",
                  busy
                    ? hasVisibleBusyLabel
                      ? "invisible pointer-events-none select-none"
                      : "opacity-0 pointer-events-none select-none"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <CameraGlyph />
                <span>{actionLabel}</span>
              </span>
              <span
                aria-hidden={!busy || !hasVisibleBusyLabel ? true : undefined}
                className={[
                  "rantang-photo-label-layer inline-flex items-center justify-center gap-2",
                  !busy ? "invisible pointer-events-none select-none" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {busy ? (
                  <MiniRantang size={20} />
                ) : (
                  <span
                    className="inline-block h-5 w-5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                {hasVisibleBusyLabel ? <span>{trimmedBusyLabel}</span> : null}
              </span>
            </span>
          </label>
        </span>

        {hasPreview && onRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="md"
            disabled={isDisabled}
            onClick={onRemove}
          >
            {removeLabel}
          </Button>
        ) : null}

        <span role="status" aria-live="polite" className="sr-only">
          {busy ? trimmedBusyLabel || "Memproses foto…" : ""}
        </span>
      </div>

      {trimmedError ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-2 rounded-sm border border-danger-border bg-danger-soft px-3 py-2 text-sm font-medium text-danger-ink"
        >
          <IconWarning size={16} className="mt-0.5 shrink-0" />
          <span>{trimmedError}</span>
        </p>
      ) : null}

      {trimmedHint ? (
        <p id={hintId} className="text-xs leading-[1.45] text-ink-muted">
          {trimmedHint}
        </p>
      ) : null}
    </div>
  );
}
