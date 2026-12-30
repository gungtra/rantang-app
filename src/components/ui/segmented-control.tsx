"use client";

import {
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type Ref,
} from "react";
import { IconCheck } from "@/components/ui/icons";

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Selectable segments. */
  options: readonly SegmentedOption<T>[];
  /** Currently selected option value. */
  value: T;
  /** Called when the user picks a different option via pointer or keyboard. */
  onChange: (value: T) => void;
  /** Accessible Indonesian label for the radio group. */
  label: string;
  /** Disables the entire segmented control. */
  disabled?: boolean;
  /** Stretches segments evenly to fill the container width. */
  fullWidth?: boolean;
  /** Ref forwarded to the radiogroup container element. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Accessible mutually-exclusive segmented radio group with roving tabindex and
 * ArrowLeft / ArrowRight / ArrowUp / ArrowDown / Home / End keyboard navigation.
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  label,
  disabled = false,
  fullWidth = false,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ref,
  ...props
}: SegmentedControlProps<T>) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const enabledIndices = options.reduce<number[]>((acc, opt, idx) => {
    if (!disabled && !opt.disabled) {
      acc.push(idx);
    }
    return acc;
  }, []);

  const selectedEnabledIndex = options.findIndex(
    (opt) => opt.value === value && !disabled && !opt.disabled,
  );
  const tabStopIndex =
    selectedEnabledIndex !== -1 ? selectedEnabledIndex : (enabledIndices[0] ?? -1);

  const selectIndex = (targetIndex: number) => {
    const option = options[targetIndex];
    if (!option || disabled || option.disabled) return;
    buttonRefs.current[targetIndex]?.focus();
    if (option.value !== value) {
      onChange(option.value);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (disabled || enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(currentIndex);
    if (currentPos === -1) return;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown": {
        event.preventDefault();
        const nextPos = (currentPos + 1) % enabledIndices.length;
        selectIndex(enabledIndices[nextPos]);
        break;
      }
      case "ArrowLeft":
      case "ArrowUp": {
        event.preventDefault();
        const prevPos = (currentPos - 1 + enabledIndices.length) % enabledIndices.length;
        selectIndex(enabledIndices[prevPos]);
        break;
      }
      case "Home": {
        event.preventDefault();
        selectIndex(enabledIndices[0]);
        break;
      }
      case "End": {
        event.preventDefault();
        selectIndex(enabledIndices[enabledIndices.length - 1]);
        break;
      }
      default:
        break;
    }
  };

  const containerClasses = [
    "inline-flex flex-wrap items-stretch gap-1 rounded-[1.375rem] border border-line-strong bg-surface-muted p-1",
    fullWidth ? "w-full" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : label)}
      aria-labelledby={ariaLabelledBy}
      aria-disabled={disabled || undefined}
      className={containerClasses}
      {...props}
    >
      {options.map((option, index) => {
        const isSelected = option.value === value;
        const isOptionDisabled = disabled || Boolean(option.disabled);
        const isTabStop = index === tabStopIndex;

        const segmentClasses = isOptionDisabled
          ? isSelected
            ? "bg-surface-muted text-ink-subtle border-ink-subtle font-bold cursor-not-allowed shadow-none"
            : "bg-surface-sunken text-ink-subtle border-transparent font-medium cursor-not-allowed shadow-none"
          : isSelected
            ? "bg-accent text-ink-inverse border-accent font-bold shadow-[0_3px_10px_-3px_rgb(179_63_27/0.42)]"
            : "bg-transparent text-ink-muted border-transparent font-bold hover:bg-surface hover:text-ink active:bg-surface-sunken active:text-ink";

        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={isOptionDisabled}
            tabIndex={isTabStop ? 0 : -1}
            onClick={() => {
              if (!isOptionDisabled && option.value !== value) {
                onChange(option.value);
              }
            }}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={[
              "rantang-control inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-pill border px-4 py-2 text-sm leading-snug select-none",
              "transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
              fullWidth ? "flex-1" : "",
              segmentClasses,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {isSelected ? <IconCheck size={15} className="shrink-0" /> : null}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
