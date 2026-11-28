import { useState } from "react";
import { cn } from "../utils/cn";

interface Concept {
  emoji: string;
  title: string;
  texto: string;
  analogia: string;
  code?: string;
}

const concepts: Concept[] = [
  {
    emoji: "📄",
    title: ".h vs .c",
    texto: "O .h (header) declara O QUE existe: tipos e protótipos. O .c (source) implementa COMO funciona.",
    analogia: "O .h é o cardápio; o .c é a cozinha com as receitas.",
  },
  {
    emoji: "🚪",
    title: "Include guard",
    texto: "#ifndef/#define/#endif impedem que o mesmo header seja processado duas vezes, evitando redefinições.",
    analogia: "Porteiro com lista de convidados: quem já entrou não entra de novo.",
    code: "#ifndef X_H\n#define X_H\n...\n#endif",
  },
  {
    emoji: "🔒",
    title: "Tipo opaco",
    texto: "struct X; sem corpo no .h. Fora do .c ninguém acessa os campos, só guarda ponteiros. Isso é encapsulamento em C.",
    analogia: "Cofre lacrado: todos podem carregar, só o dono abre.",
    code: "struct ContaBancaria;   // .h\nconta->saldo  // ❌ erro na main",
  },
  {
    emoji: "🚂",
    title: "Lista encadeada",
    texto: "Cada nó guarda dados e um ponteiro prox para o próximo. O último aponta para NULL. Cresce sob demanda, sem tamanho fixo.",
    analogia: "Caça ao tesouro: cada pista diz onde está a próxima; a última diz 'fim'.",
    code: "[521|prox] → [1023|prox] → NULL",
  },
  {
    emoji: "📒",
    title: "Ponteiro duplo (**)",
    texto: "Para uma função alterar um ponteiro que pertence a quem chamou (ex.: a cabeça da lista na main), ela precisa receber o ENDEREÇO desse ponteiro.",
    analogia: "Dar o endereço da casa (*) deixa visitar; dar o caderno de endereços (**) deixa corrigir o endereço anotado.",
    code: "cb_inserir(&lista_Contas, c);\n// dentro: *pp_lista = c;",
  },
  {
    emoji: "🗄️",
    title: "malloc / free",
    texto: "malloc reserva memória no heap que sobrevive ao fim da função. free devolve. Todo malloc precisa de exatamente um free.",
    analogia: "Alugar um armário: você recebe a chave (ponteiro) e precisa devolvê-la quando acabar.",
    code: "p = malloc(sizeof(struct X));\n...\nfree(p);",
  },
  {
    emoji: "🗂️",
    title: "Lista de listas",
    texto: "Cada nó de conta carrega inicio_log e fim_log: a cabeça e a cauda de OUTRA lista, só com as operações dela.",
    analogia: "Fichário de clientes onde cada ficha tem uma bobina de recibos grampeada.",
  },
  {
    emoji: "↔️",
    title: "Inserir no início vs no fim",
    texto: "Contas: inserção no início (O(1), ordem invertida). Operações: inserção no fim usando o ponteiro fim (O(1), ordem cronológica).",
    analogia: "Furar a fila pela frente vs. acoplar vagão no final do trem com o dedo já no último vagão.",
  },
  {
    emoji: "✉️",
    title: "Função variádica (...)",
    texto: "Aceita quantidade variável de argumentos. Usa <stdarg.h> (va_list, va_start, vprintf, va_end).",
    analogia: "Envelope sanfonado: compartimentos fixos + quantos extras precisar.",
    code: 'ec_imprimirCor("%d %.2f", "G", n, s);',
  },
  {
    emoji: "✅",
    title: "Retorno 1 / 0",
    texto: "Em C clássico não há bool: as funções retornam 1 para sucesso e 0 para falha, e quem chama decide como reagir.",
    analogia: "Maquininha de cartão: APROVADO ou NEGADO.",
  },
];

export default function Concepts() {
  const [flipped, setFlipped] = useState<number | null>(null);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {concepts.map((c, i) => {
        const on = flipped === i;
        return (
          <button
            key={c.title}
            onClick={() => setFlipped(on ? null : i)}
            className={cn(
              "group flex min-h-[15rem] flex-col rounded-2xl border p-4 text-left transition",
              on
                ? "border-amber-400/50 bg-gradient-to-br from-amber-500/15 to-slate-900"
                : "border-slate-700/60 bg-slate-900/60 hover:-translate-y-0.5 hover:border-teal-500/40"
            )}
          >
            <div className="mb-2 flex items-center gap-2">
              <span className="text-2xl">{c.emoji}</span>
              <span className="font-semibold text-white">{c.title}</span>
            </div>
            {!on ? (
              <>
                <p className="text-sm leading-relaxed text-slate-300">{c.texto}</p>
                {c.code && (
                  <pre className="mt-3 overflow-x-auto rounded-lg bg-black/60 p-2 font-mono text-[11px] text-teal-200">{c.code}</pre>
                )}
                <span className="mt-auto pt-3 text-xs text-teal-400 group-hover:underline">ver analogia →</span>
              </>
            ) : (
              <>
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">💡 Analogia</div>
                <p className="mt-2 text-base leading-relaxed text-amber-50">{c.analogia}</p>
                <span className="mt-auto pt-3 text-xs text-amber-300">← voltar</span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
