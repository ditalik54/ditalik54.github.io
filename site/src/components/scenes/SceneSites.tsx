import type { Scene } from "./types";

// 01 Sites: a grey wireframe turns into the finished, coloured page block by block.
export const buildSites: Scene = (tl, q) => {
  tl.from(q(".s-final > *"), { opacity: 0, y: 14, stagger: 0.25, duration: 0.7 }, 0.2);
  tl.from(q(".s-wire"), { opacity: 1, duration: 1.4, ease: "power1.inOut" }, 0.1);
  tl.from(q(".s-cursor"), { opacity: 0, x: -40, y: 30, duration: 0.6 }, ">-0.2");
};

export default function SceneSites() {
  return (
    <div className="frame aspect-[4/3.1] w-full">
      <div className="frame-bar" aria-hidden><i /><i /><i /><span className="label ml-3 !text-[11px]">bakery-lviv.com.ua</span></div>
      {/* wireframe sits on top of the final page and fades away block by block; with no motion it is hidden */}
      <div className="layer s-final" aria-hidden>
        <div className="flex items-center justify-between">
          <span className="font-display text-[15px] font-bold">Хліб&nbsp;і&nbsp;Мак</span>
          <span className="flex gap-3 text-[11px] text-muted"><span>Меню</span><span>Доставка</span><span>Контакти</span></span>
        </div>
        <div className="grid grid-cols-[1.1fr_1fr] gap-3 rounded-xl bg-[linear-gradient(135deg,#f3c58a,#e48a4c)] p-4 text-[#2a1405]">
          <div className="flex flex-col justify-center gap-2">
            <b className="font-display text-[clamp(14px,1.6vw,20px)] leading-tight">Свіжий хліб до 8:00</b>
            <span className="text-[11px] opacity-80">Замовте ввечері, заберіть вранці</span>
            <span className="mt-1 w-max rounded-md bg-[#2a1405] px-3 py-1.5 text-[11px] font-bold text-[#f3c58a]">Замовити</span>
          </div>
          <div className="rounded-lg bg-[radial-gradient(circle_at_40%_40%,#fff3,transparent_60%),#c9682f]" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {["Багет", "Круасан", "Житній"].map((t, i) => (
            <div key={t} className="rounded-lg border border-line bg-panel p-2 text-[11px]">
              <div className="mb-1.5 h-8 rounded-md" style={{ background: ["#e2a560", "#d98b46", "#8a5a33"][i] }} />
              {t} <span className="text-accent-hi">{[38, 32, 45][i]} ₴</span>
            </div>
          ))}
        </div>
      </div>
      <div className="layer s-wire pointer-events-none" aria-hidden style={{ background: "#0a1230", opacity: 0 }}>
        <div className="flex items-center justify-between"><div className="wf-line w-24" /><div className="wf-line w-32" /></div>
        <div className="wf" />
        <div className="grid grid-cols-3 gap-2"><div className="wf h-16" /><div className="wf h-16" /><div className="wf h-16" /></div>
      </div>
      <svg className="s-cursor absolute bottom-[18%] left-[30%] size-5 drop-shadow" viewBox="0 0 24 24" aria-hidden><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#070c1f" strokeWidth="1.5" /></svg>
    </div>
  );
}
