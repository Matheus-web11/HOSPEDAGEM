export const operacoesH = String.raw`#ifndef OPERACOES_H
#define OPERACOES_H

#define TAM_OBSERVACAO 70

enum TipoOperacao
{
    NAO_DEF,
    CRIACAO,
    DEPOSITO,
    SAQUE,
    TRANSFERENCIA,
    OBSERVACAO,
    EXCLUSAO
};

struct Operacao;

void op_inicializa(struct Operacao **inicio, struct Operacao **fim);

void op_insere(struct Operacao **inicio, struct Operacao **fim, int tipo, float valor, float saldo_antes,
               float saldo_depois, int outraConta, char observacao[TAM_OBSERVACAO]);

void op_extrato(struct Operacao *inicio, int numeroDaConta, int observacoes);

void liberar_operacoes(struct Operacao **inicio, struct Operacao **fim);

#endif`;

export const contaBancariaH = String.raw`#ifndef CONTA_BANCARIA_H
#define CONTA_BANCARIA_H

struct ContaBancaria;

struct ContaBancaria *cb_criar(int num, float saldoInicial);

int cb_excluir(struct ContaBancaria **pp_conta, int num);

void cb_excluirLista(struct ContaBancaria **pp_lista);

int cb_inserir(struct ContaBancaria **pp_lista, struct ContaBancaria *nova_conta);

struct ContaBancaria *cb_buscar(struct ContaBancaria *lista, int num);

int cb_depositar(struct ContaBancaria *conta, float valor);
// retorna 1 se conseguiu depositar ou zero caso contrario
int cb_sacar(struct ContaBancaria *conta, float valor);
// retorna 1 se conseguiu sacar ou zero caso contrario
int cb_transferir(struct ContaBancaria *origem, struct ContaBancaria *destino, float valor);
// retorna 1 se conseguiu transferir ou zero caso contrario

void cb_imprimir(struct ContaBancaria *conta);

void cb_imprimir_todasContas(struct ContaBancaria *lista);

#endif`;

export const ecRgbColorsH = String.raw`#ifndef EC_RGB_COLORS_H
#define EC_RGB_COLORS_H

#include <stdarg.h>

// Função para imprimir o texto com a cor da frente desejada
// Aceita um número indefinido de argumentos
void ec_imprimirCor(const char *texto, const char *identificador, ...);

// Função para imprimir tabela com todas as cores disponíveis
void ec_imprimirTodasAsCores(unsigned int milisegundos);

#endif // EC_RGB_COLORS_H`;

