"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type FloatProps = {
  children: ReactNode;
  className?: string;
  /** How far the element drifts, in pixels. */
  distance?: number;
  /** One full drift cycle, in seconds. */
  duration?: number;
  delay?: number;
  /** Base rotation, in degrees, if the element is tilted. */
  rotate?: number;
};

/** A slow, gentle floating loop for decorative elements. */
const Float = ({
  children,
  className,
  distance = 8,
  duration = 5,
  delay = 0,
  rotate,
}: FloatProps) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div className={className} style={rotate ? { transform: `rotate(${rotate}deg)` } : undefined}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      animate={{
        y: [0, -distance, 0],
        ...(rotate !== undefined ? { rotate: [rotate, rotate + 2, rotate] } : {}),
      }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {children}
    </motion.div>
  );
};

export default Float;
