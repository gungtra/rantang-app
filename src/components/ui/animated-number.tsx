"use client";

import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";

export interface AnimatedNumberProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Target numeric value to display. */
  value: number;
  /** Optional custom formatter (e.g. Rupiah). Defaults to Indonesian locale grouping. */
  format?: (n: number) => string;
  /** Roll duration in milliseconds. Defaults to 360ms (--duration-slow). */
  duration?: number;
}

const DEFAULT_DURATION_MS = 360;

function defaultFormat(n: number): string {
  return new Intl.NumberFormat("id-ID").format(Math.round(n));
}

/**
 * Tabular rolling number for budget totals and live estimates.
 * Smoothly eases toward the target value and snaps instantly under
 * prefers-reduced-motion: reduce.
 */
export function AnimatedNumber({
  value,
  format = defaultFormat,
  duration = DEFAULT_DURATION_MS,
  className,
  ...rest
}: AnimatedNumberProps) {
  const reducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(value);
  const currentRef = useRef<number>(value);

  useEffect(() => {
    if (reducedMotion || duration <= 0 || !Number.isFinite(value)) {
      currentRef.current = value;
      return;
    }

    const from = currentRef.current;
    const target = value;

    if (!Number.isFinite(from) || from === target) {
      currentRef.current = target;
      const syncId = window.requestAnimationFrame(() => {
        setDisplayValue(target);
      });
      return () => window.cancelAnimationFrame(syncId);
    }

    const useIntegerSteps = Number.isInteger(from) && Number.isInteger(target);
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out matching the warm decelerating kitchen-motion curve.
      const eased = 1 - Math.pow(1 - progress, 3);
      const interpolated = from + (target - from) * eased;
      const next = progress >= 1 ? target : useIntegerSteps ? Math.round(interpolated) : interpolated;

      currentRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [value, duration, reducedMotion]);

  const shownValue =
    reducedMotion || duration <= 0 || !Number.isFinite(value) ? value : displayValue;

  return (
    <span
      className={["tabular-rupiah", className ?? ""].filter(Boolean).join(" ")}
      {...rest}
    >
      {format(shownValue)}
    </span>
  );
}