export const contaBancariaC = String.raw`#include "contaBancaria.h"
#include "operacoes.h"
#include "ec_rgb_colors.h"
#include <stdlib.h>
#include <stdio.h>
#include <string.h>

struct ContaBancaria
{
    int numero;
    float saldo;

    struct Operacao *inicio_log;
    struct Operacao *fim_log;

    struct ContaBancaria *prox;
};

struct ContaBancaria *cb_buscar(struct ContaBancaria *lista, int num)
{
    if(lista == NULL)
    {
        printf("Erro na inicializacao da lista.\n");
        return NULL;
    }

    struct ContaBancaria *conta_atual = lista;
    while(conta_atual != NULL)
    {
        if(conta_atual->numero == num)
        {
            return conta_atual;
        }
        conta_atual = conta_atual->prox;
    }
    return NULL;
}

struct ContaBancaria * cb_criar(int num, float saldoInicial)
{
    struct ContaBancaria *conta = NULL;

    conta = (struct ContaBancaria *) malloc(sizeof(struct ContaBancaria));
    if(conta == NULL)
        return NULL;

    conta->prox = NULL;
    conta->numero = num;
    conta->saldo = saldoInicial;

    op_inicializa(&conta->inicio_log, &conta->fim_log);

    op_insere(&conta->inicio_log, &conta->fim_log, CRIACAO, saldoInicial, 0, saldoInicial, -1, NULL);

    return conta;
}

int cb_inserir(struct ContaBancaria **pp_lista, struct ContaBancaria *nova_conta)
{
    if((pp_lista == NULL) || (nova_conta == NULL))
        return 0;

    for(struct ContaBancaria *atual = *pp_lista; atual != NULL; atual = atual->prox)
    {
        if(atual->numero == nova_conta->numero)
        {
            ec_imprimirCor("já existe uma conta com o número %d!\n", "R", nova_conta->numero);
            return 0;
        }
    }
    nova_conta->prox = *pp_lista;
    *pp_lista = nova_conta;
    return 1;
}

int cb_excluir(struct ContaBancaria **cabeca_lista, int num)
{
    if (cabeca_lista == NULL)
        return 0;

    if (*cabeca_lista == NULL)
        return 0;

    struct ContaBancaria *atual = *cabeca_lista; /*cabeca da lista*/
    struct ContaBancaria *anterior = NULL;

    while((atual != NULL) && (atual->numero != num))
    {
        anterior = atual;
        atual = atual->prox;
    }

    if(atual == NULL)
    {
        printf("Conta nao encontrada para exclusao.\n");
        return 0;
    }
    if(anterior == NULL)
    {
        *cabeca_lista = atual->prox; /* *cabeca_lista acessa a conta inicial da lista */
    }
    else
    {
        anterior->prox = atual->prox;
    }

    op_insere(&atual->inicio_log, &atual->fim_log, EXCLUSAO, 0, atual->saldo, 0, -1, NULL);
    op_extrato(atual->inicio_log, atual->numero, 1);
    op_extrato(atual->inicio_log, atual->numero, 0);

    liberar_operacoes(&atual->inicio_log, &atual->fim_log);
    free(atual);
    atual = NULL;
    return 1;
}

void cb_excluirLista(struct ContaBancaria **pp_lista)
{
    if(pp_lista == NULL)
        return;

    struct ContaBancaria *atual = *pp_lista;

    while(atual != NULL)
    {
        struct ContaBancaria *proximo = atual->prox;
        liberar_operacoes(&atual->inicio_log, &atual->fim_log);

        free(atual);
        atual = proximo;
    }
    *pp_lista = NULL;
}

int cb_depositar(struct ContaBancaria *conta, float valor)
{
    char observacao[TAM_OBSERVACAO];

    if (conta == NULL)
    {
        ec_imprimirCor("Conta não inicializada!\n", "R");
        return 0;
    }
    if (valor <= 0)
    {
        sprintf(observacao, "Valor a depositar deve ser positivo! $%.2f", valor);
        ec_imprimirCor("%s\n", "Y", observacao);
        op_insere(&conta->inicio_log, &conta->fim_log, OBSERVACAO, valor, conta->saldo, conta->saldo, -1, observacao);
        return 0;
    }

    op_insere(&conta->inicio_log, &conta->fim_log, DEPOSITO, valor, conta->saldo, conta->saldo + valor, -1, NULL);
    conta->saldo += valor;
    return 1;
}

int cb_sacar(struct ContaBancaria *conta, float valor)
{
    char observacao[TAM_OBSERVACAO];

    if (conta == NULL)
    {
        ec_imprimirCor("Conta não inicializada!\n", "R");
        return 0;
    }
    if (valor <= 0)
    {
        sprintf(observacao, "Valor a sacar deve ser positivo $%.2f", valor);
        ec_imprimirCor("%s\n", "Y", observacao);
        op_insere(&conta->inicio_log, &conta->fim_log, OBSERVACAO, - valor, conta->saldo, conta->saldo, -1, observacao);
        return 0;
    }

    if (conta->saldo - valor < 0)
    {
        sprintf(observacao, "Saldo insuficiente p/ sacar $%.2f", valor);
        ec_imprimirCor("%s\n", "Y", observacao);
        op_insere(&conta->inicio_log, &conta->fim_log, OBSERVACAO, - valor, conta->saldo, conta->saldo, -1, observacao);
        return 0;
    }

    op_insere(&conta->inicio_log, &conta->fim_log, SAQUE, - valor, conta->saldo, conta->saldo - valor, -1, NULL);
    conta->saldo -= valor;
    return 1;
}

int cb_transferir(struct ContaBancaria *origem, struct ContaBancaria *destino, float valor)
{
    if (origem == NULL)
    {
        ec_imprimirCor("A conta de origem da transferência não foi informada!\n", "Y");
        return 0;
    }
    if (destino == NULL)
    {
        ec_imprimirCor("A conta de destino da transferência não foi informada!\n", "Y");
        return 0;
    }
    char observacao[TAM_OBSERVACAO];
    if (valor <= 0)
    {
        sprintf(observacao, "Valor transferir $%.2f deve ser positivo %d >>>> %d", valor, origem->numero, destino->numero);
        ec_imprimirCor("%s\n", "Y", observacao);
        op_insere(&origem->inicio_log, &origem->fim_log, OBSERVACAO, - valor, origem->saldo, origem->saldo, destino->numero, observacao);
        op_insere(&destino->inicio_log, &destino->fim_log, OBSERVACAO,  valor, destino->saldo, destino->saldo, origem->numero, observacao);
        return 0;
    }

    if (origem->saldo - valor < 0)
    {
        sprintf(observacao, "Saldo insuficiente p/ transferir $%.2f %d >>>> %d", valor, origem->numero, destino->numero);
        ec_imprimirCor("%s\n", "Y", observacao);
        op_insere(&origem->inicio_log, &origem->fim_log, OBSERVACAO, - valor, origem->saldo, origem->saldo, destino->numero, observacao);
        op_insere(&destino->inicio_log, &destino->fim_log, OBSERVACAO,  valor, destino->saldo, destino->saldo, origem->numero, observacao);
        return 0;
    }

    op_insere(&origem->inicio_log, &origem->fim_log,  TRANSFERENCIA, - valor, origem->saldo, origem->saldo - valor, destino->numero, NULL);
    op_insere(&destino->inicio_log, &destino->fim_log, TRANSFERENCIA,   valor, destino->saldo, destino->saldo + valor, origem->numero, NULL);

    origem->saldo -= valor;
    destino->saldo += valor;
    return 1;
}

void cb_imprimir(struct ContaBancaria *conta)
{
    if (conta == NULL)
    {
        ec_imprimirCor("Conta não inicializada!\n", "R");
        return;
    }
    ec_imprimirCor("numero: %d\tsaldo: %.2f\n", "G", conta->numero, conta->saldo);
}

void cb_imprimir_todasContas(struct ContaBancaria *lista)
{
    if(lista == NULL)
    {
        printf("Erro no processo e referenciar a lista.\n");
        return;
    }
    for(struct ContaBancaria *atual = lista; atual != NULL; atual = atual->prox)
    {
        cb_imprimir(atual);
    }
}`;

