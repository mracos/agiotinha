export interface TermEntry {
  term: string;
  definition: string;
  explanation?: string;
}

export const TERMS: Record<string, TermEntry> = {
  amortizacao: {
    term: "Amortização",
    definition:
      "Parte da parcela que efetivamente reduz o saldo devedor. Não inclui juros.",
    explanation:
      "Cada parcela tem duas partes: amortização (o quanto você está efetivamente " +
      "pagando da dívida) e juros (o custo do dinheiro emprestado). " +
      "Amortização reduz o saldo devedor. Juros é o lucro de quem emprestou. " +
      "Quanto mais rápido você amortiza, menos juros paga no total.",
  },
  cet: {
    term: "CET (Custo Efetivo Total)",
    definition:
      "Percentual que inclui todos os custos do empréstimo: juros, tarifas, seguros, IOF. Obrigatório por lei. Use para comparar propostas de bancos diferentes.",
    explanation:
      "Custo Efetivo Total. Inclui não só os juros, mas também tarifas, seguros, " +
      "e outras cobranças do empréstimo. É obrigatório por lei (Resolução 3.517 do Bacen). " +
      "É o número que você deve usar para comparar empréstimos de bancos diferentes. " +
      "Nesta calculadora, mostramos apenas os juros - o CET real depende de cada instituição.",
  },
  iof: {
    term: "IOF (Imposto sobre Operações Financeiras)",
    definition:
      "Imposto federal cobrado sobre operações de crédito. Incide sobre o valor financiado. Alíquota varia conforme o tipo de operação.",
  },
  juros_compostos: {
    term: "Juros compostos",
    definition:
      "Juros sobre juros. A cada período, os juros incidem sobre o saldo devedor (que já inclui juros anteriores não pagos). É o padrão em financiamentos bancários.",
  },
  juros_simples: {
    term: "Juros simples",
    definition:
      "Juros calculados sempre sobre o valor original do empréstimo, sem capitalização. Menos comum em bancos, mais comum em empréstimos informais.",
  },
  parcela: {
    term: "Parcela",
    definition:
      "Valor pago periodicamente. Composta de amortização + juros. Pode ser fixa (Price), decrescente (SAC), ou mista (SAM).",
  },
  price: {
    term: "Price (Tabela Price / Sistema Francês)",
    definition:
      "Sistema com parcelas fixas. No início, a maior parte da parcela é juros. Com o tempo, a proporção se inverte. Mais usado em financiamentos de veículos.",
    explanation:
      "Sistema de amortização com parcelas fixas. O valor da prestação não muda, " +
      "mas a composição sim: no início, você paga mais juros e menos amortização. " +
      "No final, a proporção se inverte. É o sistema mais usado em financiamentos " +
      "de veículos e empréstimos pessoais no Brasil. Também chamado de Sistema Francês.",
  },
  sac: {
    term: "SAC (Sistema de Amortização Constante)",
    definition:
      "A amortização é fixa, os juros diminuem com o saldo. Parcelas decrescentes. Padrão da Caixa para financiamento imobiliário.",
    explanation:
      "Sistema de Amortização Constante. A amortização (quanto você abate da dívida) " +
      "é igual todo mês. Como os juros incidem sobre o saldo devedor, que diminui, " +
      "as parcelas vão caindo ao longo do tempo. A primeira parcela é a maior. " +
      "É o sistema padrão da Caixa para financiamento imobiliário.",
  },
  sam: {
    term: "SAM (Sistema de Amortização Misto)",
    definition:
      "Média entre Price e SAC. Parcela = (parcela Price + parcela SAC) / 2. Criado pela Caixa Econômica Federal.",
    explanation:
      "Sistema de Amortização Misto. É literalmente a média aritmética entre " +
      "Price e SAC: cada parcela é (parcela Price + parcela SAC) / 2. " +
      "Foi criado pela Caixa Econômica Federal como meio-termo. " +
      "As parcelas começam menores que no SAC e terminam menores que na Price.",
  },
  simples: {
    term: "Juros Simples (sistema)",
    definition:
      "Juros calculados sobre o valor original todo mês. Custo total geralmente maior que Price ou SAC.",
    explanation:
      "Os juros são calculados sempre sobre o valor original do empréstimo, " +
      "não sobre o saldo devedor. Isso significa que você paga a mesma quantia " +
      "de juros todo mês, independente de quanto já amortizou. " +
      "Comum em empréstimos informais e entre pessoas. O custo total é geralmente " +
      "maior que Price ou SAC para o mesmo prazo e taxa.",
  },
  saldo_devedor: {
    term: "Saldo devedor",
    definition:
      "Quanto você ainda deve. Começa no valor do empréstimo e diminui conforme você amortiza. Os juros incidem sobre esse saldo.",
  },
  taxa: {
    term: "Taxa nominal vs taxa efetiva",
    definition:
      "Taxa nominal é a anunciada. Taxa efetiva considera a capitalização. Exemplo: 1% ao mês nominal = 12,68% ao ano efetiva (não 12%).",
    explanation:
      "Cuidado: 1% ao mês NÃO é 12% ao ano. Por causa dos juros compostos, " +
      "1% ao mês equivale a ~12,68% ao ano. A fórmula é: " +
      "taxa anual = (1 + taxa mensal)^12 - 1. " +
      "Bancos costumam anunciar a taxa mensal, que parece menor. " +
      "Compare sempre usando a mesma base.",
  },
  armadilhas: {
    term: "Armadilhas comuns",
    definition: "Erros frequentes ao comparar empréstimos.",
    explanation:
      "1) Confundir taxa mensal com anual - 2% ao mês = 26,8% ao ano, não 24%. " +
      "2) Olhar só o valor da parcela sem ver o total pago. " +
      "3) Prazo longo reduz parcela mas explode os juros totais. " +
      "4) 'Sem juros' no cartão geralmente tem juros embutidos no preço. " +
      "5) Comparar empréstimos pelo valor da parcela em vez do CET.",
  },
};
