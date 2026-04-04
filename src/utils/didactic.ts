export interface Explanation {
  titulo: string;
  texto: string;
}

export const EXPLANATIONS: Record<string, Explanation> = {
  price: {
    titulo: "O que é a Tabela Price?",
    texto:
      "Sistema de amortização com parcelas fixas. O valor da prestação não muda, " +
      "mas a composição sim: no início, você paga mais juros e menos amortização. " +
      "No final, a proporção se inverte. É o sistema mais usado em financiamentos " +
      "de veículos e empréstimos pessoais no Brasil. Também chamado de Sistema Francês.",
  },
  sac: {
    titulo: "O que é o SAC?",
    texto:
      "Sistema de Amortização Constante. A amortização (quanto você abate da dívida) " +
      "é igual todo mês. Como os juros incidem sobre o saldo devedor, que diminui, " +
      "as parcelas vão caindo ao longo do tempo. A primeira parcela é a maior. " +
      "É o sistema padrão da Caixa para financiamento imobiliário.",
  },
  simples: {
    titulo: "O que são Juros Simples?",
    texto:
      "Os juros são calculados sempre sobre o valor original do empréstimo, " +
      "não sobre o saldo devedor. Isso significa que você paga a mesma quantia " +
      "de juros todo mês, independente de quanto já amortizou. " +
      "Comum em empréstimos informais e entre pessoas. O custo total é geralmente " +
      "maior que Price ou SAC para o mesmo prazo e taxa.",
  },
  sam: {
    titulo: "O que é o SAM?",
    texto:
      "Sistema de Amortização Misto. É literalmente a média aritmética entre " +
      "Price e SAC: cada parcela é (parcela Price + parcela SAC) / 2. " +
      "Foi criado pela Caixa Econômica Federal como meio-termo. " +
      "As parcelas começam menores que no SAC e terminam menores que na Price.",
  },
  amortizacao: {
    titulo: "Amortização vs Juros",
    texto:
      "Cada parcela tem duas partes: amortização (o quanto você está efetivamente " +
      "pagando da dívida) e juros (o custo do dinheiro emprestado). " +
      "Amortização reduz o saldo devedor. Juros é o lucro de quem emprestou. " +
      "Quanto mais rápido você amortiza, menos juros paga no total.",
  },
  taxa: {
    titulo: "Taxa mensal vs anual",
    texto:
      "Cuidado: 1% ao mês NÃO é 12% ao ano. Por causa dos juros compostos, " +
      "1% ao mês equivale a ~12,68% ao ano. A fórmula é: " +
      "taxa anual = (1 + taxa mensal)^12 - 1. " +
      "Bancos costumam anunciar a taxa mensal, que parece menor. " +
      "Compare sempre usando a mesma base.",
  },
  cet: {
    titulo: "O que é o CET?",
    texto:
      "Custo Efetivo Total. Inclui não só os juros, mas também tarifas, seguros, " +
      "e outras cobranças do empréstimo. É obrigatório por lei (Resolução 3.517 do Bacen). " +
      "É o número que você deve usar para comparar empréstimos de bancos diferentes. " +
      "Nesta calculadora, mostramos apenas os juros - o CET real depende de cada instituição.",
  },
  armadilhas: {
    titulo: "Armadilhas comuns",
    texto:
      "1) Confundir taxa mensal com anual - 2% ao mês = 26,8% ao ano, não 24%. " +
      "2) Olhar só o valor da parcela sem ver o total pago. " +
      "3) Prazo longo reduz parcela mas explode os juros totais. " +
      "4) 'Sem juros' no cartão geralmente tem juros embutidos no preço. " +
      "5) Comparar empréstimos pelo valor da parcela em vez do CET.",
  },
};
