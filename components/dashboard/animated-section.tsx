"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AnimatedSectionProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export const AnimatedSection = ({ children, className, delay = 0 }: AnimatedSectionProps) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.section
      className={cn("will-change-transform", className)}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
      viewport={{ once: true, amount: 0.25 }}
    >
      {children}
    </motion.section>
  );
};
