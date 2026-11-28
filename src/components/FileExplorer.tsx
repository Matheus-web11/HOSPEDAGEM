import { useState } from "react";
import { files } from "../data/explanations";
import CodeBlock from "./CodeBlock";
import { cn } from "../utils/cn";

const kindBadge = {
  header: { label: "biblioteca (.h)", cls: "bg-violet-500/15 text-violet-300 border-violet-500/30" },
  source: { label: "source (.c)", cls: "bg-sky-500/15 text-sky-300 border-sky-500/30" },
  main: { label: "programa principal", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
};

export default function FileExplorer() {
  const [fileId, setFileId] = useState(files[0].id);
  const [open, setOpen] = useState<string | null>(files[0].sections[0].id);
  const [showFull, setShowFull] = useState(false);
  const file = files.find((f) => f.id === fileId)!;

  const selectFile = (id: string) => {
    const f = files.find((x) => x.id === id)!;
    setFileId(id);
    setOpen(f.sections[0].id);
    setShowFull(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Sidebar */}
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-2">
          {(["header", "source", "main"] as const).map((k) => (
            <div key={k} className="mb-2">
              <div className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                {k === "header" ? "Bibliotecas" : k === "source" ? "Sources" : "Main"}
              </div>
              {files
                .filter((f) => f.kind === k)
                .map((f) => (
                  <button
                    key={f.id}
                    onClick={() => selectFile(f.id)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left font-mono text-sm transition",
                      f.id === fileId ? "bg-teal-500/15 text-teal-200" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                    )}
                  >
                    <span>{f.emoji}</span>
                    {f.filename}
                  </button>
                ))}
            </div>
          ))}
        </div>
      </aside>

      {/* Conteúdo */}
      <div className="min-w-0 space-y-5">
        <div className="rounded-2xl border border-slate-700/60 bg-gradient-to-br from-slate-900 to-slate-950 p-6">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span className="text-3xl">{file.emoji}</span>
            <h3 className="font-mono text-2xl font-bold text-white">{file.filename}</h3>
            <span className={cn("rounded-full border px-2.5 py-0.5 text-xs", kindBadge[file.kind].cls)}>
              {kindBadge[file.kind].label}
            </span>
          </div>
          <p className="leading-relaxed text-slate-300">{file.papel}</p>
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4">
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-amber-300">💡 Analogia geral</div>
            <p className="text-amber-50/90">{file.analogiaGeral}</p>
          </div>
          <button
            onClick={() => setShowFull((s) => !s)}
            className="mt-4 rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
          >
            {showFull ? "Ocultar arquivo completo ▲" : "Ver arquivo completo ▼"}
          </button>
          {showFull && (
            <div className="mt-4">
              <CodeBlock code={file.fullCode} title={file.filename} maxHeight="32rem" />
            </div>
          )}
        </div>

        <div className="space-y-3">
          {file.sections.map((s, idx) => {
            const isOpen = open === s.id;
            return (
              <div
                key={s.id}
                className={cn(
                  "overflow-hidden rounded-2xl border transition",
                  isOpen ? "border-teal-500/40 bg-slate-900/80" : "border-slate-700/60 bg-slate-900/40 hover:border-slate-600"
                )}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : s.id)}
                  className="flex w-full items-center gap-3 px-5 py-4 text-left"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 font-mono text-xs text-teal-300">
                    {idx + 1}
                  </span>
                  <span className="flex-1 font-mono text-sm font-semibold text-slate-100 md:text-base">{s.title}</span>
                  <span className={cn("text-slate-500 transition", isOpen && "rotate-180")}>▼</span>
                </button>
                {isOpen && (
                  <div className="space-y-4 px-5 pb-5">
                    <CodeBlock code={s.code} showLineNumbers={false} />
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-4">
                        <div className="mb-1 text-xs font-bold uppercase tracking-wider text-sky-300">⚙️ O que faz</div>
                        <p className="text-sm leading-relaxed text-slate-300">{s.resumo}</p>
                      </div>
                      <div className="rounded-xl border border-amber-400/25 bg-amber-400/5 p-4">
                        <div className="mb-1 text-xs font-bold uppercase tracking-wider text-amber-300">💡 Analogia</div>
                        <p className="text-sm leading-relaxed text-amber-50/90">{s.analogia}</p>
                      </div>
                    </div>
                    {s.passos && (
                      <div className="rounded-xl border border-slate-700/60 bg-slate-950/50 p-4">
                        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-300">👣 Passo a passo</div>
                        <ol className="space-y-1.5">
                          {s.passos.map((p, k) => (
                            <li key={k} className="flex gap-3 text-sm text-slate-300">
                              <span className="font-mono text-emerald-400">{k + 1}.</span>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                    {s.atencao && (
                      <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-4">
                        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-rose-300">⚠️ Atenção</div>
                        <ul className="space-y-1.5">
                          {s.atencao.map((p, k) => (
                            <li key={k} className="flex gap-2 text-sm text-slate-300">
                              <span className="text-rose-400">•</span>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
