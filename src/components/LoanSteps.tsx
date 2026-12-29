import { Icon } from "./icons";

export type StepState = "done" | "now" | "next";
export type Step = { label: string; state: StepState; note: string };

const DOT: Record<StepState, string> = {
  done: "bg-mint",
  now: "bg-coral ring-6 ring-pink/50",
  next: "border-3 border-dashed border-line bg-white",
};

/** มือถือ: ไล่จากบนลงล่าง / จอกว้าง: แถบแนวนอน เส้นทึบคือผ่านแล้ว */
export function LoanSteps({ steps }: { steps: Step[] }) {
  return (
    <ol className="md:flex">
      {steps.map((s, i) => (
        <li key={s.label} aria-current={s.state === "now" ? "step" : undefined} className="relative flex items-center gap-4 pb-5 last:pb-0 md:flex-1 md:flex-col md:items-start md:pb-0">
          {i < steps.length - 1 && (
            <span aria-hidden="true" className={`absolute top-5 left-[1.125rem] h-full w-1 md:left-5 md:top-[1.125rem] md:h-1 md:w-full ${s.state === "done" ? "bg-mint" : "bg-ice"}`} />
          )}
          <span className={`relative grid size-10 flex-none place-items-center rounded-full ${DOT[s.state]}`}>
            {s.state === "done" && <Icon name="check" />}
            {s.state === "now" && <span className="size-3 rounded-full bg-ink" />}
          </span>
          <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3 leading-snug md:block md:pr-3">
            <span className={s.state === "next" ? "font-medium text-soft" : "font-semibold"}>{s.label}</span>
            <span className={`text-base md:block ${s.state === "now" ? "font-semibold text-danger" : "text-soft"}`}>{s.note}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
