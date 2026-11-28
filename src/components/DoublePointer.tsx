import { useState } from "react";
import { cn } from "../utils/cn";

/** Demonstração visual: por que cb_inserir precisa de ** */
export default function DoublePointer() {
  const [mode, setMode] = useState<"simples" | "duplo">("duplo");
  const [done, setDone] = useState(false);

  const ok = mode === "duplo";

  return (
    <div className="rounded-2xl border border-slate-700/60 bg-slate-950/60 p-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="text-sm text-slate-400">Função de inserção recebe:</span>
        {(["simples", "duplo"] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); setDone(false); }}
            className={cn(
              "rounded-lg border px-3 py-1.5 font-mono text-sm transition",
              mode === m ? "border-teal-400 bg-teal-500/15 text-teal-200" : "border-slate-600 text-slate-400 hover:bg-slate-800"
            )}
          >
            {m === "simples" ? "struct ContaBancaria *lista" : "struct ContaBancaria **pp_lista"}
          </button>
        ))}
        <button
          onClick={() => setDone((d) => !d)}
          className="ml-auto rounded-lg bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-1.5 text-sm font-semibold text-slate-950"
        >
          {done ? "↺ Desfazer" : "▶ Inserir conta 1023"}
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-300">Na main</div>
          <div className="flex items-center gap-2 font-mono text-sm">
            <span className="rounded border border-sky-400/50 bg-sky-500/10 px-2 py-1 text-sky-300">lista_Contas</span>
            <span className="text-slate-500">→</span>
            {done && ok && (
              <>
                <span className="rounded border border-emerald-400/60 bg-emerald-500/10 px-2 py-1 text-emerald-300">1023</span>
                <span className="text-slate-500">→</span>
              </>
            )}
            <span className="rounded border border-teal-400/50 bg-teal-500/10 px-2 py-1 text-teal-300">521</span>
            <span className="text-slate-500">→ NULL</span>
          </div>
          {done && (
            <p className={cn("mt-4 text-sm", ok ? "text-emerald-300" : "text-rose-300")}>
              {ok
                ? "✅ A cabeça da main foi atualizada: *pp_lista = nova_conta alterou a variável original."
                : "❌ A main continua apontando para 521. A conta 1023 ficou perdida na memória (vazamento!)."}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="mb-3 text-xs font-bold uppercase tracking-wider text-sky-300">Dentro da função</div>
          <pre className="font-mono text-xs leading-6 text-slate-300">
            {ok
              ? `// recebeu &lista_Contas (endereço da variável da main)
nova_conta->prox = *pp_lista;  // 1023 → 521
*pp_lista = nova_conta;        // muda a variável DA MAIN ✅`
              : `// recebeu uma CÓPIA do valor de lista_Contas
nova_conta->prox = lista;      // 1023 → 521
lista = nova_conta;            // muda só a cópia local ❌
// ao sair da função a cópia some`}
          </pre>
          <div className="mt-3 rounded-lg bg-amber-400/10 p-3 text-sm text-amber-100">
            💡 {ok
              ? "Você entregou o próprio caderno de endereços: a correção fica escrita nele."
              : "Você entregou uma fotocópia da página: quem corrigir, corrige a cópia, e seu caderno continua com o endereço antigo."}
          </div>
        </div>
      </div>
    </div>
  );
}
