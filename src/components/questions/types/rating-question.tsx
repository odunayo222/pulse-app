import type { CSSProperties } from "react";

import type { QuestionInputProps } from "@/components/questions/question-registry";

export function RatingQuestion({
  question,
  value,
  onChange,
  labelledBy,
  describedBy,
  invalid,
}: QuestionInputProps) {
  const min = question.config?.min ?? 1;
  const max = question.config?.max ?? 5;
  const ratings = Array.from(
    { length: Math.max(0, max - min + 1) },
    (_, index) => min + index,
  );

  // At 360px a 10-point scale in one row gives ~21px-wide buttons — too small
  // to tap (WCAG asks for at least 24px). Phones get at most 5 per row.
  const columns = {
    "--cols-mobile": Math.min(ratings.length, 5),
    "--cols": ratings.length,
  } as CSSProperties;

  return (
    <div>
      <div
        role="group"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        className="grid grid-cols-[repeat(var(--cols-mobile),minmax(0,1fr))] gap-2 sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))] sm:gap-2.5"
        style={columns}
      >
        {ratings.map((rating) => {
          const isSelected = value === rating;
          return (
            <button
              key={rating}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${rating} out of ${max}`}
              onClick={() => onChange(rating)}
              className={`h-12 rounded-xl text-base font-semibold tabular-nums transition sm:h-14 sm:text-lg ${
                isSelected
                  ? "bg-[#050d63] text-white"
                  : `bg-slate-100 text-slate-700 hover:bg-[#e4e9fd] ${invalid ? "ring-1 ring-red-300" : ""}`
              }`}
            >
              {rating}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-500">
        <span>{min} · Lowest</span>
        <span>Highest · {max}</span>
      </div>
    </div>
  );
}
