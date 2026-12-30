"use client";

import {
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps<T extends string = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Tab definitions; each tab controls the caller's panel with id={`panel-${item.id}`}. */
  items: readonly TabItem<T>[];
  /** Currently active tab id. */
  value: T;
  /** Called when the active tab changes via click or arrow/Home/End navigation. */
  onChange: (id: T) => void;
  /** Accessible Indonesian label for the tablist. */
  label: string;
  /** Ref forwarded to the tablist container element. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Accessible horizontal tablist following WAI-ARIA Tabs pattern with roving tabindex,
 * ArrowLeft / ArrowRight / Home / End navigation, and >= 44px touch targets.
 * Callers render associated panels with role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`}.
 */
export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  label,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ref,
  ...props
}: TabsProps<T>) {
  const reducedMotion = useReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const enabledIndices = items.reduce<number[]>((acc, item, idx) => {
    if (!item.disabled) {
      acc.push(idx);
    }
    return acc;
  }, []);

  const activeEnabledIndex = items.findIndex((item) => item.id === value && !item.disabled);
  const tabStopIndex =
    activeEnabledIndex !== -1 ? activeEnabledIndex : (enabledIndices[0] ?? -1);

  const activateIndex = (targetIndex: number) => {
    const item = items[targetIndex];
    if (!item || item.disabled) return;
    const node = tabRefs.current[targetIndex];
    if (node) {
      node.focus();
      if (typeof node.scrollIntoView === "function") {
        node.scrollIntoView({
          block: "nearest",
          inline: "nearest",
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
    }
    if (item.id !== value) {
      onChange(item.id);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(currentIndex);
    if (currentPos === -1) return;

    switch (event.key) {
      case "ArrowRight": {
        event.preventDefault();
        const nextPos = (currentPos + 1) % enabledIndices.length;
        activateIndex(enabledIndices[nextPos]);
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        const prevPos = (currentPos - 1 + enabledIndices.length) % enabledIndices.length;
        activateIndex(enabledIndices[prevPos]);
        break;
      }
      case "Home": {
        event.preventDefault();
        activateIndex(enabledIndices[0]);
        break;
      }
      case "End": {
        event.preventDefault();
        activateIndex(enabledIndices[enabledIndices.length - 1]);
        break;
      }
      default:
        break;
    }
  };

  const wrapperClasses = [
    "rantang-tabs-scroll flex items-end gap-1.5 overflow-x-auto border-b-2 border-line-strong px-1.5 pt-1.5 pb-1.5",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={ref}
      role="tablist"
      aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : label)}
      aria-labelledby={ariaLabelledBy}
      aria-orientation="horizontal"
      className={wrapperClasses}
      {...props}
    >
      {items.map((item, index) => {
        const isSelected = item.id === value;
        const isDisabled = Boolean(item.disabled);
        const isTabStop = index === tabStopIndex;

        const tabClasses = isDisabled
          ? "bg-surface-sunken text-ink-subtle border-line-strong font-medium cursor-not-allowed"
          : isSelected
            ? "bg-accent-soft text-accent-ink border-accent font-bold shadow-flat"
            : "bg-transparent text-ink-muted border-transparent font-medium hover:bg-surface-muted hover:text-ink hover:border-line-strong active:bg-surface-sunken active:text-ink";

        return (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={isSelected}
            aria-controls={`panel-${item.id}`}
            disabled={isDisabled}
            tabIndex={isTabStop ? 0 : -1}
            onClick={() => {
              if (!isDisabled && item.id !== value) {
                onChange(item.id);
              }
            }}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={[
              "rantang-control relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-sm border px-4 py-2 text-sm leading-snug whitespace-nowrap select-none",
              "transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
              tabClasses,
            ].join(" ")}
          >
            {item.icon ? (
              <span className="inline-flex shrink-0 items-center justify-center" aria-hidden="true">
                {item.icon}
              </span>
            ) : null}
            <span>{item.label}</span>
            {item.badge ? <span className="inline-flex shrink-0">{item.badge}</span> : null}
            {isSelected && !isDisabled ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 bottom-0 h-[3px] rounded-t-xs bg-accent"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
