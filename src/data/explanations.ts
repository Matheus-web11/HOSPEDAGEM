import { bancoC, contaBancariaC, contaBancariaH, ecRgbColorsH, operacoesC, operacoesH } from "./sources";

export interface Section {
  id: string;
  title: string;
  code: string;
  resumo: string;
  analogia: string;
  passos?: string[];
  atencao?: string[];
}

export interface FileInfo {
  id: string;
  filename: string;
  kind: "header" | "source" | "main";
  emoji: string;
  papel: string;
  analogiaGeral: string;
  fullCode: string;
  sections: Section[];
}

export const files: FileInfo[] = [
  /* ============================ operacoes.h ============================ */
  {
    id: "operacoes-h",
    filename: "operacoes.h",
    kind: "header",
    emoji: "📜",
    papel:
      "Declara o 'contrato' do módulo de operações: quais tipos de evento existem (enum), que existe uma struct Operacao (sem mostrar o que tem dentro) e quais funções qualquer outro arquivo pode chamar para registrar, imprimir e apagar o histórico de uma conta.",
    analogiaGeral:
      "É o cardápio de um restaurante. Ele diz QUAIS pratos existem (funções) e o que você precisa informar para pedir (parâmetros), mas não mostra a receita nem a cozinha. A receita fica no operacoes.c.",
    fullCode: operacoesH,
    sections: [
      {
        id: "guard",
        title: "Include guard (#ifndef / #define / #endif)",
        code: `#ifndef OPERACOES_H\n#define OPERACOES_H\n  ...\n#endif`,
        resumo:
          "Impede que o conteúdo do header seja incluído duas vezes na mesma unidade de compilação. Na primeira vez, OPERACOES_H não existe → o compilador define e lê tudo. Da segunda vez em diante, OPERACOES_H já existe → tudo é pulado.",
        analogia:
          "É a lista de convidados na portaria de uma festa: na primeira vez que 'OPERACOES_H' chega, o porteiro anota o nome e deixa entrar. Se tentar entrar de novo, ele olha a lista e diz: 'você já está aqui dentro'. Sem isso, o compilador reclamaria de 'redefinição de enum TipoOperacao'.",
        passos: [
          "#ifndef OPERACOES_H → 'se NÃO estiver definido OPERACOES_H...'",
          "#define OPERACOES_H → '...defina agora (anota na lista)'",
          "Todo o conteúdo do header é processado.",
          "#endif → fecha o bloco condicional.",
        ],
      },
      {
        id: "define",
        title: "#define TAM_OBSERVACAO 70",
        code: `#define TAM_OBSERVACAO 70`,
        resumo:
          "Cria uma constante simbólica. Antes de compilar, o pré-processador troca toda ocorrência de TAM_OBSERVACAO por 70. É usada como tamanho do vetor de texto das observações.",
        analogia:
          "É como combinar com a equipe: 'quando eu falar TAMANHO-PADRÃO, entenda 70 cm'. Se um dia mudar para 100, você altera em um único lugar e todo mundo passa a usar o novo valor.",
        atencao: [
          "Como é um vetor de char, cabem no máximo 69 letras + o caractere '\\0' que marca o fim da string.",
        ],
      },
      {
        id: "enum",
        title: "enum TipoOperacao",
        code: `enum TipoOperacao\n{\n    NAO_DEF,        // 0\n    CRIACAO,        // 1\n    DEPOSITO,       // 2\n    SAQUE,          // 3\n    TRANSFERENCIA,  // 4\n    OBSERVACAO,     // 5\n    EXCLUSAO        // 6\n};`,
        resumo:
          "Um enum dá nomes legíveis a números inteiros. O compilador numera automaticamente a partir de 0. Assim o código escreve DEPOSITO em vez de um misterioso '2'.",
        analogia:
          "São as etiquetas coloridas de um arquivo de escritório: em vez de dizer 'guarda na pasta 3', você diz 'guarda na pasta SAQUE'. Por baixo dos panos continua sendo a pasta 3, mas ninguém se confunde.",
        passos: [
          "NAO_DEF (0) funciona como 'valor nulo/indefinido' – boa prática para detectar algo não preenchido.",
          "OBSERVACAO não movimenta dinheiro: registra uma tentativa que falhou (ex.: saque sem saldo).",
          "EXCLUSAO é o último registro da vida de uma conta.",
        ],
      },
      {
        id: "opaque",
        title: "struct Operacao;  (declaração incompleta / tipo opaco)",
        code: `struct Operacao;`,
        resumo:
          "Diz ao compilador que 'existe uma struct chamada Operacao', mas sem revelar seus campos. Outros arquivos podem ter PONTEIROS para ela, mas não podem acessar ->valor, ->tipo etc. Só operacoes.c conhece o interior.",
        analogia:
          "É um cofre lacrado com etiqueta. Todo mundo sabe que o cofre existe e pode carregá-lo de um lado para o outro (ponteiro), mas só o dono da chave (operacoes.c) consegue abrir e mexer no conteúdo. Isso se chama ENCAPSULAMENTO.",
        atencao: [
          "Por ser opaco, não dá para fazer sizeof(struct Operacao) fora de operacoes.c – por isso quem aloca memória é sempre o próprio módulo (op_insere).",
        ],
      },
      {
        id: "prototypes",
        title: "Protótipos das funções",
        code: `void op_inicializa(struct Operacao **inicio, struct Operacao **fim);\nvoid op_insere(struct Operacao **inicio, struct Operacao **fim, int tipo, float valor,\n               float saldo_antes, float saldo_depois, int outraConta,\n               char observacao[TAM_OBSERVACAO]);\nvoid op_extrato(struct Operacao *inicio, int numeroDaConta, int observacoes);\nvoid liberar_operacoes(struct Operacao **inicio, struct Operacao **fim);`,
        resumo:
          "Os protótipos anunciam o nome, o retorno e os parâmetros de cada função. Repare: quem MODIFICA a lista (inicializa, insere, libera) recebe ponteiro duplo (**); quem só LÊ (extrato) recebe ponteiro simples (*).",
        analogia:
          "Pense num caderno de endereços. Se eu só quero VISITAR a casa, basta você me dar o endereço (ponteiro simples). Se eu preciso CORRIGIR o endereço escrito no seu caderno, você precisa me entregar o próprio caderno (ponteiro para o ponteiro, **).",
      },
    ],
  },

  /* ============================ contaBancaria.h ============================ */
  {
    id: "conta-h",
    filename: "contaBancaria.h",
    kind: "header",
    emoji: "🏦",
    papel:
      "A interface pública das contas: criar, inserir na lista, buscar, depositar, sacar, transferir, imprimir e excluir. A main só enxerga isto – nunca o interior da struct.",
    analogiaGeral:
      "É o balcão de atendimento do banco. O cliente (main) chega e pede 'quero sacar', 'quero transferir'. Ele não entra no cofre nem mexe no sistema interno: tudo passa pelo atendente (as funções cb_...).",
    fullCode: contaBancariaH,
    sections: [
      {
        id: "opaque-conta",
        title: "struct ContaBancaria;  (tipo opaco)",
        code: `struct ContaBancaria;`,
        resumo:
          "Mesma ideia da Operacao: a main pode guardar ponteiros para contas, mas não pode fazer conta->saldo = 1000000. A única forma de mudar o saldo é passando pelas regras de cb_depositar, cb_sacar e cb_transferir.",
        analogia:
          "É como o cartão do banco: você carrega o cartão (ponteiro), mas não consegue abrir o chip e alterar seu saldo manualmente. Precisa usar o caixa eletrônico, que verifica as regras.",
      },
      {
        id: "proto-ciclo",
        title: "Ciclo de vida: criar, inserir, buscar, excluir",
        code: `struct ContaBancaria *cb_criar(int num, float saldoInicial);\nint  cb_inserir(struct ContaBancaria **pp_lista, struct ContaBancaria *nova_conta);\nstruct ContaBancaria *cb_buscar(struct ContaBancaria *lista, int num);\nint  cb_excluir(struct ContaBancaria **pp_conta, int num);\nvoid cb_excluirLista(struct ContaBancaria **pp_lista);`,
        resumo:
          "cb_criar devolve um ponteiro para uma conta nova (ou NULL). cb_inserir e cb_excluir recebem ** porque podem mudar QUEM é o primeiro da lista. cb_buscar só percorre, então recebe *.",
        analogia:
          "Criar = imprimir a ficha do cliente. Inserir = colocar a ficha no fichário. Buscar = folhear o fichário procurando o número. Excluir = tirar a ficha e jogar no triturador.",
      },
      {
        id: "proto-mov",
        title: "Movimentações com retorno 1/0",
        code: `int cb_depositar(struct ContaBancaria *conta, float valor);\nint cb_sacar(struct ContaBancaria *conta, float valor);\nint cb_transferir(struct ContaBancaria *origem, struct ContaBancaria *destino, float valor);`,
        resumo:
          "Retornam int como 'booleano': 1 = deu certo, 0 = falhou. Isso permite que a main reaja, como faz com a transferência de -100.",
        analogia:
          "É o comprovante da maquininha: 'APROVADO' (1) ou 'NEGADO' (0). Quem pediu decide o que fazer com a resposta.",
      },
      {
        id: "proto-print",
        title: "Impressão",
        code: `void cb_imprimir(struct ContaBancaria *conta);\nvoid cb_imprimir_todasContas(struct ContaBancaria *lista);`,
        resumo: "Mostram número e saldo de uma conta ou de todas as contas da lista.",
        analogia: "É pedir o saldo no caixa eletrônico: uma conta só, ou o relatório do gerente com todas.",
      },
    ],
  },

  /* ============================ ec_rgb_colors.h ============================ */
  {
    id: "colors-h",
    filename: "ec_rgb_colors.h",
    kind: "header",
    emoji: "🎨",
    papel:
      "Biblioteca utilitária para imprimir texto colorido no terminal. O .c dela não foi enviado, mas pela assinatura dá para entender perfeitamente o funcionamento: funciona como um printf que recebe também o nome de uma cor.",
    analogiaGeral:
      "É um conjunto de canetas marca-texto. Você escreve a mesma frase de sempre (como no printf), mas antes escolhe a caneta: 'R' vermelha, 'G' verde, 'Y' amarela...",
    fullCode: ecRgbColorsH,
    sections: [
      {
        id: "variadic",
        title: "void ec_imprimirCor(const char *texto, const char *identificador, ...)",
        code: `void ec_imprimirCor(const char *texto, const char *identificador, ...);\n\n// uso no projeto:\nec_imprimirCor("numero: %d\\tsaldo: %.2f\\n", "G", conta->numero, conta->saldo);`,
        resumo:
          "Os três pontinhos (...) tornam a função VARIÁDICA: ela aceita qualquer quantidade de argumentos extras, igual ao printf. Por isso o header inclui <stdarg.h>, que fornece va_list, va_start, va_end e vprintf.",
        analogia:
          "É um envelope sanfonado: sempre tem os dois primeiros compartimentos fixos (o texto e a cor) e depois quantos compartimentos extras você precisar para os valores.",
        passos: [
          "Provável implementação: traduz o identificador ('R', 'G', 'OURO'...) para um código ANSI de cor RGB, ex.: \\033[38;2;255;0;0m.",
          "Imprime esse código (o terminal muda a cor da 'caneta').",
          "Usa va_list + vprintf para imprimir o texto formatado com os argumentos extras.",
          "Imprime \\033[0m para voltar à cor padrão.",
        ],
        atencao: [
          "Identificadores usados no projeto: W (branco), R (vermelho), G (verde), Y (amarelo), O (laranja), MAG (magenta), OURO (dourado), RB (cabeçalho do extrato).",
        ],
      },
      {
        id: "todas",
        title: "void ec_imprimirTodasAsCores(unsigned int milisegundos)",
        code: `void ec_imprimirTodasAsCores(unsigned int milisegundos);\n\n// na main está comentada:\n//ec_imprimirTodasAsCores(100);`,
        resumo:
          "Imprime uma tabela demonstrando todas as cores disponíveis, com uma pausa entre cada uma (em milissegundos). É uma função de demonstração/debug – na main ela está comentada.",
        analogia: "É o mostruário de tintas da loja: serve para você ver todas as cores antes de escolher.",
      },
    ],
  },

  /* ============================ operacoes.c ============================ */
  {
    id: "operacoes-c",
    filename: "operacoes.c",
    kind: "source",
    emoji: "🧾",
    papel:
      "Implementa o histórico (log/extrato) de cada conta como uma LISTA ENCADEADA COM PONTEIRO DE INÍCIO E FIM. Cada nó é uma Operacao. Novos eventos entram sempre no final, preservando a ordem cronológica.",
    analogiaGeral:
      "É uma bobina de papel de caixa registradora: cada operação é impressa logo abaixo da anterior. Guardar o 'fim' é como manter o dedo no último recibo – você não precisa desenrolar a bobina inteira para achar onde escrever o próximo.",
    fullCode: operacoesC,
    sections: [
      {
        id: "struct-op",
        title: "struct Operacao (definição completa)",
        code: `struct Operacao\n{\n    int tipo;                         // CRIACAO, DEPOSITO, ...\n    float valor;                      // + entrada / - saída\n    float saldo_antes;\n    float saldo_depois;\n    int outraConta;                   // conta envolvida na transferência\n    char observacao[TAM_OBSERVACAO];  // texto de erro/aviso\n    struct Operacao *prox;            // próximo registro\n};`,
        resumo:
          "Aqui o cofre é aberto: cada operação guarda o tipo, o valor (negativo para saídas), o saldo antes e depois (fotografia do momento), a outra conta (em transferências), uma observação e o ponteiro prox, que liga ao próximo nó.",
        analogia:
          "Cada nó é um recibo de banco. Ele tem: o tipo de transação, o valor, o saldo antes e depois, para quem foi o dinheiro e um campo de 'obs'. No rodapé, um grampo (prox) prende ao próximo recibo.",
        atencao: [
          "Guardar saldo_antes e saldo_depois deixa o extrato auditável: dá para conferir se cada linha 'fecha' com a anterior.",
        ],
      },
      {
        id: "op-inicializa",
        title: "op_inicializa",
        code: `void op_inicializa(struct Operacao **inicio, struct Operacao **fim)\n{\n    if(inicio != NULL)\n        *inicio = NULL;\n\n    if(fim != NULL)\n        *fim = NULL;\n}`,
        resumo:
          "Garante que a lista comece vazia, zerando os ponteiros de início e fim da conta. Recebe ** porque precisa ALTERAR os ponteiros que moram dentro da struct ContaBancaria.",
        analogia:
          "É colocar uma bobina nova e vazia na máquina: 'ainda não há primeiro recibo, nem último'. Os testes != NULL são o cuidado de verificar se realmente te entregaram a máquina antes de mexer nela.",
        passos: [
          "Verifica se o endereço de 'inicio' é válido.",
          "*inicio = NULL → o ponteiro inicio_log da conta passa a não apontar para nada.",
          "Mesmo processo para o fim.",
        ],
      },
      {
        id: "op-insere",
        title: "op_insere – inserção no FINAL em O(1)",
        code: `struct Operacao *nova_operacao = malloc(sizeof(struct Operacao));\nif(nova_operacao == NULL) return;\n\nnova_operacao->tipo = tipo;\n... // copia valor, saldos\nnova_operacao->outraConta = 0;\nif(outraConta > 0) nova_operacao->outraConta = outraConta;\nnova_operacao->prox = NULL;\n\nif (tipo == OBSERVACAO && observacao != NULL)\n    strcpy(nova_operacao->observacao, observacao);\nelse\n    strcpy(nova_operacao->observacao, "");\n\nif(*inicio == NULL) {          // lista vazia\n    *inicio = nova_operacao;\n    *fim    = nova_operacao;\n} else {                        // já tem itens\n    (*fim)->prox = nova_operacao;\n    *fim         = nova_operacao;\n}`,
        resumo:
          "Cria um nó novo na memória dinâmica (heap), preenche os campos e o pendura no final da lista. Como a conta guarda o ponteiro 'fim', não é preciso percorrer a lista: a inserção é instantânea, não importa se há 3 ou 3 milhões de operações.",
        analogia:
          "Imagine um trem. 'inicio' é a locomotiva, 'fim' é o último vagão. Para acoplar um vagão novo você vai direto ao último (sem andar pelo trem inteiro), engata o novo nele ((*fim)->prox = novo) e passa a chamar o novo de 'último vagão' (*fim = novo). Se o trem não existe ainda, o vagão novo é ao mesmo tempo locomotiva e último vagão.",
        passos: [
          "Valida os ponteiros recebidos (se a 'garagem do trem' existe).",
          "malloc: pede ao sistema operacional espaço para um vagão novo. Se não houver memória, desiste.",
          "Copia os dados. outraConta = -1 (usado como 'nenhuma') vira 0.",
          "prox = NULL: o vagão novo será o último, então não engata em ninguém.",
          "Copia a observação apenas se for do tipo OBSERVACAO; senão deixa a string vazia.",
          "Lista vazia → início e fim apontam para o novo nó.",
          "Lista com itens → o antigo último aponta para o novo, e o fim passa a ser o novo.",
        ],
        atencao: [
          "(*fim)->prox precisa dos parênteses: primeiro desreferencia o ** para obter o último nó, depois acessa ->prox.",
          "strcpy não verifica tamanho. Se a observação passar de 69 caracteres, haveria estouro de buffer. strncpy/snprintf seriam mais seguros.",
        ],
      },
      {
        id: "op-extrato",
        title: "op_extrato – percorre e imprime a tabela",
        code: `for(struct Operacao *atual = inicio; atual != NULL; atual = atual->prox)\n{\n    tipo = atual->tipo;\n    if (!observacoes && tipo == OBSERVACAO)\n        continue;               // pula as observações se pedido\n\n    // escolhe nome e cor do evento\n    if (tipo == DEPOSITO) { strcpy(textoOp, "DEPOSITO"); strcpy(cor, "G"); }\n    ...\n    ec_imprimirCor("%-16s", cor, textoOp);           // nome alinhado à esquerda\n    ec_imprimirCor("%14.2f", "W", atual->saldo_antes); // números alinhados à direita\n    ec_imprimirCor("%14.2f", cor, atual->valor);\n    ec_imprimirCor("%14.2f    ", "W", atual->saldo_depois);\n    // transferência: mostra 1023 >>>> 521 ou 521 <<<< 1023\n}`,
        resumo:
          "Percorre a lista do início ao fim imprimindo uma linha por operação. O parâmetro 'observacoes' funciona como um filtro: 1 mostra tudo, 0 esconde as tentativas que falharam. Cada tipo ganha um nome e uma cor.",
        analogia:
          "É o gerente lendo a bobina de recibos em voz alta, de cima para baixo. Se você pedir a versão 'oficial' (observacoes = 0), ele pula os bilhetinhos amarelos de 'operação recusada' e lê só o que realmente movimentou dinheiro.",
        passos: [
          "Se a lista estiver vazia, avisa e sai.",
          "Imprime o título dourado e o cabeçalho da tabela.",
          "Para cada nó: aplica o filtro (continue pula para a próxima volta do for).",
          "Define textoOp e cor de acordo com o tipo.",
          "%-16s: texto com 16 posições alinhado à esquerda. %14.2f: número com 14 posições, 2 casas decimais, alinhado à direita – é isso que forma as colunas.",
          "Em transferências, valor negativo = dinheiro saiu (>>>>), positivo = entrou (<<<<).",
          "Em observações, imprime o texto do aviso em amarelo.",
        ],
        atencao: [
          "textoOp[15] e cor[4] estão no limite exato: '**observacao**' tem 14 letras + '\\0' = 15; 'MAG' tem 3 + '\\0' = 4. Funciona, mas qualquer nome maior estouraria.",
          "ec_imprimirCor(atual->observacao, \"Y\") usa um dado como string de formato. Se o texto contivesse '%', o printf interpretaria. O seguro é ec_imprimirCor(\"%s\", \"Y\", atual->observacao).",
        ],
      },
      {
        id: "liberar",
        title: "liberar_operacoes – free nó a nó",
        code: `struct Operacao *op_atual = *inicio;\nwhile(op_atual != NULL)\n{\n    struct Operacao *op_proximo = op_atual->prox; // guarda antes!\n    free(op_atual);\n    op_atual = op_proximo;\n}\n*inicio = NULL;\nif(fim != NULL) *fim = NULL;`,
        resumo:
          "Devolve ao sistema toda a memória das operações. O truque essencial é salvar o próximo ANTES de dar free no atual, porque depois do free o nó não pode mais ser lido.",
        analogia:
          "É desmontar uma escada de corda de cima para baixo enquanto você está nela: antes de cortar o degrau em que pisa, você segura o próximo degrau. Se cortar primeiro, cai e perde o resto da escada (vazamento de memória ou acesso inválido).",
        passos: [
          "Começa pelo primeiro nó.",
          "Guarda o endereço do próximo em op_proximo.",
          "Libera o atual com free.",
          "Avança para o próximo guardado.",
          "No final, zera início e fim para não ficarem 'ponteiros pendurados' (dangling pointers).",
        ],
      },
    ],
  },

  /* ============================ contaBancaria.c ============================ */
  {
    id: "conta-c",
    filename: "contaBancaria.c",
    kind: "source",
    emoji: "💳",
    papel:
      "Implementa as contas como uma LISTA ENCADEADA SIMPLES (inserção no início). Cada conta carrega dentro de si a sua própria lista de operações. É uma 'lista de listas'.",
    analogiaGeral:
      "É um fichário de clientes. Cada ficha (conta) tem número e saldo, e grampeada nela há uma bobina com todo o histórico (lista de operações). As fichas são ligadas por um barbante (prox) – e a ficha mais nova sempre vai para a frente.",
    fullCode: contaBancariaC,
    sections: [
      {
        id: "struct-conta",
        title: "struct ContaBancaria (definição completa)",
        code: `struct ContaBancaria\n{\n    int numero;\n    float saldo;\n\n    struct Operacao *inicio_log;  // 1º registro do extrato\n    struct Operacao *fim_log;     // último registro do extrato\n\n    struct ContaBancaria *prox;   // próxima conta da lista\n};`,
        resumo:
          "Cada conta tem número, saldo, dois ponteiros para o seu histórico (início e fim) e um ponteiro para a próxima conta. Observe: aqui ela usa struct Operacao * mesmo sem saber o que tem dentro de Operacao – só guarda o endereço.",
        analogia:
          "A ficha do cliente tem: número da conta, saldo atual, um clipe no primeiro e outro no último recibo do histórico, e um barbante ligando à próxima ficha do fichário.",
      },
      {
        id: "cb-criar",
        title: "cb_criar – nasce uma conta",
        code: `struct ContaBancaria *conta = malloc(sizeof(struct ContaBancaria));\nif(conta == NULL) return NULL;\n\nconta->prox   = NULL;\nconta->numero = num;\nconta->saldo  = saldoInicial;\n\nop_inicializa(&conta->inicio_log, &conta->fim_log);\nop_insere(&conta->inicio_log, &conta->fim_log,\n          CRIACAO, saldoInicial, 0, saldoInicial, -1, NULL);\nreturn conta;`,
        resumo:
          "Aloca a conta no heap, preenche os dados, inicia o histórico vazio e já registra o primeiro evento: CRIACAO (saldo de 0 → saldoInicial). Devolve o endereço da conta pronta, ainda SOLTA (fora da lista).",
        analogia:
          "É a certidão de nascimento: a conta nasce, ganha número, recebe o saldo inicial e o primeiro registro do seu 'diário' é 'nasci com R$ X'. Ela ainda está no berçário – só entra no fichário quando alguém chamar cb_inserir.",
        passos: [
          "malloc reserva memória para UMA conta.",
          "prox = NULL: ainda não está ligada a ninguém.",
          "&conta->inicio_log: passa o ENDEREÇO do campo, para op_inicializa poder alterá-lo.",
          "op_insere registra CRIACAO. O -1 em outraConta significa 'nenhuma'.",
        ],
      },
      {
        id: "cb-inserir",
        title: "cb_inserir – entra na frente da fila",
        code: `for(atual = *pp_lista; atual != NULL; atual = atual->prox)\n    if(atual->numero == nova_conta->numero) {\n        ec_imprimirCor("já existe uma conta com o número %d!\\n", "R", ...);\n        return 0;\n    }\n\nnova_conta->prox = *pp_lista;   // novo aponta p/ o antigo 1º\n*pp_lista = nova_conta;         // cabeça passa a ser o novo\nreturn 1;`,
        resumo:
          "Primeiro percorre a lista verificando se o número já existe (evita contas duplicadas). Se estiver livre, insere NO INÍCIO: a nova conta aponta para o antigo primeiro e a cabeça da lista passa a ser a nova conta.",
        analogia:
          "É furar a fila educadamente: antes, o segurança confere se você já não está na fila (número repetido). Se não estiver, você se coloca na frente de todo mundo segurando a mão de quem era o primeiro, e a placa 'INÍCIO DA FILA' passa a apontar para você.",
        passos: [
          "Valida os ponteiros.",
          "Varre a lista procurando número igual → se achar, imprime em vermelho e retorna 0.",
          "nova_conta->prox = *pp_lista: liga a nova ao antigo primeiro.",
          "*pp_lista = nova_conta: altera a variável lista_Contas DA MAIN (por isso precisa de **).",
        ],
        atencao: [
          "Por inserir no início, a ordem da lista fica invertida em relação à criação: criando 521, 1023 e 1, a lista fica 1 → 1023 → 521.",
          "A ordem das duas linhas importa! Se fizesse *pp_lista = nova_conta primeiro, perderia a referência para o resto da lista.",
        ],
      },
      {
        id: "cb-buscar",
        title: "cb_buscar – busca linear",
        code: `struct ContaBancaria *conta_atual = lista;\nwhile(conta_atual != NULL)\n{\n    if(conta_atual->numero == num)\n        return conta_atual;\n    conta_atual = conta_atual->prox;\n}\nreturn NULL;`,
        resumo:
          "Percorre a lista do começo ao fim comparando os números. Achou → devolve o endereço da conta. Chegou ao fim (NULL) sem achar → devolve NULL. Custo O(n).",
        analogia:
          "É procurar uma ficha num fichário sem índice: você olha uma por uma, seguindo o barbante, até encontrar ou até o barbante acabar.",
        atencao: [
          "Se a lista estiver vazia, imprime 'Erro na inicializacao da lista.' – mas lista vazia não é necessariamente um erro, é um estado válido.",
          "Como a main passa o resultado direto para cb_depositar etc., se a busca devolver NULL, essas funções tratam com 'Conta não inicializada!'. Boa programação defensiva.",
        ],
      },
      {
        id: "cb-depositar",
        title: "cb_depositar",
        code: `if (conta == NULL) { ... return 0; }\nif (valor <= 0) {\n    sprintf(observacao, "Valor a depositar deve ser positivo! $%.2f", valor);\n    ec_imprimirCor("%s\\n", "Y", observacao);\n    op_insere(..., OBSERVACAO, valor, saldo, saldo, -1, observacao);\n    return 0;\n}\nop_insere(..., DEPOSITO, valor, saldo, saldo + valor, -1, NULL);\nconta->saldo += valor;\nreturn 1;`,
        resumo:
          "Valida a conta e o valor. Se o valor for inválido, NÃO mexe no saldo, mas registra uma OBSERVACAO no histórico (fica rastreado). Se for válido, registra o DEPOSITO e só então soma ao saldo.",
        analogia:
          "É o caixa do banco: se você entrega um envelope com 'R$ -50', ele recusa, mas anota no livro 'cliente tentou depositar -50'. Se o valor for válido, ele anota o depósito e guarda o dinheiro.",
        passos: [
          "sprintf monta a frase de aviso dentro do vetor observacao (como um printf que escreve numa string).",
          "Registra primeiro, altera depois: o saldo_antes registrado é o saldo ainda não alterado.",
        ],
      },
      {
        id: "cb-sacar",
        title: "cb_sacar",
        code: `if (conta == NULL)          → erro\nif (valor <= 0)             → OBSERVACAO, return 0\nif (conta->saldo - valor < 0) → "Saldo insuficiente", OBSERVACAO, return 0\n\nop_insere(..., SAQUE, -valor, saldo, saldo - valor, -1, NULL);\nconta->saldo -= valor;\nreturn 1;`,
        resumo:
          "Igual ao depósito, com uma regra extra: não permite saldo negativo. O valor é registrado com sinal NEGATIVO (-valor), indicando saída de dinheiro – é isso que faz o extrato pintar de vermelho.",
        analogia:
          "É o caixa eletrônico: antes de soltar as notas, ele confere se você tem saldo. Se não tiver, mostra 'Saldo insuficiente' e guarda um registro da tentativa.",
      },
      {
        id: "cb-transferir",
        title: "cb_transferir – a operação mais completa",
        code: `// validações: origem, destino, valor > 0, saldo suficiente\n// se falhar → OBSERVACAO nas DUAS contas\n\nop_insere(&origem->...,  TRANSFERENCIA, -valor, origem->saldo,  origem->saldo - valor,  destino->numero, NULL);\nop_insere(&destino->..., TRANSFERENCIA,  valor, destino->saldo, destino->saldo + valor, origem->numero,  NULL);\n\norigem->saldo  -= valor;\ndestino->saldo += valor;\nreturn 1;`,
        resumo:
          "Uma transferência gera DOIS registros: na origem com valor negativo (saiu) apontando para o destino, e no destino com valor positivo (entrou) apontando para a origem. Falhas também são registradas nos dois lados.",
        analogia:
          "É uma partida dobrada de contabilidade: todo dinheiro que sai de um lugar precisa entrar em outro. É como entregar um pacote com recibo em duas vias: o remetente guarda 'enviei para 521' e o destinatário guarda 'recebi de 1023'.",
        passos: [
          "Valida origem e destino separadamente (mensagens específicas).",
          "valor <= 0 → monta mensagem com os dois números e registra nas duas contas.",
          "saldo insuficiente na origem → mesma coisa.",
          "Tudo OK → registra nas duas contas e atualiza os dois saldos.",
        ],
        atencao: [
          "Não há verificação de origem == destino. Transferir para si mesmo funcionaria e geraria dois registros na mesma conta.",
        ],
      },
      {
        id: "cb-excluir",
        title: "cb_excluir – remove do meio, do início ou do fim",
        code: `atual = *cabeca_lista; anterior = NULL;\nwhile(atual != NULL && atual->numero != num) {\n    anterior = atual;\n    atual = atual->prox;\n}\nif(atual == NULL) → "Conta nao encontrada"\n\nif(anterior == NULL) *cabeca_lista = atual->prox;  // era o 1º\nelse                 anterior->prox = atual->prox; // pula o atual\n\nop_insere(..., EXCLUSAO, 0, atual->saldo, 0, -1, NULL);\nop_extrato(atual->inicio_log, atual->numero, 1);   // COM obs\nop_extrato(atual->inicio_log, atual->numero, 0);   // SEM obs\nliberar_operacoes(&atual->inicio_log, &atual->fim_log);\nfree(atual);`,
        resumo:
          "Usa a técnica dos DOIS PONTEIROS (anterior e atual) para achar a conta e 'costurar' a lista sem ela. Antes de apagar, registra a EXCLUSAO, imprime os dois extratos e libera primeiro o histórico, depois a própria conta.",
        analogia:
          "Pense numa fila de pessoas de mãos dadas. Para tirar alguém, você precisa saber quem está ANTES dela. Essa pessoa larga a mão de quem sai e segura a mão de quem vem depois. Se quem sai é o primeiro da fila, basta mudar a placa 'INÍCIO' para o segundo. Antes de ir embora, a pessoa entrega seu extrato final.",
        passos: [
          "Procura a conta mantendo sempre o 'anterior' um passo atrás.",
          "Não encontrou → avisa e retorna 0.",
          "Era o primeiro → a cabeça da lista (da main!) passa a ser o segundo.",
          "Estava no meio/fim → o anterior pula o atual.",
          "Registra EXCLUSAO (saldo vai a 0) e imprime extratos completo e resumido.",
          "Ordem do free: primeiro as operações (filhas), depois a conta (mãe). Se liberasse a conta primeiro, perderia os ponteiros do histórico → vazamento.",
        ],
        atencao: [
          "atual = NULL no final não tem efeito prático: atual é uma variável local que está prestes a sumir. O que protege a lista é a 'costura' feita antes.",
        ],
      },
      {
        id: "cb-excluirLista",
        title: "cb_excluirLista – apaga tudo",
        code: `struct ContaBancaria *atual = *pp_lista;\nwhile(atual != NULL)\n{\n    struct ContaBancaria *proximo = atual->prox;\n    liberar_operacoes(&atual->inicio_log, &atual->fim_log);\n    free(atual);\n    atual = proximo;\n}\n*pp_lista = NULL;`,
        resumo:
          "Libera todas as contas restantes e seus históricos, sem imprimir extratos. No final, zera a cabeça da lista da main para que ela não aponte para memória já devolvida.",
        analogia:
          "É o fechamento da agência no fim do dia: cada ficha tem sua bobina de recibos destruída e depois a própria ficha vai para o triturador. Por último, você apaga a placa 'INÍCIO DO FICHÁRIO'.",
      },
      {
        id: "cb-imprimir",
        title: "cb_imprimir / cb_imprimir_todasContas",
        code: `ec_imprimirCor("numero: %d\\tsaldo: %.2f\\n", "G", conta->numero, conta->saldo);\n\nfor(atual = lista; atual != NULL; atual = atual->prox)\n    cb_imprimir(atual);`,
        resumo:
          "A primeira imprime uma conta em verde; a segunda percorre a lista e reaproveita a primeira para cada nó (reuso de código).",
        analogia: "O gerente lê cada ficha do fichário em voz alta, uma por uma, usando sempre a mesma frase.",
      },
    ],
  },

  /* ============================ banco.c ============================ */
  {
    id: "banco-c",
    filename: "banco.c (main)",
    kind: "main",
    emoji: "🎬",
    papel:
      "O roteiro do programa. Cria contas, insere na lista, faz depósitos, transferências (uma válida e uma inválida), saque, imprime tudo, exclui contas mostrando os extratos e, por fim, libera a memória que sobrou.",
    analogiaGeral:
      "É o diretor de um filme: ele não sabe construir câmeras nem cenários (isso é com os módulos), mas sabe a ordem das cenas. Cada linha da main é uma cena chamando os 'atores' (funções cb_...).",
    fullCode: bancoC,
    sections: [
      {
        id: "vars",
        title: "As duas variáveis da main",
        code: `struct ContaBancaria *lista_Contas = NULL; // cabeça da lista\nstruct ContaBancaria *nova_conta   = NULL; // conta recém-criada`,
        resumo:
          "lista_Contas é o ponteiro para o primeiro nó – é ele que representa 'a lista inteira'. nova_conta é uma variável auxiliar reaproveitada para cada conta criada antes de ser inserida.",
        analogia:
          "lista_Contas é a placa 'INÍCIO DO FICHÁRIO'. nova_conta é a mão que segura a ficha recém-impressa até colocá-la no fichário.",
      },
      {
        id: "criar-inserir",
        title: "Padrão criar → inserir → (se falhar) free",
        code: `nova_conta = cb_criar(521, 100);\nif(cb_inserir(&lista_Contas, nova_conta) == 0)\n{\n    free(nova_conta);\n}`,
        resumo:
          "Cria a conta e tenta inserir. Passa &lista_Contas (endereço da cabeça) porque a inserção muda quem é o primeiro. Se a inserção falhar (número duplicado), libera a conta para não vazar memória.",
        analogia:
          "Você imprime a ficha e tenta colocá-la no fichário. Se o segurança disser 'esse número já existe', você joga a ficha fora em vez de deixá-la largada na mesa.",
        atencao: [
          "free(nova_conta) libera a conta, mas NÃO o nó de CRIACAO que já está pendurado nela – um pequeno vazamento. A main não consegue liberar porque a struct é opaca. Solução ideal: criar uma função cb_destruir(conta) no módulo.",
        ],
      },
      {
        id: "roteiro",
        title: "O roteiro das operações",
        code: `cb_depositar(cb_buscar(lista_Contas, 521), 1000);\ncb_transferir(cb_buscar(lista_Contas, 1023), cb_buscar(lista_Contas, 521), 5000);\nif (cb_transferir(..., -100) == 0)\n    ec_imprimirCor("\\nnão foi possível efetuar a transferência!\\n\\n", "R");\ncb_sacar(cb_buscar(lista_Contas, 1023), 3000);\ncb_depositar(cb_buscar(lista_Contas, 521), 12000);\ncb_imprimir_todasContas(lista_Contas);`,
        resumo:
          "Chamadas aninhadas: primeiro executa cb_buscar (de dentro para fora), que devolve o ponteiro da conta, e esse ponteiro vira o argumento da operação. A transferência de -100 é proposital para testar o tratamento de erro.",
        analogia:
          "É como pedir: 'deposite R$ 1000 na conta que você encontrar com o número 521'. Primeiro alguém procura a ficha, depois entrega ao caixa.",
      },
      {
        id: "final",
        title: "Encerramento",
        code: `nova_conta = cb_criar(1, 1);\nif(cb_inserir(&lista_Contas, nova_conta) == 0) free(nova_conta);\n\ncb_excluir(&lista_Contas, 1023);  // imprime 2 extratos\ncb_excluir(&lista_Contas, 521);   // imprime 2 extratos\n\ncb_excluirLista(&lista_Contas);   // libera a conta 1 (sem extrato)`,
        resumo:
          "Cria a conta 1 (vai para o início da lista), exclui 1023 (que agora está no MEIO, testando o caso anterior->prox) e 521 (no fim). Por último, cb_excluirLista limpa o que restou: a conta 1.",
        analogia:
          "O fim do expediente: duas contas são encerradas formalmente com extrato impresso, e o que sobrou é arquivado/destruído na limpeza final.",
        atencao: [
          "A main não tem 'return 0;'. Em C99+, a main retorna 0 implicitamente, então está correto, mas deixar explícito é boa prática.",
        ],
      },
    ],
  },
];
