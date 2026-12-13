"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before the animation starts. */
  delay?: number;
  duration?: number;
  /** Vertical travel distance in pixels. */
  y?: number;
  /** Horizontal travel distance in pixels. */
  x?: number;
  scale?: number;
  once?: boolean;
  amount?: number;
  /** Animate on mount instead of when scrolled into view (great for the hero). */
  onMount?: boolean;
};

/**
 * Fades and slides its children into place — on mount for above-the-fold
 * content, or when scrolled into view for the rest of the page.
 * Motion is skipped automatically for users who prefer reduced motion.
 */
const Reveal = ({
  children,
  className,
  delay = 0,
  duration = 0.6,
  y = 24,
  x = 0,
  scale = 1,
  once = true,
  amount = 0.2,
  onMount = false,
}: RevealProps) => {
  const prefersReducedMotion = useReducedMotion();
  const animate = prefersReducedMotion !== true;

  const hidden = {
    opacity: animate ? 0 : 1,
    y: animate ? y : 0,
    x: animate ? x : 0,
    scale: animate ? scale : 1,
  };

  const visible = {
    opacity: 1,
    y: 0,
    x: 0,
    scale: 1,
    transition: {
      duration: animate ? duration : 0,
      delay: animate ? delay : 0,
      ease: EASE_OUT,
    },
  };

  return (
    <motion.div
      className={className}
      initial={hidden}
      {...(onMount
        ? { animate: visible }
        : { whileInView: visible, viewport: { once, amount } })}
    >
      {children}
    </motion.div>
  );
};

export default Reveal;
