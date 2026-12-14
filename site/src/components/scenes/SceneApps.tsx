import type { Scene } from "./types";

const bars = [38, 52, 46, 64, 58, 72, 81, 76, 90];
const rows = [
  ["#1042", "Олена К.", "Оплачено", "2 400 ₴"],
  ["#1041", "ТОВ «Сад»", "В роботі", "18 900 ₴"],
  ["#1040", "Ігор М.", "Оплачено", "1 150 ₴"],
  ["#1039", "Кав'ярня 7", "Новий", "6 300 ₴"],
];

// 02 Web apps: an empty dashboard fills up, bars grow and table rows arrive.
export const buildApps: Scene = (tl, q) => {
  tl.from(q(".a-kpi"), { opacity: 0, y: 16, stagger: 0.15, duration: 0.6 }, 0);
  tl.from(q(".a-bar"), { scaleY: 0, transformOrigin: "50% 100%", stagger: 0.08, duration: 0.7, ease: "power3.out" }, 0.3);
  tl.from(q(".a-row"), { opacity: 0, x: -24, stagger: 0.18, duration: 0.5 }, ">-0.4");
};

export default function SceneApps() {
  return (
    <div className="frame aspect-[4/3.1] w-full" aria-hidden>
      <div className="frame-bar"><i /><i /><i /><span className="label ml-3 !text-[11px]">app / dashboard</span></div>
      <div className="grid h-[calc(100%-36px)] grid-rows-[auto_1fr_auto] gap-3 p-4">
        <div className="grid grid-cols-3 gap-2">
          {[["Виручка", "28 750 ₴"], ["Замовлення", "42"], ["Нові клієнти", "+9"]].map(([k, v]) => (
            <div key={k} className="a-kpi rounded-lg border border-line bg-panel px-3 py-2">
              <div className="text-[10px] text-muted">{k}</div>
              <div className="font-display text-[clamp(12px,1.3vw,17px)] font-bold">{v}</div>
            </div>
          ))}
        </div>
        <div className="flex items-end gap-[3%] rounded-lg border border-line bg-panel px-3 pb-2 pt-3">
          {bars.map((h, i) => (
            <div key={i} className="a-bar flex-1 rounded-t-[4px]" style={{ height: `${h}%`, background: i === bars.length - 1 ? "var(--color-accent)" : "#2a3d7a" }} />
          ))}
        </div>
        <div className="grid gap-1 text-[10.5px]">
          {rows.map((r) => (
            <div key={r[0]} className="a-row grid grid-cols-[0.7fr_1.4fr_1fr_1fr] items-center rounded-md bg-panel px-2.5 py-1.5">
              <span className="label !text-[10px]">{r[0]}</span>
              <span>{r[1]}</span>
              <span className={r[2] === "Оплачено" ? "text-[#5fd39a]" : r[2] === "Новий" ? "text-accent-hi" : "text-muted"}>{r[2]}</span>
              <span className="text-right font-semibold">{r[3]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
