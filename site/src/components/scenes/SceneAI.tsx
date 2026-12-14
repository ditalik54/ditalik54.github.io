import type { Scene } from "./types";

const answer = "Так, працюємо! Доставка по Львову щодня з 8:00. Можу оформити замовлення на ранок, торт «Медовик» на 1 кг коштує 520 ₴.".split(" ");

// 03 AI: a customer writes at night, the assistant types an answer word by word, a flip clock shows 02:47.
export const buildAI: Scene = (tl, q) => {
  tl.from(q(".c-flip"), { rotationX: -90, opacity: 0, transformOrigin: "50% 100%", stagger: 0.12, duration: 0.5 }, 0);
  tl.from(q(".c-user"), { opacity: 0, y: 20, duration: 0.5 }, 0.3);
  tl.from(q(".c-typing"), { opacity: 0, duration: 0.3 }, ">");
  tl.to(q(".c-typing"), { opacity: 0, duration: 0.2 }, ">0.3");
  tl.from(q(".c-bot"), { opacity: 0, y: 12, duration: 0.3 }, "<");
  tl.from(q(".c-w"), { opacity: 0, stagger: 0.06, duration: 0.15 }, ">");
  tl.from(q(".c-note"), { opacity: 0, y: 10, duration: 0.4 }, ">0.1");
};

export default function SceneAI() {
  return (
    <div className="frame aspect-[4/3.1] w-full" aria-hidden>
      <div className="frame-bar"><i /><i /><i /><span className="label ml-3 !text-[11px]">чат на сайті</span></div>
      <div className="flex h-[calc(100%-36px)] flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5" style={{ perspective: "400px" }}>
            {["0", "2", ":", "4", "7"].map((d, i) =>
              d === ":" ? (
                <span key={i} className="self-center font-mono text-[20px] text-muted">:</span>
              ) : (
                <span key={i} className="c-flip grid h-11 w-8 place-items-center rounded-md border border-line bg-panel font-mono text-[22px] font-semibold">
                  {d}
                </span>
              ),
            )}
          </div>
          <span className="label !text-[11px]">ніч · онлайн</span>
        </div>
        <div className="c-user ml-auto max-w-[78%] rounded-2xl rounded-br-sm bg-accent px-3.5 py-2.5 text-[13px] text-white">
          Добрий вечір, ви доставляєте торти зранку? Потрібен на 1 кг.
        </div>
        <div className="relative max-w-[86%]">
          <div className="c-typing absolute left-0 top-0 flex gap-1 rounded-2xl rounded-bl-sm bg-panel px-3.5 py-3" style={{ opacity: 0 }}>
            <i className="size-1.5 rounded-full bg-muted" /><i className="size-1.5 rounded-full bg-muted" /><i className="size-1.5 rounded-full bg-muted" />
          </div>
          <div className="c-bot rounded-2xl rounded-bl-sm border border-line bg-panel px-3.5 py-2.5 text-[13px]">
            <span className="mb-1 block font-mono text-[10px] text-accent-hi">AI-асистент · 2 с</span>
            {answer.map((w, i) => (
              <span key={i} className="c-w">{w} </span>
            ))}
          </div>
        </div>
        <p className="c-note mt-auto font-display text-[clamp(13px,1.3vw,16px)] font-bold">
          Відповідь за секунди, <span className="text-accent-hi">вдень і вночі</span>
        </p>
      </div>
    </div>
  );
}
