"use client";

import { useState, type AnimationEvent, type HTMLAttributes, type ReactNode } from "react";
import { useReducedMotion } from "./use-reduced-motion";

export interface StepTransitionProps extends HTMLAttributes<HTMLDivElement> {
  /** Unique identifier for the current step; changing it triggers the directional entrance. */
  stepKey: string | number;
  /** Navigation direction: `1` glides forward (from right), `-1` glides back (from left). */
  direction: 1 | -1;
  children: ReactNode;
}

/**
 * Directional slide-and-fade transition wrapper for multi-step onboarding flows.
 * Reuses `animate-step-in-forward` / `animate-step-in-back` from `src/styles/motion.css`
 * and renders instantaneous transitions when reduced motion is preferred.
 */
export function StepTransition({
  stepKey,
  direction,
  children,
  className,
  onAnimationEnd,
  ...rest
}: StepTransitionProps) {
  const reducedMotion = useReducedMotion();
  const [prevStepKey, setPrevStepKey] = useState<string | number>(stepKey);
  const [animating, setAnimating] = useState(false);

  if (stepKey !== prevStepKey) {
    setPrevStepKey(stepKey);
    setAnimating(!reducedMotion);
  }

  const shouldAnimate = animating && !reducedMotion;
  const animClass = shouldAnimate
    ? direction === -1
      ? "animate-step-in-back"
      : "animate-step-in-forward"
    : "";

  const mergedClassName = [animClass, className].filter(Boolean).join(" ") || undefined;

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      setAnimating(false);
    }
    onAnimationEnd?.(event);
  };

  return (
    <div
      key={stepKey}
      {...rest}
      className={mergedClassName}
      data-direction={direction}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </div>
  );
}
