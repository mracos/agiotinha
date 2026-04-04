interface Term {
  termo: string;
  definicao: string;
}

const TERMS: Term[] = [
  {
    termo: "Amortização",
    definicao:
      "Parte da parcela que efetivamente reduz o saldo devedor. Não inclui juros.",
  },
  {
    termo: "CET (Custo Efetivo Total)",
    definicao:
      "Percentual que inclui todos os custos do empréstimo: juros, tarifas, seguros, IOF. " +
      "Obrigatório por lei. Use para comparar propostas de bancos diferentes.",
  },
  {
    termo: "IOF (Imposto sobre Operações Financeiras)",
    definicao:
      "Imposto federal cobrado sobre operações de crédito. Incide sobre o valor financiado. " +
      "Alíquota varia conforme o tipo de operação.",
  },
  {
    termo: "Juros compostos",
    definicao:
      'Juros sobre juros. A cada período, os juros incidem sobre o saldo devedor ' +
      '(que já inclui juros anteriores não pagos). É o padrão em financiamentos bancários.',
  },
  {
    termo: "Juros simples",
    definicao:
      "Juros calculados sempre sobre o valor original do empréstimo, sem capitalização. " +
      "Menos comum em bancos, mais comum em empréstimos informais.",
  },
  {
    termo: "Parcela",
    definicao:
      "Valor pago periodicamente. Composta de amortização + juros. " +
      "Pode ser fixa (Price), decrescente (SAC), ou mista (SAM).",
  },
  {
    termo: "Price (Tabela Price / Sistema Francês)",
    definicao:
      "Sistema com parcelas fixas. No início, a maior parte da parcela é juros. " +
      "Com o tempo, a proporção se inverte. Mais usado em financiamentos de veículos.",
  },
  {
    termo: "SAC (Sistema de Amortização Constante)",
    definicao:
      "A amortização é fixa, os juros diminuem com o saldo. Parcelas decrescentes. " +
      "Padrão da Caixa para financiamento imobiliário.",
  },
  {
    termo: "SAM (Sistema de Amortização Misto)",
    definicao:
      "Média entre Price e SAC. Parcela = (parcela Price + parcela SAC) / 2. " +
      "Criado pela Caixa Econômica Federal.",
  },
  {
    termo: "Saldo devedor",
    definicao:
      "Quanto você ainda deve. Começa no valor do empréstimo e diminui conforme " +
      "você amortiza. Os juros incidem sobre esse saldo.",
  },
  {
    termo: "Taxa nominal vs taxa efetiva",
    definicao:
      "Taxa nominal é a anunciada. Taxa efetiva considera a capitalização. " +
      "Exemplo: 1% ao mês nominal = 12,68% ao ano efetiva (não 12%).",
  },
];

export function renderGlossary(): string {
  const items = TERMS.map(
    (t) => `
    <div class="glossario-item">
      <dt>${t.termo}</dt>
      <dd>${t.definicao}</dd>
    </div>
  `
  ).join("");

  return `
    <dl class="glossario">
      ${items}
    </dl>
  `;
}
