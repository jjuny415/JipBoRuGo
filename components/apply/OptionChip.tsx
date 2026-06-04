"use client";

// Page: Layout-5 (Application)

import { motion } from "framer-motion";

interface OptionChipProps {
  label: string;
  selected: boolean;
  dimmed: boolean;
  onSelect: () => void;
}

export function OptionChip({
  label,
  selected,
  dimmed,
  onSelect,
}: OptionChipProps) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      animate={{
        scale: selected ? 1.03 : 1,
        opacity: dimmed ? 0.55 : 1,
      }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      className={[
        "rounded-xl border-2 px-3 py-3 text-left text-xs font-semibold leading-snug transition-colors",
        selected
          ? "border-primary bg-sky-50 text-primary shadow-md"
          : "border-gray-200 bg-gray-50 text-gray-800 hover:border-sky-300",
      ].join(" ")}
    >
      {label}
    </motion.button>
  );
}
