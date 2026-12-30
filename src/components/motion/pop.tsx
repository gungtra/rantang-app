"use client";

import { useState, type AnimationEvent, type HTMLAttributes, type ReactNode } from "react";
import { useReducedMotion } from "./use-reduced-motion";

export interface PopProps extends HTMLAttributes<HTMLDivElement> {
  /** Plays a brief tactile pop when transitioning from `false` to `true`. */
  active: boolean;
  children: ReactNode;
}

/**
 * Brief tactile scale pop wrapper for chips, cards, and selectable controls.
 * Triggers only when `active` flips from `false` to `true`, reuses `.animate-pop`
 * from `src/styles/motion.css`, and stays completely static under reduced motion.
 */
export function Pop({
  active,
  children,
  className,
  onAnimationEnd,
  ...rest
}: PopProps) {
  const reducedMotion = useReducedMotion();
  const [prevActive, setPrevActive] = useState(active);
  const [popping, setPopping] = useState(false);

  if (active !== prevActive) {
    setPrevActive(active);
    setPopping(active && !reducedMotion);
  }

  const shouldPop = popping && !reducedMotion;
  const mergedClassName = [shouldPop ? "animate-pop" : "", className]
    .filter(Boolean)
    .join(" ") || undefined;

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      setPopping(false);
    }
    onAnimationEnd?.(event);
  };

  return (
    <div
      {...rest}
      className={mergedClassName}
      data-active={active ? "true" : "false"}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </div>
  );
}