export const operacoesC = String.raw`#include "operacoes.h"
#include "ec_rgb_colors.h"
#include <stdlib.h>
#include <stdio.h>
#include <string.h>

struct Operacao
{
    int tipo;

    float valor;
    float saldo_antes;
    float saldo_depois;

    int outraConta;
    char observacao[TAM_OBSERVACAO];
    struct Operacao *prox;
};

void op_inicializa(struct Operacao **inicio, struct Operacao **fim)
{
    /*indicativo que a lista de operacoes comece vazia, estou garantido isso*/
    if(inicio != NULL)
        *inicio = NULL;

    if(fim != NULL)
        *fim = NULL;
}

void op_insere(struct Operacao **inicio, struct Operacao **fim, int tipo, float valor, float saldo_antes,
               float saldo_depois, int outraConta, char observacao[TAM_OBSERVACAO])
{
    if(inicio == NULL || fim == NULL)
        return;

    struct Operacao *nova_operacao = (struct Operacao *) malloc(sizeof(struct Operacao));
    if(nova_operacao == NULL)
        return;

    nova_operacao->tipo = tipo;
    nova_operacao->valor = valor;
    nova_operacao->saldo_antes = saldo_antes;
    nova_operacao->saldo_depois = saldo_depois;
    nova_operacao->outraConta = 0;
    if(outraConta > 0)
    {
        nova_operacao->outraConta = outraConta;
    }
    nova_operacao->prox = NULL;

    if (tipo == OBSERVACAO && observacao != NULL)
        strcpy(nova_operacao->observacao, observacao);
    else
        strcpy(nova_operacao->observacao, "");

    if(*inicio == NULL)
    {
        *inicio = nova_operacao;
        *fim = nova_operacao;
    }
    else
    {
        (*fim)->prox = nova_operacao;
        *fim = nova_operacao;
    }
}

void op_extrato(struct Operacao *inicio, int numeroDaConta, int observacoes)
{
    if (inicio == NULL)
    {
        ec_imprimirCor("Conta não inicializada!\n", "R");
        return;
    }
    int tipo;
    char textoOp[15], cor[4];

    if (observacoes)
        ec_imprimirCor("\n\nEXTRATO da conta de número %d (COM Observações extras)\n", "OURO", numeroDaConta);
    else
        ec_imprimirCor("\n\nEXTRATO da conta de número %d (SEM Observações extras)\n", "OURO", numeroDaConta);

    ec_imprimirCor("──────────────── ... ────────────────\n", "W");
    ec_imprimirCor("EVENTO          SALDO ANTERIOR         VALOR   SALDO ATUAL    OBSERVAÇÃO\n", "RB");
    ec_imprimirCor("──────────────── ... ────────────────\n", "W");

    for(struct Operacao *atual = inicio; atual != NULL; atual = atual->prox)
    {
        tipo = atual->tipo;

        if (! observacoes && tipo == OBSERVACAO)
            continue;
        if (tipo == CRIACAO)       { strcpy(textoOp, "CRIACAO"); strcpy(cor, "W");}
        if (tipo == DEPOSITO)      { strcpy(textoOp, "DEPOSITO");  strcpy(cor, "G");}
        if (tipo == SAQUE)         { strcpy(textoOp, "SAQUE"); strcpy(cor, "R");}
        if (tipo == TRANSFERENCIA) { strcpy(textoOp, "TRANSFERENCIA"); strcpy(cor, "O");}
        if (tipo == EXCLUSAO)      { strcpy(textoOp, "EXCLUSAO"); strcpy(cor, "MAG");}
        if (tipo == OBSERVACAO)    { strcpy(textoOp, "**observacao**"); strcpy(cor, "Y");}

        ec_imprimirCor("%-16s", cor, textoOp);

        if (tipo == OBSERVACAO) strcpy(cor, "Y");
        else if (tipo == TRANSFERENCIA) strcpy(cor, "O");
        else if (atual->valor < 0) strcpy(cor, "R");
        else strcpy(cor, "W");

        ec_imprimirCor("%14.2f", "W", atual->saldo_antes);
        ec_imprimirCor("%14.2f", cor, atual->valor);
        ec_imprimirCor("%14.2f    ", "W", atual->saldo_depois);

        if (tipo == TRANSFERENCIA)
        {
            ec_imprimirCor("%d ", "MAG", numeroDaConta);
            if (atual->valor < 0)
                ec_imprimirCor(">>>> ", "W");
            else
                ec_imprimirCor("<<<< ", "W");

            ec_imprimirCor("%d ", "O", atual->outraConta);
        }

        if (tipo == OBSERVACAO)
        {
            ec_imprimirCor(atual->observacao, "Y");
        }
        ec_imprimirCor("\n", "W");
    }

    ec_imprimirCor("──────────────── ... ────────────────\n", "W");
}

void liberar_operacoes(struct Operacao **inicio, struct Operacao **fim)
{
    struct Operacao *op_atual = *inicio;

    while(op_atual != NULL)
    {
        struct Operacao *op_proximo = op_atual->prox;
        free(op_atual);
        op_atual = op_proximo;
    }

    *inicio = NULL;
    if(fim != NULL)
        *fim = NULL;
}`;

