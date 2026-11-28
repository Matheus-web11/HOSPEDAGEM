import { useState } from "react";
import { cn } from "../utils/cn";

const questions = [
  {
    q: "Depois de criar e inserir 521, 1023 e 1 (nessa ordem), qual é a ordem da lista?",
    opts: ["521 → 1023 → 1", "1 → 1023 → 521", "1023 → 521 → 1", "1 → 521 → 1023"],
    a: 1,
    exp: "cb_inserir coloca sempre a nova conta no INÍCIO, então a ordem fica invertida em relação à criação.",
  },
  {
    q: "Por que cb_inserir recebe struct ContaBancaria **pp_lista?",
    opts: [
      "Porque é mais rápido",
      "Para poder alterar a variável lista_Contas que pertence à main",
      "Porque a struct é opaca",
      "Para evitar números repetidos",
    ],
    a: 1,
    exp: "Com ponteiro simples, a função receberia só uma cópia e a mudança da cabeça se perderia ao sair.",
  },
  {
    q: "Qual é o saldo da conta 521 imediatamente antes de ser excluída?",
    opts: ["1100.00", "6100.00", "18100.00", "13100.00"],
    a: 2,
    exp: "100 + 1000 (depósito) + 5000 (transferência) + 12000 (depósito) = 18100. A transferência de -100 foi recusada.",
  },
  {
    q: "Para que serve o ponteiro fim_log?",
    opts: [
      "Para imprimir o extrato de trás para frente",
      "Para inserir novas operações no final sem percorrer a lista (O(1))",
      "Para saber o saldo atual",
      "Para liberar a memória mais rápido",
    ],
    a: 1,
    exp: "É o 'dedo no último vagão do trem': engata o novo direto, sem caminhar pela lista.",
  },
  {
    q: "Em liberar_operacoes, por que op_proximo é salvo ANTES do free?",
    opts: [
      "Por estilo",
      "Porque depois do free o nó não pode mais ser lido, e perderíamos o resto da lista",
      "Porque free retorna o próximo",
      "Para contar as operações",
    ],
    a: 1,
    exp: "Acessar op_atual->prox depois do free é comportamento indefinido (use-after-free).",
  },
  {
    q: "O que acontece com a conta 1 no final da main?",
    opts: [
      "Ela imprime extrato e é excluída",
      "Ela fica na memória para sempre",
      "É liberada por cb_excluirLista, sem imprimir extrato",
      "Dá erro porque já foi liberada",
    ],
    a: 2,
    exp: "Só 1023 e 521 passam por cb_excluir (que imprime extratos). A conta 1 é limpa silenciosamente em cb_excluirLista.",
  },
];

export default function Quiz() {
  const [answers, setAnswers] = useState<(number | null)[]>(questions.map(() => null));
  const score = answers.filter((a, i) => a === questions[i].a).length;
  const answered = answers.filter((a) => a !== null).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-slate-700/60 bg-slate-900/60 px-5 py-3">
        <span className="text-sm text-slate-300">
          Acertos: <b className="text-teal-300">{score}</b> / {questions.length}
        </span>
        {answered > 0 && (
          <button onClick={() => setAnswers(questions.map(() => null))} className="text-xs text-slate-400 hover:text-white">
            ↺ recomeçar
          </button>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {questions.map((q, qi) => {
          const chosen = answers[qi];
          return (
            <div key={qi} className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5">
              <p className="mb-3 font-medium text-white">
                <span className="mr-2 font-mono text-teal-400">{qi + 1}.</span>
                {q.q}
              </p>
              <div className="space-y-2">
                {q.opts.map((o, oi) => {
                  const isRight = oi === q.a;
                  const isChosen = chosen === oi;
                  return (
                    <button
                      key={oi}
                      disabled={chosen !== null}
                      onClick={() => setAnswers((a) => a.map((v, k) => (k === qi ? oi : v)))}
                      className={cn(
                        "w-full rounded-lg border px-3 py-2 text-left text-sm transition",
                        chosen === null && "border-slate-700 text-slate-300 hover:border-teal-500/50 hover:bg-slate-800",
                        chosen !== null && isRight && "border-emerald-500/60 bg-emerald-500/10 text-emerald-200",
                        chosen !== null && isChosen && !isRight && "border-rose-500/60 bg-rose-500/10 text-rose-200",
                        chosen !== null && !isRight && !isChosen && "border-slate-800 text-slate-500"
                      )}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
              {chosen !== null && (
                <p className={cn("mt-3 text-sm", chosen === q.a ? "text-emerald-300" : "text-rose-300")}>
                  {chosen === q.a ? "✅ " : "❌ "}
                  <span className="text-slate-300">{q.exp}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
