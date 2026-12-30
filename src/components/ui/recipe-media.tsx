"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  DishIllustration,
  type DishKind,
} from "../illustrations/dish-illustration";

export type RecipeMediaVariant = "card" | "hero" | "thumb";
export type RecipeMediaCreditPlacement = "caption" | "badge";

export interface RecipeMediaCredit {
  author: string;
  licence: string;
  sourceUrl?: string;
  /** Shown as is instead of "Foto: <author>, <licence>" (e.g. "Gambar AI"). */
  label?: string;
}

export interface RecipeMediaPhoto {
  src: string;
  alt: string;
  credit?: RecipeMediaCredit;
}

export interface RecipeMediaProps {
  variant: RecipeMediaVariant;
  /** Household's own photo or the curated local photo; omit for the illustration fallback. */
  photo?: RecipeMediaPhoto;
  /** Fallback illustration (a DishKind). */
  illustration: DishKind;
  /** Shows the credit as a caption under the hero ("Foto: <author>, <licence>"), or as a corner badge. */
  creditPlacement?: RecipeMediaCreditPlacement;
  /** Optional trailing action rendered at the end of <figcaption> (e.g. a "Ganti foto" trigger on hero). */
  captionAction?: ReactNode;
  /** Eager image loading for the detail hero. Defaults to false (lazy). */
  priority?: boolean;
  /** Size of the fallback illustration in px, for a thumb drawn larger than usual (a big plate). */
  fallbackSize?: number;
  className?: string;
}

const VARIANT_FRAME_CLASS: Record<RecipeMediaVariant, string> = {
  card: "media-recipe-card",
  hero: "media-recipe-hero",
  thumb: "media-recipe-thumb",
};

const FALLBACK_SIZE: Record<RecipeMediaVariant, number> = {
  card: 104,
  hero: 144,
  thumb: 48,
};

function resolveCreditPlacement(
  variant: RecipeMediaVariant,
  creditPlacement?: RecipeMediaCreditPlacement,
): RecipeMediaCreditPlacement | null {
  if (creditPlacement) return creditPlacement;
  if (variant === "hero") return "caption";
  if (variant === "card") return "badge";
  return null;
}

function safeSourceUrl(url?: string): string | undefined {
  const trimmed = url?.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return undefined;
}

/**
 * Shared recipe media frame for recipe cards, detail heroes, and compact thumbnails.
 * Uses a plain local <img> with graceful fallback to <DishIllustration /> when the
 * photo is omitted, empty, or fails to load, plus optional Indonesian photo credit
 * ("Foto: <author>, <licence>").
 */
export function RecipeMedia({
  variant,
  photo,
  illustration,
  creditPlacement,
  captionAction,
  priority = false,
  fallbackSize,
  className,
}: RecipeMediaProps) {
  const photoSrc = photo?.src?.trim() ?? "";
  const [prevSrc, setPrevSrc] = useState(photoSrc);
  const [hasError, setHasError] = useState(false);

  if (photoSrc !== prevSrc) {
    setPrevSrc(photoSrc);
    setHasError(false);
  }

  const showPhoto = photoSrc.length > 0 && !hasError;
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Catch images that already failed before client hydration attached onError.
  useEffect(() => {
    const img = imgRef.current;
    if (!img || !showPhoto || !photoSrc) return;
    if (!img.complete || img.naturalWidth > 0) return;

    let cancelled = false;
    if (typeof img.decode === "function") {
      img.decode().catch(() => {
        if (!cancelled) {
          setHasError(true);
        }
      });
    } else {
      const frameId = window.requestAnimationFrame(() => {
        if (!cancelled) {
          setHasError(true);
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
  }, [photoSrc, showPhoto]);

  const photoAlt = photo?.alt ?? "";
  const fallbackTitle = photoAlt.trim() || undefined;

  const credit = showPhoto ? photo?.credit : undefined;
  const author = credit?.author?.trim() ?? "";
  const licence = credit?.licence?.trim() ?? "";
  const label = credit?.label?.trim() ?? "";
  const creditText = label
    ? label
    : author && licence
      ? `Foto: ${author}, ${licence}`
      : author
        ? `Foto: ${author}`
        : "";
  const resolvedPlacement = creditText
    ? resolveCreditPlacement(variant, creditPlacement)
    : null;
  const sourceHref = creditText ? safeSourceUrl(credit?.sourceUrl) : undefined;

  const showCreditCaption = resolvedPlacement === "caption";
  const showBadge = resolvedPlacement === "badge";
  const hasCaptionAction =
    captionAction !== undefined &&
    captionAction !== null &&
    typeof captionAction !== "boolean" &&
    (typeof captionAction !== "string" || captionAction.trim().length > 0);
  const showCaption = showCreditCaption || hasCaptionAction;

  const frameClass = [
    VARIANT_FRAME_CLASS[variant],
    !showCaption ? (className ?? "") : "",
  ]
    .filter(Boolean)
    .join(" ");

  const frame = (
    <div
      className={frameClass}
      data-variant={variant}
      data-media-state={showPhoto ? "photo" : "fallback"}
      data-has-badge={showBadge ? "true" : undefined}
    >
      {showPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element -- local/offline recipe photos avoid next/image optimizer
        <img
          ref={imgRef}
          src={photoSrc}
          alt={photoAlt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setHasError(true)}
        />
      ) : (
        <DishIllustration
          kind={illustration}
          size={fallbackSize ?? FALLBACK_SIZE[variant]}
          title={fallbackTitle}
        />
      )}

      {showBadge ? (
        sourceHref ? (
          <a
            href={sourceHref}
            target="_blank"
            rel="noopener noreferrer"
            className="media-credit-badge media-credit-badge-corner media-credit-badge-link"
          >
            {creditText}
          </a>
        ) : (
          <span className="media-credit-badge media-credit-badge-corner">
            {creditText}
          </span>
        )
      ) : null}
    </div>
  );

  if (showCaption) {
    const figureClass = ["media-recipe-figure", className ?? ""]
      .filter(Boolean)
      .join(" ");

    return (
      <figure className={figureClass}>
        {frame}
        <figcaption className="media-recipe-caption">
          {showCreditCaption ? (
            <span className="media-recipe-caption-text">
              {sourceHref ? (
                <a
                  href={sourceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="media-credit-caption-link"
                >
                  {creditText}
                </a>
              ) : (
                creditText
              )}
            </span>
          ) : null}
          {hasCaptionAction ? (
            <span className="media-recipe-caption-action">{captionAction}</span>
          ) : null}
        </figcaption>
      </figure>
    );
  }

  return frame;
}
