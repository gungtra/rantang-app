"use client";

import {
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { useReducedMotion } from "./use-reduced-motion";

export interface SwapFlashProps extends HTMLAttributes<HTMLDivElement> {
  /** Key representing the displayed dish/item; changing it triggers a brief confirmation flash. */
  swapKey: string | number;
  children: ReactNode;
}

/**
 * Highlights a meal slot or dish row with a brief warm wash and vertical settle
 * whenever `swapKey` changes (e.g. after tapping "Tukar"). Preserves DOM identity
 * so keyboard focus inside the row is never lost, reuses `.animate-swap-flash`
 * from `src/styles/motion.css`, and disables motion under reduced motion.
 */
export function SwapFlash({
  swapKey,
  children,
  className,
  onAnimationEnd,
  ...rest
}: SwapFlashProps) {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [prevSwapKey, setPrevSwapKey] = useState<string | number>(swapKey);
  const [flashing, setFlashing] = useState(false);
  const [flashCount, setFlashCount] = useState(0);

  if (swapKey !== prevSwapKey) {
    setPrevSwapKey(swapKey);
    if (!reducedMotion) {
      setFlashing(true);
      setFlashCount((count) => count + 1);
    } else {
      setFlashing(false);
    }
  }

  // Restart the running CSS animation cleanly if swapKey changes rapidly before 420ms ends.
  useEffect(() => {
    if (flashCount === 0 || reducedMotion) {
      return;
    }
    const element = containerRef.current;
    if (!element || typeof element.getAnimations !== "function") {
      return;
    }

    for (const anim of element.getAnimations()) {
      if (
        typeof CSSAnimation !== "undefined" &&
        anim instanceof CSSAnimation &&
        anim.animationName === "rantang-swap-flash"
      ) {
        anim.currentTime = 0;
        anim.play();
      }
    }
  }, [flashCount, reducedMotion]);

  const shouldFlash = flashing && !reducedMotion;
  const mergedClassName = [
    "rantang-swap-flash",
    shouldFlash ? "animate-swap-flash" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (
      event.target === event.currentTarget &&
      event.animationName === "rantang-swap-flash"
    ) {
      setFlashing(false);
    }
    onAnimationEnd?.(event);
  };

  return (
    <div
      ref={containerRef}
      {...rest}
      className={mergedClassName}
      data-swap-key={String(swapKey)}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </div>
  );
}