export const bancoC = String.raw`#include <stdio.h>
#include <stdlib.h>
#include "contaBancaria.h"
#include "ec_rgb_colors.h"

int main()
{
    struct ContaBancaria *lista_Contas = NULL; /*cabeca da lista*/
    struct ContaBancaria *nova_conta = NULL;   /*o no que compoe a lista*/
    //ec_imprimirTodasAsCores(100);

    nova_conta = cb_criar(521, 100);
    if(cb_inserir(&lista_Contas, nova_conta) == 0)
    {
        free(nova_conta);
    }

    nova_conta = cb_criar(1023, 30000);
    if(cb_inserir(&lista_Contas, nova_conta) == 0)
    {
        free(nova_conta);
    }
    cb_depositar(cb_buscar(lista_Contas, 521), 1000);

    cb_transferir(cb_buscar(lista_Contas, 1023), cb_buscar(lista_Contas, 521), 5000);
    if (cb_transferir(cb_buscar(lista_Contas, 1023), cb_buscar(lista_Contas, 521), -100) == 0)
    {
        ec_imprimirCor("\nnão foi possível efetuar a transferência!\n\n", "R");
    }
    cb_sacar(cb_buscar(lista_Contas, 1023), 3000);
    cb_depositar(cb_buscar(lista_Contas, 521), 12000);
    cb_imprimir_todasContas(lista_Contas);

    nova_conta = cb_criar(1, 1);
    if(cb_inserir(&lista_Contas, nova_conta) == 0)
    {
        free(nova_conta);
    }

    cb_excluir(&lista_Contas, 1023);
    cb_excluir(&lista_Contas, 521);

    cb_excluirLista(&lista_Contas);
}`;
