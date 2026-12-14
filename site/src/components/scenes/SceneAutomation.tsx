import type { Scene } from "./types";

const fields = [
  ["Постачальник", "ТОВ «Зерно»"],
  ["Дата", "12.12.2026"],
  ["Сума", "14 280 ₴"],
];

// 04 Automation: a line of light scans the invoice, then each field flies into the spreadsheet.
export const buildAutomation: Scene = (tl, q) => {
  tl.from(q(".m-scan"), { yPercent: -100, opacity: 0, duration: 0.2 }, 0);
  tl.to(q(".m-scan"), { y: () => (q(".m-doc")[0] as HTMLElement).offsetHeight - 6, duration: 1.2, ease: "none" }, ">");
  tl.to(q(".m-scan"), { opacity: 0, duration: 0.2 }, ">");
  q(".m-chip").forEach((chip, i) => {
    tl.from(chip, { x: () => -(chip as HTMLElement).offsetLeft * 0.9, y: -30 - i * 10, opacity: 0, scale: 0.8, duration: 0.6, ease: "power3.out" }, 0.6 + i * 0.3);
  });
  tl.from(q(".m-ok"), { opacity: 0, y: 8, duration: 0.4 }, ">");
};

export default function SceneAutomation() {
  return (
    <div className="frame aspect-[4/3.1] w-full" aria-hidden>
      <div className="frame-bar"><i /><i /><i /><span className="label ml-3 !text-[11px]">накладна → таблиця</span></div>
      <div className="grid h-[calc(100%-36px)] grid-cols-[0.9fr_1.1fr] gap-4 p-4">
        <div className="m-doc relative overflow-hidden rounded-lg bg-[#eef1f8] p-3 text-[#1b2240]">
          <div className="mb-2 text-[11px] font-bold">НАКЛАДНА № 318</div>
          {fields.map(([k, v]) => (
            <div key={k} className="mb-1.5 text-[10.5px]">
              <div className="text-[#4f5568]">{k}</div>
              <div className="font-semibold">{v}</div>
            </div>
          ))}
          <div className="mt-2 space-y-1.5">
            <div className="h-1.5 w-full rounded bg-[#c8cfe2]" /><div className="h-1.5 w-4/5 rounded bg-[#c8cfe2]" /><div className="h-1.5 w-3/5 rounded bg-[#c8cfe2]" />
          </div>
          <div className="m-scan absolute inset-x-0 top-0 h-1.5 bg-accent-hi shadow-[0_0_24px_6px_var(--color-accent)]" style={{ opacity: 0 }} />
        </div>
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-3 gap-1 font-mono text-[9.5px] text-muted">
            <span>Постачальник</span><span>Дата</span><span className="text-right">Сума</span>
          </div>
          {[["ТОВ «Млин»", "10.12.2026", "9 940 ₴"], ["ФОП Бойко", "11.12.2026", "3 120 ₴"]].map((r) => (
            <div key={r[0]} className="grid grid-cols-3 gap-1 rounded-md bg-panel px-2 py-1.5 text-[10.5px]">
              <span>{r[0]}</span><span>{r[1]}</span><span className="text-right">{r[2]}</span>
            </div>
          ))}
          <div className="grid grid-cols-3 gap-1 rounded-md border border-accent/60 bg-accent/10 px-2 py-1.5 text-[10.5px]">
            {fields.map(([k, v], i) => (
              <span key={k} className={`m-chip ${i === 2 ? "text-right" : ""} font-semibold`}>{v}</span>
            ))}
          </div>
          <p className="m-ok mt-auto font-mono text-[11px] text-[#5fd39a]">✓ 3 поля розпізнано, рядок додано</p>
        </div>
      </div>
    </div>
  );
}
