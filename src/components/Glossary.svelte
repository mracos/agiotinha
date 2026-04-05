<script lang="ts">
  interface Term {
    term: string;
    definition: string;
  }

  const TERMS: Term[] = [
    { term: "Amortização", definition: "Parte da parcela que efetivamente reduz o saldo devedor. Não inclui juros." },
    { term: "CET (Custo Efetivo Total)", definition: "Percentual que inclui todos os custos do empréstimo: juros, tarifas, seguros, IOF. Obrigatório por lei. Use para comparar propostas de bancos diferentes." },
    { term: "IOF (Imposto sobre Operações Financeiras)", definition: "Imposto federal cobrado sobre operações de crédito. Incide sobre o valor financiado. Alíquota varia conforme o tipo de operação." },
    { term: "Juros compostos", definition: "Juros sobre juros. A cada período, os juros incidem sobre o saldo devedor (que já inclui juros anteriores não pagos). É o padrão em financiamentos bancários." },
    { term: "Juros simples", definition: "Juros calculados sempre sobre o valor original do empréstimo, sem capitalização. Menos comum em bancos, mais comum em empréstimos informais." },
    { term: "Parcela", definition: "Valor pago periodicamente. Composta de amortização + juros. Pode ser fixa (Price), decrescente (SAC), ou mista (SAM)." },
    { term: "Price (Tabela Price / Sistema Francês)", definition: "Sistema com parcelas fixas. No início, a maior parte da parcela é juros. Com o tempo, a proporção se inverte. Mais usado em financiamentos de veículos." },
    { term: "SAC (Sistema de Amortização Constante)", definition: "A amortização é fixa, os juros diminuem com o saldo. Parcelas decrescentes. Padrão da Caixa para financiamento imobiliário." },
    { term: "SAM (Sistema de Amortização Misto)", definition: "Média entre Price e SAC. Parcela = (parcela Price + parcela SAC) / 2. Criado pela Caixa Econômica Federal." },
    { term: "Saldo devedor", definition: "Quanto você ainda deve. Começa no valor do empréstimo e diminui conforme você amortiza. Os juros incidem sobre esse saldo." },
    { term: "Taxa nominal vs taxa efetiva", definition: "Taxa nominal é a anunciada. Taxa efetiva considera a capitalização. Exemplo: 1% ao mês nominal = 12,68% ao ano efetiva (não 12%)." },
  ];
</script>

<dl class="glossario">
  {#each TERMS as t}
    <div class="glossario-item">
      <dt>{t.term}</dt>
      <dd>{t.definition}</dd>
    </div>
  {/each}
</dl>
