// Reprodução em TypeScript do comportamento exato do programa em C,
// usada para o simulador passo a passo.

export type Cor = "W" | "R" | "G" | "Y" | "O" | "MAG" | "OURO" | "RB" | "PLAIN";

export interface Seg {
  text: string;
  color: Cor;
}

export type TipoOp = "CRIACAO" | "DEPOSITO" | "SAQUE" | "TRANSFERENCIA" | "OBSERVACAO" | "EXCLUSAO";

export interface Op {
  tipo: TipoOp;
  valor: number;
  saldo_antes: number;
  saldo_depois: number;
  outraConta: number;
  observacao: string;
}

export interface Conta {
  numero: number;
  saldo: number;
  ops: Op[];
}

export interface State {
  lista: Conta[]; // na ordem dos ponteiros prox (cabeça primeiro)
  solta: Conta | null; // nova_conta ainda não inserida
  out: Seg[];
  liberadas: string[]; // mensagens de free
}

const LINHA = "─".repeat(119) + "\n";
const HEADER =
  "EVENTO          SALDO ANTERIOR         VALOR   SALDO ATUAL    OBSERVAÇÃO                                               \n";

const f2 = (n: number) => (Object.is(n, -0) ? 0 : n).toFixed(2);
const p14 = (n: number) => f2(n).padStart(14);

export class Sim {
  s: State = { lista: [], solta: null, out: [], liberadas: [] };

  print(text: string, color: Cor) {
    this.s.out.push({ text, color });
  }

  op_insere(c: Conta, tipo: TipoOp, valor: number, antes: number, depois: number, outra: number, obs: string | null) {
    c.ops.push({
      tipo,
      valor,
      saldo_antes: antes,
      saldo_depois: depois,
      outraConta: outra > 0 ? outra : 0,
      observacao: tipo === "OBSERVACAO" && obs ? obs : "",
    });
  }

  cb_criar(num: number, saldo: number): Conta {
    const c: Conta = { numero: num, saldo, ops: [] };
    this.op_insere(c, "CRIACAO", saldo, 0, saldo, -1, null);
    this.s.solta = c;
    return c;
  }

  cb_inserir(c: Conta): number {
    if (this.s.lista.some((x) => x.numero === c.numero)) {
      this.print(`já existe uma conta com o número ${c.numero}!\n`, "R");
      return 0;
    }
    this.s.lista.unshift(c);
    this.s.solta = null;
    return 1;
  }

  cb_buscar(num: number): Conta | null {
    if (this.s.lista.length === 0) {
      this.print("Erro na inicializacao da lista.\n", "PLAIN");
      return null;
    }
    return this.s.lista.find((c) => c.numero === num) ?? null;
  }

  cb_depositar(c: Conta | null, valor: number): number {
    if (!c) {
      this.print("Conta não inicializada!\n", "R");
      return 0;
    }
    if (valor <= 0) {
      const obs = `Valor a depositar deve ser positivo! $${f2(valor)}`;
      this.print(obs + "\n", "Y");
      this.op_insere(c, "OBSERVACAO", valor, c.saldo, c.saldo, -1, obs);
      return 0;
    }
    this.op_insere(c, "DEPOSITO", valor, c.saldo, c.saldo + valor, -1, null);
    c.saldo += valor;
    return 1;
  }

  cb_sacar(c: Conta | null, valor: number): number {
    if (!c) {
      this.print("Conta não inicializada!\n", "R");
      return 0;
    }
    if (valor <= 0) {
      const obs = `Valor a sacar deve ser positivo $${f2(valor)}`;
      this.print(obs + "\n", "Y");
      this.op_insere(c, "OBSERVACAO", -valor, c.saldo, c.saldo, -1, obs);
      return 0;
    }
    if (c.saldo - valor < 0) {
      const obs = `Saldo insuficiente p/ sacar $${f2(valor)}`;
      this.print(obs + "\n", "Y");
      this.op_insere(c, "OBSERVACAO", -valor, c.saldo, c.saldo, -1, obs);
      return 0;
    }
    this.op_insere(c, "SAQUE", -valor, c.saldo, c.saldo - valor, -1, null);
    c.saldo -= valor;
    return 1;
  }

