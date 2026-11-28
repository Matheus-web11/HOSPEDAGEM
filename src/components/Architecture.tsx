function Box({
  name,
  role,
  desc,
  color,
  emoji,
}: {
  name: string;
  role: string;
  desc: string;
  color: string;
  emoji: string;
}) {
  return (
    <div className={`rounded-xl border-2 ${color} bg-slate-900/80 p-4`}>
      <div className="flex items-center gap-2">
        <span className="text-xl">{emoji}</span>
        <span className="font-mono text-sm font-bold text-white">{name}</span>
      </div>
      <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">{role}</div>
      <p className="mt-1 text-sm text-slate-300">{desc}</p>
    </div>
  );
}

function Arrow({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center py-1">
      <div className="h-5 w-px bg-gradient-to-b from-slate-500 to-teal-400" />
      <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-0.5 font-mono text-[11px] text-slate-400">
        {label}
      </span>
      <div className="h-5 w-px bg-gradient-to-b from-teal-400 to-slate-500" />
      <span className="-mt-1 text-teal-400">▼</span>
    </div>
  );
}

export default function Architecture() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="rounded-2xl border border-slate-700/60 bg-slate-950/50 p-6">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_200px]">
          <div>
            <Box
              emoji="🎬"
              name="banco.c"
              role="Diretor do filme"
              desc="Só conhece a interface de contaBancaria.h. Decide a ordem das ações."
              color="border-emerald-500/50"
            />
            <Arrow label='#include "contaBancaria.h"' />
            <div className="grid gap-3 sm:grid-cols-2">
              <Box
                emoji="🏦"
                name="contaBancaria.h"
                role="Balcão de atendimento"
                desc="O que pode ser pedido."
                color="border-violet-500/50"
              />
              <Box
                emoji="💳"
                name="contaBancaria.c"
                role="Atendente + fichário"
                desc="Lista de contas e regras de negócio."
                color="border-sky-500/50"
              />
            </div>
            <Arrow label='#include "operacoes.h"' />
            <div className="grid gap-3 sm:grid-cols-2">
              <Box
                emoji="📜"
                name="operacoes.h"
                role="Formulário do recibo"
                desc="Tipos de evento e funções do log."
                color="border-violet-500/50"
              />
              <Box
                emoji="🧾"
                name="operacoes.c"
                role="Bobina de recibos"
                desc="Lista de operações de cada conta."
                color="border-sky-500/50"
              />
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex-1 rounded-xl border-2 border-dashed border-pink-500/50 bg-pink-500/5 p-4">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎨</span>
                <span className="font-mono text-sm font-bold text-white">ec_rgb_colors.h</span>
              </div>
              <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Estojo de canetas</div>
              <p className="mt-2 text-sm text-slate-300">
                Usada por <b>todos</b>: a main, contaBancaria.c e operacoes.c chamam <code className="text-pink-300">ec_imprimirCor</code> para
                escrever colorido no terminal.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[11px]">
                <span className="rounded bg-slate-800 px-1.5 text-slate-100">W</span>
                <span className="rounded bg-slate-800 px-1.5 text-red-400">R</span>
                <span className="rounded bg-slate-800 px-1.5 text-green-400">G</span>
                <span className="rounded bg-slate-800 px-1.5 text-yellow-300">Y</span>
                <span className="rounded bg-slate-800 px-1.5 text-orange-400">O</span>
                <span className="rounded bg-slate-800 px-1.5 text-fuchsia-400">MAG</span>
                <span className="rounded bg-slate-800 px-1.5 text-amber-400">OURO</span>
                <span className="rounded bg-slate-800 px-1.5 text-rose-300">RB</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5">
          <h4 className="mb-2 font-semibold text-white">🧱 Por que dividir em vários arquivos?</h4>
          <p className="text-sm leading-relaxed text-slate-300">
            Cada módulo tem <b>uma responsabilidade</b>: a main orquestra, contaBancaria cuida das contas e regras, operacoes cuida
            do histórico, ec_rgb_colors cuida da aparência. Se amanhã o extrato precisar ir para um arquivo em vez da tela, só
            operacoes.c muda.
          </p>
          <div className="mt-3 rounded-lg bg-amber-400/10 p-3 text-sm text-amber-100">
            💡 É como um banco de verdade: o cliente fala com o atendente, o atendente usa o livro-caixa, e ninguém precisa
            saber como o outro trabalha por dentro.
          </div>
        </div>

        <div className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5">
          <h4 className="mb-3 font-semibold text-white">⚙️ Como vira um executável</h4>
          <ol className="space-y-2 text-sm text-slate-300">
            <li><b className="text-teal-300">1. Pré-processador:</b> cola o conteúdo dos .h no lugar dos #include e troca os #define.</li>
            <li><b className="text-teal-300">2. Compilação:</b> cada .c vira um .o separado (só precisa dos protótipos).</li>
            <li><b className="text-teal-300">3. Linkagem:</b> junta os .o, ligando cada chamada à função real.</li>
          </ol>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-black p-3 font-mono text-xs text-emerald-300">
gcc banco.c contaBancaria.c operacoes.c ec_rgb_colors.c -o banco{"\n"}./banco
          </pre>
          <p className="mt-2 text-xs text-slate-400">
            💡 Cada .c é um capítulo escrito por um autor diferente; o linker é a gráfica que encaderna tudo num livro só.
          </p>
        </div>
      </div>
    </div>
  );
}
