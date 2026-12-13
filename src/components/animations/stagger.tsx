"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { EASE_OUT } from "./reveal";

type StaggerProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Seconds between each child's animation. */
  stagger?: number;
  once?: boolean;
  amount?: number;
};

/**
 * Reveals a group of `StaggerItem` children one after another when the group
 * scrolls into view. Keep `Stagger` and its items in the same parent so the
 * variants can propagate.
 */
export const Stagger = ({
  children,
  className,
  delay = 0,
  stagger = 0.08,
  once = true,
  amount = 0.15,
}: StaggerProps) => {
  const prefersReducedMotion = useReducedMotion();

  const container: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : stagger,
        delayChildren: prefersReducedMotion ? 0 : delay,
      },
    },
  };

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={container}
    >
      {children}
    </motion.div>
  );
};

type StaggerItemProps = {
  children: ReactNode;
  className?: string;
  y?: number;
};

export const StaggerItem = ({ children, className, y = 24 }: StaggerItemProps) => {
  const prefersReducedMotion = useReducedMotion();

  const item: Variants = {
    hidden: {
      opacity: prefersReducedMotion ? 1 : 0,
      y: prefersReducedMotion ? 0 : y,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0 : 0.5,
        ease: EASE_OUT,
      },
    },
  };

  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  );
};
