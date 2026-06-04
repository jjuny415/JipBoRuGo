"use client";

// Page: Layout-4~6 — 페이지 진입 슬라이드·페이드 전환

import { motion } from "framer-motion";

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export function PageTransition({ children, className = "" }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-1 flex-col ${className}`.trim()}
    >
      {children}
    </motion.div>
  );
}
