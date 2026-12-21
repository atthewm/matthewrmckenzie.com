import type { SearchAnswer } from "./spotlightAnswer";

export default function AnswerLine({ answer }: { answer: SearchAnswer }) {
  return (
    <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-desktop-text" data-search-answer="">
      <span className="text-[13px]">{answer.kind}</span>
      <strong className="min-w-0 select-text text-[17px] tabular-nums [overflow-wrap:anywhere]">{answer.value}</strong>
      {answer.detail && <span className="basis-full text-right text-[12px]">{answer.detail}</span>}
    </span>
  );
}
