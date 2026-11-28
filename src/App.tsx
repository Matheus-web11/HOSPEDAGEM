import type { ReactNode } from "react";
import Architecture from "./components/Architecture";
import Concepts from "./components/Concepts";
import DoublePointer from "./components/DoublePointer";
import FileExplorer from "./components/FileExplorer";
import Simulator from "./components/Simulator";
import Pitfalls from "./components/Pitfalls";
import Quiz from "./components/Quiz";

const nav = [
  { id: "arquitetura", label: "Arquitetura" },
  { id: "conceitos", label: "Conceitos" },
  { id: "arquivos", label: "Arquivo a arquivo" },
  { id: "simulador", label: "Simulador" },
  { id: "atencao", label: "Pontos de atenção" },
  { id: "quiz", label: "Quiz" },
];

function Section({
  id,
  kicker,
  title,
  subtitle,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 py-16">
      <div className="mb-8 max-w-3xl">
        <div className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-teal-400">{kicker}</div>
        <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">{title}</h2>
        <p className="mt-3 text-slate-400">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-[#070b16] text-slate-200 selection:bg-teal-500/30">
      {/* Fundo decorativo */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-teal-500/10 blur-3xl" />
        <div className="absolute -right-40 top-1/3 h-[30rem] w-[30rem] rounded-full bg-violet-600/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#070b16]/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-3">
          <a href="#topo" className="flex items-center gap-2 font-mono text-sm font-bold text-white">
            <span className="rounded-md bg-gradient-to-br from-teal-400 to-emerald-500 px-1.5 py-0.5 text-slate-950">C</span>
            banco.c explicado
          </a>
          <nav className="ml-auto hidden gap-1 md:flex">
            {nav.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className="rounded-lg px-3 py-1.5 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                {n.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="topo" className="relative mx-auto max-w-7xl px-5">
        {/* Hero */}
        <section className="grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs text-teal-300">
              🏦 Listas encadeadas · Ponteiros · Encapsulamento em C
            </div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white md:text-6xl">
              Um banco inteiro em C,{" "}
              <span className="bg-gradient-to-r from-teal-300 via-emerald-300 to-sky-300 bg-clip-text text-transparent">
                explicado com analogias
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-400">
              3 bibliotecas, 2 sources e 1 main. Vamos abrir cada arquivo, entender cada função e ver a memória
              mudando passo a passo, como num filme.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#arquivos"
                className="rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-5 py-3 font-semibold text-slate-950 shadow-lg shadow-teal-500/20 transition hover:brightness-110"
              >
                Começar pelos arquivos →
              </a>
              <a
                href="#simulador"
                className="rounded-xl border border-slate-600 px-5 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
              >
                ▶ Ver a execução
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-2xl border border-slate-700/60 bg-slate-900/70 p-6 shadow-2xl">
              <div className="mb-4 font-mono text-xs text-slate-500">// a ideia em uma imagem</div>
              <div className="flex flex-wrap items-start gap-2 font-mono text-xs">
                <div className="mt-3 rounded border border-sky-400/50 bg-sky-500/10 px-2 py-1 text-sky-300">lista_Contas</div>
                <span className="mt-4 text-slate-500">→</span>
                {[
                  { n: 1023, ops: ["CRIACAO", "TRANSF -5000", "SAQUE -3000"] },
                  { n: 521, ops: ["CRIACAO", "DEPOSITO +1000", "TRANSF +5000"] },
                ].map((c) => (
                  <div key={c.n} className="flex items-start gap-2">
                    <div className="w-36 rounded-lg border-2 border-teal-400/60 bg-teal-500/5 p-2">
                      <div className="text-teal-300">conta {c.n}</div>
                      <div className="mt-2 space-y-1">
                        {c.ops.map((o, i) => (
                          <div key={i}>
                            <div className="rounded border border-slate-600 bg-slate-800/80 px-1.5 py-0.5 text-[10px] text-slate-300">{o}</div>
                            {i < c.ops.length - 1 && <div className="text-center text-[9px] text-slate-600">↓</div>}
                          </div>
                        ))}
                      </div>
                    </div>
                    <span className="mt-4 text-slate-500">→</span>
                  </div>
                ))}
                <span className="mt-3 rounded bg-slate-800 px-2 py-1 text-slate-400">NULL</span>
              </div>
              <p className="mt-5 text-sm text-slate-400">
                💡 Um <b className="text-slate-200">fichário de clientes</b> (lista de contas) em que cada ficha tem uma{" "}
                <b className="text-slate-200">bobina de recibos</b> grampeada (lista de operações). Uma lista de listas.
              </p>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {[
                ["3", "bibliotecas .h"],
                ["2", "sources .c"],
                ["1", "main"],
              ].map(([n, l]) => (
                <div key={l} className="rounded-xl border border-slate-700/60 bg-slate-900/60 py-3">
                  <div className="text-2xl font-bold text-teal-300">{n}</div>
                  <div className="text-xs text-slate-400">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Section
          id="arquitetura"
          kicker="01 · visão geral"
          title="Quem conversa com quem"
          subtitle="Antes de abrir qualquer função, entenda o mapa: cada arquivo tem um papel, e cada um só conhece o necessário dos outros."
        >
          <Architecture />
        </Section>

        <Section
          id="conceitos"
          kicker="02 · fundamentos"
          title="10 conceitos que tornam tudo claro"
          subtitle="Clique em cada cartão para ver a analogia. Com eles, qualquer linha do código fica fácil de ler."
        >
          <Concepts />
          <div className="mt-10">
            <h3 className="mb-2 text-xl font-bold text-white">🔬 Experimente: por que ponteiro duplo?</h3>
            <p className="mb-4 text-sm text-slate-400">
              O conceito que mais confunde neste código. Troque o tipo do parâmetro e clique em inserir.
            </p>
            <DoublePointer />
          </div>
        </Section>

        <Section
          id="arquivos"
          kicker="03 · arquivo a arquivo"
          title="Cada implementação, explicada"
          subtitle="Escolha um arquivo à esquerda. Cada bloco traz o trecho de código, o que ele faz, uma analogia, o passo a passo e os cuidados."
        >
          <FileExplorer />
        </Section>

        <Section
          id="simulador"
          kicker="04 · execução"
          title="A main rodando, passo a passo"
          subtitle="Avance linha por linha e acompanhe a lista de contas, o histórico de cada uma e a saída colorida do terminal, exatamente como o programa real imprime."
        >
          <Simulator />
        </Section>

        <Section
          id="atencao"
          kicker="05 · revisão de código"
          title="Pontos fortes e pontos de atenção"
          subtitle="O código está bem estruturado. Abaixo estão os acertos e alguns detalhes que valem citar na apresentação, com sugestões de correção."
        >
          <Pitfalls />
        </Section>

        <Section
          id="quiz"
          kicker="06 · fixação"
          title="Teste seu entendimento"
          subtitle="Perguntas rápidas que costumam aparecer em apresentações e provas sobre este tipo de código."
        >
          <Quiz />
        </Section>

        <footer className="border-t border-slate-800 py-10 text-center text-sm text-slate-500">
          Feito para apresentar <span className="font-mono text-slate-300">banco.c · contaBancaria.c · operacoes.c</span> com
          clareza e analogias. 🏦
        </footer>
      </main>
    </div>
  );
}