  cb_transferir(o: Conta | null, d: Conta | null, valor: number): number {
    if (!o) {
      this.print("A conta de origem da transferência não foi informada!\n", "Y");
      return 0;
    }
    if (!d) {
      this.print("A conta de destino da transferência não foi informada!\n", "Y");
      return 0;
    }
    if (valor <= 0 || o.saldo - valor < 0) {
      const obs =
        valor <= 0
          ? `Valor transferir $${f2(valor)} deve ser positivo ${o.numero} >>>> ${d.numero}`
          : `Saldo insuficiente p/ transferir $${f2(valor)} ${o.numero} >>>> ${d.numero}`;
      this.print(obs + "\n", "Y");
      this.op_insere(o, "OBSERVACAO", -valor, o.saldo, o.saldo, d.numero, obs);
      this.op_insere(d, "OBSERVACAO", valor, d.saldo, d.saldo, o.numero, obs);
      return 0;
    }
    this.op_insere(o, "TRANSFERENCIA", -valor, o.saldo, o.saldo - valor, d.numero, null);
    this.op_insere(d, "TRANSFERENCIA", valor, d.saldo, d.saldo + valor, o.numero, null);
    o.saldo -= valor;
    d.saldo += valor;
    return 1;
  }

  cb_imprimir(c: Conta) {
    this.print(`numero: ${c.numero}\tsaldo: ${f2(c.saldo)}\n`, "G");
  }

  cb_imprimir_todasContas() {
    if (this.s.lista.length === 0) {
      this.print("Erro no processo e referenciar a lista.\n", "PLAIN");
      return;
    }
    this.s.lista.forEach((c) => this.cb_imprimir(c));
  }

  op_extrato(c: Conta, observacoes: boolean) {
    this.print(
      `\n\nEXTRATO da conta de número ${c.numero} (${observacoes ? "COM" : "SEM"} Observações extras)\n`,
      "OURO"
    );
    this.print(LINHA, "W");
    this.print(HEADER, "RB");
    this.print(LINHA, "W");
    const nomes: Record<TipoOp, [string, Cor]> = {
      CRIACAO: ["CRIACAO", "W"],
      DEPOSITO: ["DEPOSITO", "G"],
      SAQUE: ["SAQUE", "R"],
      TRANSFERENCIA: ["TRANSFERENCIA", "O"],
      EXCLUSAO: ["EXCLUSAO", "MAG"],
      OBSERVACAO: ["**observacao**", "Y"],
    };
    for (const op of c.ops) {
      if (!observacoes && op.tipo === "OBSERVACAO") continue;
      const [nome, cor0] = nomes[op.tipo];
      this.print(nome.padEnd(16), cor0);
      let cor: Cor = "W";
      if (op.tipo === "OBSERVACAO") cor = "Y";
      else if (op.tipo === "TRANSFERENCIA") cor = "O";
      else if (op.valor < 0) cor = "R";
      this.print(p14(op.saldo_antes), "W");
      this.print(p14(op.valor), cor);
      this.print(p14(op.saldo_depois) + "    ", "W");
      if (op.tipo === "TRANSFERENCIA") {
        this.print(`${c.numero} `, "MAG");
        this.print(op.valor < 0 ? ">>>> " : "<<<< ", "W");
        this.print(`${op.outraConta} `, "O");
      }
      if (op.tipo === "OBSERVACAO") this.print(op.observacao, "Y");
      this.print("\n", "W");
    }
    this.print(LINHA, "W");
  }

  cb_excluir(num: number): number {
    const idx = this.s.lista.findIndex((c) => c.numero === num);
    if (idx < 0) {
      this.print("Conta nao encontrada para exclusao.\n", "PLAIN");
      return 0;
    }
    const c = this.s.lista[idx];
    this.op_insere(c, "EXCLUSAO", 0, c.saldo, 0, -1, null);
    this.op_extrato(c, true);
    this.op_extrato(c, false);
    this.s.lista.splice(idx, 1);
    this.s.liberadas.push(
      `free: ${c.ops.length} operações + conta ${num} (${idx === 0 ? "era a cabeça → *cabeca_lista = atual->prox" : "estava no meio/fim → anterior->prox = atual->prox"})`
    );
    return 1;
  }

