"use client";

// Page: Layout-5 (Application)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { OptionChip } from "@/components/apply/OptionChip";
import type { SurveyQuestion } from "@/lib/application-questions";

interface SurveyQuestionBlockProps {
  question: SurveyQuestion;
}

export function SurveyQuestionBlock({ question }: SurveyQuestionBlockProps) {
  const { profile, setProfileField } = useApplication();
  const selected = profile[question.field];

  return (
    <section>
      <h3 className="mb-3 text-sm font-extrabold text-primary">
        {question.number}. {question.title}
      </h3>
      <div
        className={
          question.options.length <= 3
            ? "flex flex-col gap-2"
            : "grid grid-cols-2 gap-2"
        }
      >
        {question.options.map((option) => (
          <OptionChip
            key={option.id}
            label={option.label}
            selected={selected === option.label}
            dimmed={selected !== "-" && selected !== option.label}
            onSelect={() => setProfileField(question.field, option.label)}
          />
        ))}
      </div>
    </section>
  );
}
