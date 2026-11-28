import { useEffect, useRef } from "react";
import type { Cor, Seg } from "../sim/engine";

export const corClass: Record<Cor, string> = {
  W: "text-slate-100",
  R: "text-red-400",
  G: "text-green-400",
  Y: "text-yellow-300",
  O: "text-orange-400",
  MAG: "text-fuchsia-400",
  OURO: "text-amber-400 font-bold",
  RB: "text-rose-300 font-bold",
  PLAIN: "text-slate-300",
};

interface Props {
  segs: Seg[];
  newFrom?: number;
  height?: string;
}

export default function Terminal({ segs, newFrom = Infinity, height = "22rem" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const firstNewRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (firstNewRef.current && ref.current) {
      const top = firstNewRef.current.offsetTop - ref.current.offsetTop - 24;
      ref.current.scrollTo({ top, behavior: "smooth" });
    } else if (ref.current) {
      ref.current.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
    }
  }, [segs.length, newFrom]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-black shadow-2xl">
      <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2">
        <span className="h-3 w-3 rounded-full bg-rose-500/80" />
        <span className="h-3 w-3 rounded-full bg-amber-400/80" />
        <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
        <span className="ml-3 font-mono text-xs text-slate-400">$ ./banco</span>
      </div>
      <div ref={ref} className="relative overflow-auto p-4" style={{ height }}>
        {segs.length === 0 && <span className="font-mono text-xs text-slate-600">(nenhuma saída ainda)</span>}
        <pre className="font-mono text-[11.5px] leading-5">
          {segs.map((s, i) => (
            <span
              key={i}
              ref={i === newFrom ? firstNewRef : undefined}
              className={`${corClass[s.color]} ${i >= newFrom ? "bg-white/[0.06]" : ""}`}
            >
              {s.text}
            </span>
          ))}
          <span className="animate-pulse text-slate-400">▌</span>
        </pre>
      </div>
    </div>
  );
}
