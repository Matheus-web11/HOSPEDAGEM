import { useState } from "react";
import { cn } from "../utils/cn";
import CodeBlock from "./CodeBlock";

interface Pitfall {
  nivel: "alto" | "medio" | "baixo";
  titulo: string;
  onde: string;
  problema: string;
  analogia: string;
  correcao: string;
}

const items: Pitfall[] = [
  {
    nivel: "alto",
    titulo: "Pequeno vazamento quando cb_inserir falha",
    onde: "banco.c → free(nova_conta)",
    problema:
      "cb_criar já alocou um nó de CRIACAO pendurado em inicio_log. Dar free só na conta deixa esse nó perdido. A main não consegue liberar porque a struct é opaca.",
    analogia: "Jogar a ficha fora, mas deixar a bobina de recibos grampeada nela esquecida na mesa.",
    correcao: `// contaBancaria.h
void cb_destruir(struct ContaBancaria *conta);

// contaBancaria.c
void cb_destruir(struct ContaBancaria *conta)
{
    if (conta == NULL) return;
    liberar_operacoes(&conta->inicio_log, &conta->fim_log);
    free(conta);
}

// banco.c
if (cb_inserir(&lista_Contas, nova_conta) == 0)
    cb_destruir(nova_conta);`,
  },
  {
    nivel: "alto",
    titulo: "sprintf / strcpy sem limite de tamanho",
    onde: "cb_depositar, cb_sacar, cb_transferir, op_insere",
    problema:
      "observacao tem 70 bytes. Com valores muito grandes (ex.: 1e30) a frase passa do limite e escreve fora do vetor (buffer overflow).",
    analogia: "Tentar enfiar uma carta de 3 páginas num envelope pequeno: o papel rasga e invade o envelope vizinho.",
    correcao: `snprintf(observacao, TAM_OBSERVACAO, "Saldo insuficiente p/ sacar $%.2f", valor);

strncpy(nova_operacao->observacao, observacao, TAM_OBSERVACAO - 1);
nova_operacao->observacao[TAM_OBSERVACAO - 1] = '\\0';`,
  },
  {
    nivel: "medio",
    titulo: "Dado usado como string de formato",
    onde: "op_extrato → ec_imprimirCor(atual->observacao, \"Y\")",
    problema:
      "O primeiro argumento é interpretado como formato do printf. Se a observação tiver '%', ele tentará ler argumentos que não existem.",
    analogia: "Ler em voz alta um bilhete que contém comandos: o leitor obedece em vez de só ler.",
    correcao: `ec_imprimirCor("%s", "Y", atual->observacao);`,
  },
  {
    nivel: "medio",
    titulo: "float para dinheiro",
    onde: "struct ContaBancaria / struct Operacao",
    problema:
      "float tem ~7 dígitos de precisão e não representa exatamente valores como 0.10. Com muitas operações, centavos podem aparecer ou sumir.",
    analogia: "Medir ouro com uma régua escolar: para coisas grandes serve, mas os miligramas se perdem.",
    correcao: `// guardar em centavos, como inteiro
long long saldo_centavos;   // R$ 100,00 → 10000`,
  },
  {
    nivel: "baixo",
    titulo: "Lista vazia tratada como erro",
    onde: "cb_buscar e cb_imprimir_todasContas",
    problema:
      "Uma lista vazia é um estado válido (ex.: depois de excluir todas). Imprimir 'Erro na inicializacao' confunde quem lê.",
    analogia: "O atendente gritar 'ERRO!' só porque o fichário está vazio no primeiro dia da agência.",
    correcao: `if (lista == NULL)
    return NULL;   // simplesmente não encontrou`,
  },
  {
    nivel: "baixo",
    titulo: "Buffers no limite e tipo NAO_DEF",
    onde: "op_extrato → char textoOp[15], cor[4]",
    problema:
      "'**observacao**' ocupa exatamente 15 bytes e 'MAG' exatamente 4. Se um nó tiver tipo NAO_DEF, textoOp é impresso sem ter sido inicializado.",
    analogia: "Uma mala que fecha só se sentar em cima: hoje funciona, amanhã com uma camiseta a mais estoura.",
    correcao: `char textoOp[20] = "INDEFINIDO", cor[8] = "W";
// ou usar switch(tipo) com default:`,
  },
  {
    nivel: "baixo",
    titulo: "Transferência para a mesma conta",
    onde: "cb_transferir",
    problema: "origem == destino não é bloqueado: gera dois registros na mesma conta, com saldo final igual.",
    analogia: "Tirar dinheiro do bolso esquerdo e pôr no direito – e ainda emitir dois recibos.",
    correcao: `if (origem == destino) {
    ec_imprimirCor("Origem e destino iguais!\\n", "Y");
    return 0;
}`,
  },
  {
    nivel: "baixo",
    titulo: "Detalhes de estilo",
    onde: "cb_excluir / main / protótipos",
    problema:
      "'atual = NULL' após free não tem efeito (variável local). A main não tem 'return 0;' (válido em C99, mas explícito é melhor). O protótipo usa pp_conta e a implementação cabeca_lista: nomes diferentes para o mesmo parâmetro.",
    analogia: "Apagar a luz de um quarto que vai ser demolido: não faz mal, mas não muda nada.",
    correcao: `int cb_excluir(struct ContaBancaria **pp_lista, int num); // mesmo nome nos dois lugares
...
return 0; // no fim da main`,
  },
];

const nivelCls = {
  alto: "bg-rose-500/15 text-rose-300 border-rose-500/40",
  medio: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  baixo: "bg-sky-500/15 text-sky-300 border-sky-500/40",
};

export default function Pitfalls() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
        <h4 className="mb-2 font-semibold text-emerald-300">✅ O que o código faz MUITO bem</h4>
        <ul className="grid gap-2 text-sm text-slate-300 md:grid-cols-2">
          <li>• Encapsulamento real com tipos opacos.</li>
          <li>• Uso correto de ponteiro duplo para alterar a cabeça da lista.</li>
          <li>• Inserção O(1) no log graças ao ponteiro de fim.</li>
          <li>• Verificação de NULL em quase todas as funções (programação defensiva).</li>
          <li>• Histórico auditável: saldo antes/depois e registro até das tentativas que falharam.</li>
          <li>• Ordem correta de liberação: primeiro filhos (operações), depois pai (conta).</li>
          <li>• Salvar o próximo antes do free ao percorrer a lista.</li>
          <li>• Transferência registrada nas duas pontas (partida dobrada).</li>
        </ul>
      </div>

      <div className="space-y-3">
        {items.map((it, i) => {
          const on = open === i;
          return (
            <div key={i} className={cn("overflow-hidden rounded-2xl border bg-slate-900/60", on ? "border-slate-600" : "border-slate-700/60")}>
              <button onClick={() => setOpen(on ? null : i)} className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-left">
                <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase", nivelCls[it.nivel])}>
                  {it.nivel === "medio" ? "médio" : it.nivel}
                </span>
                <span className="flex-1 font-semibold text-slate-100">{it.titulo}</span>
                <span className="font-mono text-xs text-slate-500">{it.onde}</span>
              </button>
              {on && (
                <div className="grid gap-4 px-5 pb-5 lg:grid-cols-2">
                  <div className="space-y-3">
                    <p className="text-sm leading-relaxed text-slate-300">{it.problema}</p>
                    <div className="rounded-lg bg-amber-400/10 p-3 text-sm text-amber-100">💡 {it.analogia}</div>
                  </div>
                  <div>
                    <div className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-300">Sugestão de correção</div>
                    <CodeBlock code={it.correcao} showLineNumbers={false} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
