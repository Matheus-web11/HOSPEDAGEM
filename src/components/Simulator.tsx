import { useEffect, useMemo, useState } from "react";
import { buildSteps, type Conta, type Op, type TipoOp } from "../sim/engine";
import { bancoC } from "../data/sources";
import CodeBlock from "./CodeBlock";
import Terminal from "./Terminal";
import { cn } from "../utils/cn";

const opStyle: Record<TipoOp, string> = {
  CRIACAO: "border-slate-400/50 bg-slate-500/15 text-slate-200",
  DEPOSITO: "border-green-400/50 bg-green-500/15 text-green-300",
  SAQUE: "border-red-400/50 bg-red-500/15 text-red-300",
  TRANSFERENCIA: "border-orange-400/50 bg-orange-500/15 text-orange-300",
  OBSERVACAO: "border-yellow-400/50 bg-yellow-500/15 text-yellow-200",
  EXCLUSAO: "border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-300",
};

function money(n: number) {
  return n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function OpChip({ op, isLast, isFirst }: { op: Op; isLast: boolean; isFirst: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className={cn("relative w-full rounded-md border px-2 py-1 font-mono text-[10.5px]", opStyle[op.tipo])}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold">{op.tipo === "TRANSFERENCIA" ? "TRANSF." : op.tipo}</span>
          <span>{op.valor >= 0 ? "+" : ""}{money(op.valor)}</span>
        </div>
        <div className="text-[9.5px] opacity-70">
          {money(op.saldo_antes)} → {money(op.saldo_depois)}
          {op.outraConta ? ` · outra: ${op.outraConta}` : ""}
        </div>
        {isFirst && (
          <span className="absolute -left-1 top-0 -translate-x-full rounded bg-sky-500/20 px-1 text-[8.5px] text-sky-300">
            inicio_log
          </span>
        )}
        {isLast && (
          <span className="absolute -right-1 top-0 translate-x-full rounded bg-pink-500/20 px-1 text-[8.5px] text-pink-300">
            fim_log
          </span>
        )}
      </div>
      {!isLast ? <span className="text-[10px] leading-3 text-slate-500">↓ prox</span> : <span className="text-[9px] text-slate-600">↓ NULL</span>}
    </div>
  );
}

function ContaNode({ c, solta, isHead }: { c: Conta; solta?: boolean; isHead?: boolean }) {
  return (
    <div
      className={cn(
        "w-56 shrink-0 rounded-xl border-2 p-3 transition-all",
        solta ? "border-dashed border-amber-400/70 bg-amber-500/5" : "border-teal-400/60 bg-teal-500/5"
      )}
    >
      <div className="mb-1 flex items-center justify-between">
        <span className="font-mono text-xs text-slate-400">{solta ? "nova_conta (solta)" : isHead ? "cabeça" : "nó"}</span>
        <span className="text-lg">💳</span>
      </div>
      <div className="font-mono text-sm text-white">
        numero: <b className="text-teal-300">{c.numero}</b>
      </div>
      <div className="mb-2 font-mono text-sm text-white">
        saldo: <b className="text-emerald-300">{money(c.saldo)}</b>
      </div>
      <div className="space-y-0.5 px-12">
        {c.ops.map((op, i) => (
          <OpChip key={i} op={op} isFirst={i === 0} isLast={i === c.ops.length - 1} />
        ))}
      </div>
    </div>
  );
}

export default function Simulator() {
  const steps = useMemo(() => buildSteps(), []);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = steps[i];
  const st = step.state!;

  useEffect(() => {
    if (!playing) return;
    if (i >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setI((x) => x + 1), 2600);
    return () => clearTimeout(t);
  }, [playing, i, steps.length]);

  return (
    <div className="space-y-5">
      {/* Controles */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-700/60 bg-slate-900/60 p-3">
        <button
          onClick={() => { setPlaying(false); setI(0); }}
          className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
        >
          ⏮ Reiniciar
        </button>
        <button
          disabled={i === 0}
          onClick={() => { setPlaying(false); setI((x) => Math.max(0, x - 1)); }}
          className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-30"
        >
          ◀ Anterior
        </button>
        <button
          onClick={() => { if (i >= steps.length - 1) setI(0); setPlaying((p) => !p); }}
          className="rounded-lg bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-1.5 text-sm font-semibold text-slate-950 hover:brightness-110"
        >
          {playing ? "⏸ Pausar" : "▶ Reproduzir"}
        </button>
        <button
          disabled={i === steps.length - 1}
          onClick={() => { setPlaying(false); setI((x) => Math.min(steps.length - 1, x + 1)); }}
          className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-30"
        >
          Próximo ▶
        </button>
        <div className="ml-auto flex flex-wrap gap-1">
          {steps.map((_, k) => (
            <button
              key={k}
              onClick={() => { setPlaying(false); setI(k); }}
              title={steps[k].titulo}
              className={cn(
                "h-2.5 w-2.5 rounded-full transition",
                k === i ? "scale-125 bg-teal-400" : k < i ? "bg-teal-700" : "bg-slate-700 hover:bg-slate-500"
              )}
            />
          ))}
        </div>
        <span className="font-mono text-xs text-slate-400">
          passo {i + 1}/{steps.length}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <CodeBlock code={bancoC} title="banco.c" highlightLines={step.lines} maxHeight="34rem" />

        <div className="space-y-4">
          <div className="rounded-2xl border border-teal-500/30 bg-gradient-to-br from-teal-500/10 to-transparent p-5">
            <div className="mb-1 font-mono text-xs uppercase tracking-wider text-teal-400">
              linha {step.lines.join(", ")}
            </div>
            <h3 className="mb-2 text-xl font-bold text-white">{step.titulo}</h3>
            <p className="text-sm leading-relaxed text-slate-300">{step.explicacao}</p>
            <div className="mt-3 flex gap-2 rounded-lg bg-amber-400/10 p-3 text-sm text-amber-100">
              <span>💡</span>
              <span>{step.analogia}</span>
            </div>
          </div>

          {/* Memória */}
          <div className="rounded-2xl border border-slate-700/60 bg-slate-950/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-200">🧠 Memória (heap)</h4>
              <span className="text-[11px] text-slate-500">→ prox entre contas · ↓ prox entre operações</span>
            </div>

            <div className="flex items-start gap-2 overflow-x-auto pb-2">
              <div className="mt-6 shrink-0 rounded-lg border border-sky-400/50 bg-sky-500/10 px-2 py-1 font-mono text-[11px] text-sky-300">
                lista_Contas
              </div>
              <span className="mt-6 text-slate-500">→</span>
              {st.lista.map((c, k) => (
                <div key={c.numero} className="flex items-start gap-2">
                  <ContaNode c={c} isHead={k === 0} />
                  <span className="mt-6 text-slate-500">→</span>
                </div>
              ))}
              <span className="mt-6 shrink-0 rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-400">NULL</span>
            </div>

            {st.solta && (
              <div className="mt-3 flex items-start gap-3 border-t border-slate-800 pt-3">
                <ContaNode c={st.solta} solta />
                <p className="text-xs text-amber-200/80">
                  Conta criada por <code>cb_criar</code>, mas ainda <b>fora da lista</b>. O ponteiro{" "}
                  <code>prox</code> dela é NULL e ninguém aponta para ela, exceto <code>nova_conta</code>.
                </p>
              </div>
            )}

            {st.liberadas.length > 0 && (
              <div className="mt-3 space-y-1 border-t border-slate-800 pt-3">
                {st.liberadas.map((l, k) => (
                  <div key={k} className="font-mono text-[11px] text-rose-300/80">🗑️ {l}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h4 className="text-sm font-semibold text-slate-200">🖥️ Saída do programa (o trecho destacado foi gerado neste passo)</h4>
        </div>
        <Terminal segs={st.out} newFrom={step.outStart! < st.out.length ? step.outStart : undefined} />
      </div>
    </div>
  );
}
