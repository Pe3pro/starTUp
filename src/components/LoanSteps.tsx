export type StepState = "done" | "now" | "next";
export type Step = { label: string; state: StepState; note: string };

const STYLE: Record<StepState, string> = {
  done: "bg-forest text-white",
  now: "bg-tangerine text-ink",
  next: "bg-white text-ink",
};

export function LoanSteps({ steps }: { steps: Step[] }) {
  return (
    <ol className="flex flex-wrap p-px md:flex-nowrap">
      {steps.map((s) => (
        <li key={s.label} aria-current={s.state === "now" ? "step" : undefined} className={`-m-px flex-[1_1_9rem] border-2 border-ink px-4 sm:max-md:basis-[11rem] md:max-lg:px-2 py-3.5 font-semibold ${STYLE[s.state]}`}>
          {s.label}
          <span className="block text-[15px] font-normal">{s.note}</span>
        </li>
      ))}
    </ol>
  );
}