  cb_excluirLista() {
    for (const c of this.s.lista) {
      this.s.liberadas.push(`free: ${c.ops.length} operação(ões) + conta ${c.numero} (cb_excluirLista)`);
    }
    this.s.lista = [];
  }

  snapshot(): State {
    return JSON.parse(JSON.stringify(this.s));
  }
}

export interface Step {
  lines: number[];
  titulo: string;
  explicacao: string;
  analogia: string;
  run: (sim: Sim) => void;
  state?: State;
  outStart?: number;
}

const steps: Step[] = [
  {
    lines: [8, 9],
    titulo: "Declarando as variáveis",
    explicacao:
      "lista_Contas = NULL significa 'lista vazia'. nova_conta também começa sem apontar para nada. Ainda não existe nenhuma conta na memória.",
    analogia: "O fichário está vazio e a placa 'INÍCIO' não aponta para ficha nenhuma.",
    run: () => {},
  },
  {
    lines: [12],
    titulo: "cb_criar(521, 100)",
    explicacao:
      "malloc reserva uma conta no heap; o histórico é iniciado vazio e recebe o registro CRIACAO (0 → 100). A conta existe, mas ainda está SOLTA: lista_Contas continua NULL.",
    analogia: "A ficha 521 foi impressa e está na mão do atendente, fora do fichário.",
    run: (s) => s.cb_criar(521, 100),
  },
  {
    lines: [13, 14, 15, 16],
    titulo: "cb_inserir(&lista_Contas, nova_conta)",
    explicacao:
      "Não há número repetido. nova_conta->prox = NULL (antiga cabeça) e *pp_lista = nova_conta. Agora lista_Contas da main aponta para a conta 521. Retorna 1, então o free não é executado.",
    analogia: "A ficha 521 entra no fichário e vira a primeira.",
    run: (s) => s.cb_inserir(s.s.solta!),
  },
  {
    lines: [18],
    titulo: "cb_criar(1023, 30000)",
    explicacao: "Mesma receita: nasce a conta 1023 com o registro CRIACAO (0 → 30000).",
    analogia: "Uma nova ficha é impressa.",
    run: (s) => s.cb_criar(1023, 30000),
  },
  {
    lines: [19, 20, 21, 22],
    titulo: "Inserindo a 1023 NO INÍCIO",
    explicacao:
      "1023->prox = 521 e lista_Contas = 1023. Repare que a mais nova fica na frente: a lista agora é 1023 → 521 → NULL.",
    analogia: "A ficha nova vai para a frente do fichário, segurando a mão da 521.",
    run: (s) => s.cb_inserir(s.s.solta!),
  },
  {
    lines: [23],
    titulo: "Depósito de 1000 na 521",
    explicacao:
      "cb_buscar percorre 1023 (não é) → 521 (achou!). cb_depositar registra DEPOSITO (100 → 1100) e só depois atualiza o saldo.",
    analogia: "O atendente folheia o fichário, acha a 521 e guarda R$ 1000 no envelope dela.",
    run: (s) => s.cb_depositar(s.cb_buscar(521), 1000),
  },
  {
    lines: [25],
    titulo: "Transferência de 5000: 1023 → 521",
    explicacao:
      "Validações OK. São criados DOIS registros: na 1023, TRANSFERENCIA -5000 (30000 → 25000) com outraConta = 521; na 521, TRANSFERENCIA +5000 (1100 → 6100) com outraConta = 1023.",
    analogia: "Recibo em duas vias: um para quem enviou, outro para quem recebeu.",
    run: (s) => s.cb_transferir(s.cb_buscar(1023), s.cb_buscar(521), 5000),
  },
  {
    lines: [26, 27, 28, 29],
    titulo: "Transferência de -100 (teste de erro)",
    explicacao:
      "valor <= 0 → monta a mensagem com sprintf, imprime em amarelo e grava OBSERVACAO nas duas contas, sem mexer nos saldos. Retorna 0, então a main imprime em vermelho 'não foi possível efetuar a transferência!'.",
    analogia: "O caixa recusa o envelope com valor negativo, mas anota a tentativa no livro das duas contas.",
    run: (s) => {
      if (s.cb_transferir(s.cb_buscar(1023), s.cb_buscar(521), -100) === 0)
        s.print("\nnão foi possível efetuar a transferência!\n\n", "R");
    },
  },
  {
    lines: [30],
    titulo: "Saque de 3000 da 1023",
    explicacao: "Saldo 25000 é suficiente. Registra SAQUE com valor NEGATIVO (-3000): 25000 → 22000.",
    analogia: "O caixa eletrônico confere o saldo e libera as notas.",
    run: (s) => s.cb_sacar(s.cb_buscar(1023), 3000),
  },
  {
    lines: [31],
    titulo: "Depósito de 12000 na 521",
    explicacao: "DEPOSITO: 6100 → 18100.",
    analogia: "Mais um envelope guardado na ficha 521.",
    run: (s) => s.cb_depositar(s.cb_buscar(521), 12000),
  },
  {
    lines: [32],
    titulo: "cb_imprimir_todasContas",
    explicacao:
      "Percorre a lista na ordem dos ponteiros (1023 primeiro, depois 521) e imprime cada uma em verde.",
    analogia: "O gerente lê as fichas na ordem em que estão no fichário.",
    run: (s) => s.cb_imprimir_todasContas(),
  },
  {
    lines: [34],
    titulo: "cb_criar(1, 1)",
    explicacao: "Nasce a conta 1 com saldo 1.",
    analogia: "Uma fichinha nova.",
    run: (s) => s.cb_criar(1, 1),
  },
  {
    lines: [35, 36, 37, 38],
    titulo: "Inserindo a conta 1",
    explicacao: "Vai para o início: 1 → 1023 → 521 → NULL. Agora a 1023 está no MEIO da lista.",
    analogia: "A ficha 1 passa à frente de todas.",
    run: (s) => s.cb_inserir(s.s.solta!),
  },
  {
    lines: [40],
    titulo: "cb_excluir(&lista_Contas, 1023)",
    explicacao:
      "Busca com anterior/atual: anterior = conta 1, atual = 1023. Como anterior != NULL, faz conta1->prox = 521. Registra EXCLUSAO (22000 → 0), imprime o extrato COM e SEM observações, libera as operações e depois a conta.",
    analogia: "A ficha 1 solta a mão da 1023 e segura a da 521. A 1023 recebe o extrato final e vai para o triturador.",
    run: (s) => s.cb_excluir(1023),
  },
  {
    lines: [41],
    titulo: "cb_excluir(&lista_Contas, 521)",
    explicacao:
      "Agora a lista é 1 → 521. anterior = conta 1, atual = 521 (último). conta1->prox = NULL. Imprime os dois extratos da 521 e libera tudo.",
    analogia: "A última ficha sai; a ficha 1 fica sozinha no fichário.",
    run: (s) => s.cb_excluir(521),
  },
  {
    lines: [43],
    titulo: "cb_excluirLista(&lista_Contas)",
    explicacao:
      "Libera o que sobrou (a conta 1 e sua operação de CRIACAO), sem imprimir extrato, e zera lista_Contas na main.",
    analogia: "Fechamento da agência: tudo que restou é destruído e a placa 'INÍCIO' é apagada.",
    run: (s) => s.cb_excluirLista(),
  },
  {
    lines: [44],
    titulo: "Fim da main",
    explicacao:
      "Toda a memória alocada com malloc foi devolvida com free. O programa termina retornando 0 implicitamente.",
    analogia: "Luzes apagadas, nada esquecido em cima da mesa.",
    run: () => {},
  },
];

export function buildSteps(): Step[] {
  const sim = new Sim();
  return steps.map((st) => {
    const outStart = sim.s.out.length;
    st.run(sim);
    return { ...st, state: sim.snapshot(), outStart };
  });
}
