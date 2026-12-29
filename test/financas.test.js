import test from "node:test";
import assert from "node:assert/strict";

import {
  lerValor,
  totais,
  saldoAte,
  gastosPorCategoria,
  serieMensal,
  saldoDiario,
  filtrar,
  agruparPorDia,
  gerarParcelas,
  criarRecorrencia,
  gerarLancamentosRecorrentes,
  projetarFimDoMes,
  situacaoOrcamentos,
  gerarInsights,
  sugerirCategoria,
  importarCSV,
  exportarCSV,
  escaparCSV,
  dividirLinhaCSV,
  normalizarTransacao,
  dataNoMes,
  somarMeses,
  lerData,
  formatarDinheiro,
} from "../js/financas.js";

const t = (descricao, valor, tipo, data, extra = {}) => ({
  id: descricao + data,
  descricao,
  valor,
  tipo,
  categoria: tipo === "despesa" ? "Outros" : "Salário",
  data,
  ...extra,
});

test("lerValor entende os formatos que as pessoas digitam", () => {
  const casos = {
    "45": 45,
    "45.90": 45.9,
    "45,90": 45.9,
    "1.500,50": 1500.5,
    "R$ 2.000": 2000,
    "1.250.000": 1250000,
    "-30,00": -30,
    "abc": NaN,
    "": NaN,
    "12abc": NaN,
  };
  for (const [entrada, esperado] of Object.entries(casos)) {
    assert.ok(Object.is(lerValor(entrada), esperado), `${entrada} -> ${lerValor(entrada)}`);
  }
});

test("formatarDinheiro usa o padrão brasileiro", () => {
  assert.equal(formatarDinheiro(1253.35).replace(/\s/g, " "), "R$ 1.253,35");
});

test("totais não acumula erro de ponto flutuante", () => {
  const lista = [t("a", 0.1, "receita", "2026-01-01"), t("b", 0.2, "receita", "2026-01-01")];
  assert.equal(totais(lista).receitas, 0.3);
});

test("saldoAte ignora lançamentos futuros (parcelas e contas agendadas)", () => {
  const lista = [
    t("Salário", 5000, "receita", "2026-12-05"),
    t("Mercado", 300, "despesa", "2026-12-10"),
    t("Parcela", 100, "despesa", "2026-12-28"),
  ];
  assert.equal(saldoAte(lista, "2026-12-20"), 4700);
  assert.equal(saldoAte(lista, "2026-12-31"), 4600);
});

test("gastosPorCategoria soma e ordena do maior para o menor", () => {
  const lista = [
    { ...t("x", 50, "despesa", "2026-12-01"), categoria: "Lazer" },
    { ...t("y", 200, "despesa", "2026-12-02"), categoria: "Moradia" },
    { ...t("z", 30, "despesa", "2026-12-03"), categoria: "Lazer" },
    t("s", 1000, "receita", "2026-12-01"),
  ];
  assert.deepEqual(gastosPorCategoria(lista), [
    { categoria: "Moradia", valor: 200 },
    { categoria: "Lazer", valor: 80 },
  ]);
});

test("serieMensal devolve os meses em ordem, inclusive vazios e virando o ano", () => {
  const serie = serieMensal([t("s", 100, "receita", "2026-01-10")], "2026-02", 3);
  assert.deepEqual(serie.map((m) => m.mes), ["2025-12", "2026-01", "2026-02"]);
  assert.equal(serie[1].receitas, 100);
  assert.equal(serie[2].receitas, 0);
});

test("saldoDiario parte do saldo acumulado dos meses anteriores", () => {
  const lista = [t("s", 1000, "receita", "2026-11-05"), t("m", 100, "despesa", "2026-12-03")];
  const dias = saldoDiario(lista, "2026-12");
  assert.equal(dias.length, 31);
  assert.equal(dias[0].saldo, 1000);
  assert.equal(dias[2].saldo, 900);
  assert.equal(dias[30].saldo, 900);
});

test("filtrar busca sem diferenciar acento e maiúscula", () => {
  const lista = [
    { ...t("Pão de Açúcar", 50, "despesa", "2026-12-01"), categoria: "Alimentação" },
    t("Salário", 3000, "receita", "2026-12-01"),
  ];
  assert.equal(filtrar(lista, { busca: "acucar" }).length, 1);
  assert.equal(filtrar(lista, { busca: "alimentacao" }).length, 1);
  assert.equal(filtrar(lista, { tipo: "receita" }).length, 1);
  assert.equal(filtrar(lista, { categoria: "Alimentação" }).length, 1);
});

test("agruparPorDia agrupa do mais recente para o mais antigo com total do dia", () => {
  const grupos = agruparPorDia([
    t("a", 10, "despesa", "2026-12-01"),
    t("b", 100, "receita", "2026-12-03"),
    t("c", 5, "despesa", "2026-12-03"),
  ]);
  assert.deepEqual(grupos.map((g) => g.data), ["2026-12-03", "2026-12-01"]);
  assert.equal(grupos[0].total, 95);
});

test("gerarParcelas divide sem perder centavos e respeita o fim do mês", () => {
  const parcelas = gerarParcelas({
    descricao: "Notebook",
    valorTotal: 1000,
    parcelas: 3,
    data: "2026-01-31",
    categoria: "Compras",
  });
  assert.equal(parcelas.length, 3);
  assert.deepEqual(parcelas.map((p) => p.valor), [333.34, 333.33, 333.33]);
  assert.equal(parcelas.reduce((a, p) => a + Math.round(p.valor * 100), 0), 100000);
  assert.deepEqual(parcelas.map((p) => p.data), ["2026-01-31", "2026-02-28", "2026-03-31"]);
  assert.equal(parcelas[0].descricao, "Notebook (1/3)");
  assert.ok(parcelas.every((p) => p.grupoId === parcelas[0].grupoId));
});

test("contas fixas geram um lançamento por mês, sem duplicar", () => {
  const aluguel = criarRecorrencia({
    descricao: "Aluguel",
    valor: 1500,
    tipo: "despesa",
    categoria: "Moradia",
    data: "2026-10-31",
  });
  const primeira = gerarLancamentosRecorrentes([aluguel], [], "2026-12");
  assert.deepEqual(primeira.map((l) => l.data), ["2026-10-31", "2026-11-30", "2026-12-31"]);

  const segunda = gerarLancamentosRecorrentes([aluguel], primeira, "2027-01");
  assert.deepEqual(segunda.map((l) => l.referencia), ["2027-01"]);

  const pausada = gerarLancamentosRecorrentes([{ ...aluguel, ativa: false }], [], "2026-12");
  assert.equal(pausada.length, 0);

  const pulada = gerarLancamentosRecorrentes([{ ...aluguel, puladas: ["2026-11"] }], [], "2026-12");
  assert.deepEqual(pulada.map((l) => l.referencia), ["2026-10", "2026-12"], "mês excluído não volta");

  const encerrada = gerarLancamentosRecorrentes([{ ...aluguel, fim: "2026-11" }], [], "2027-03");
  assert.equal(encerrada.length, 2);
});

test("projetarFimDoMes soma o agendado e o ritmo de gastos avulsos", () => {
  const lista = [
    t("Salário", 5000, "receita", "2026-12-05"),
    t("Mercado", 1000, "despesa", "2026-12-08"), // avulsa: 1000 em 10 dias = 100/dia
    t("Aluguel", 1500, "despesa", "2026-12-20", { recorrenciaId: "r1" }),
    t("TV (2/10)", 200, "despesa", "2026-12-25", { grupoId: "g1" }),
    t("Janeiro", 999, "despesa", "2027-01-02"),
  ];
  const p = projetarFimDoMes(lista, "2026-12-10");
  assert.equal(p.saldoHoje, 4000);
  assert.equal(p.agendado, -1700);
  assert.equal(p.qtdAgendados, 2);
  assert.equal(p.gastoDiarioMedio, 100);
  assert.equal(p.diasRestantes, 21);
  assert.equal(p.ritmoProjetado, 2100);
  assert.equal(p.saldoProjetado, 4000 - 1700 - 2100);
});

test("situacaoOrcamentos classifica ok, alerta e estourado", () => {
  const lista = [
    { ...t("a", 90, "despesa", "2026-12-01"), categoria: "Lazer" },
    { ...t("b", 300, "despesa", "2026-12-01"), categoria: "Alimentação" },
  ];
  const s = situacaoOrcamentos({ Lazer: 100, Alimentação: 250, Transporte: 200, Saúde: 0 }, lista);
  const por = Object.fromEntries(s.map((x) => [x.categoria, x]));
  assert.equal(por.Lazer.estado, "alerta");
  assert.equal(por.Alimentação.estado, "estourado");
  assert.equal(por.Alimentação.restante, -50);
  assert.equal(por.Transporte.estado, "ok");
  assert.equal(por.Saúde, undefined);
  assert.equal(s[0].categoria, "Alimentação");
});

test("gerarInsights aponta maior gasto, alta forte e taxa de economia", () => {
  const lista = [
    { ...t("m1", 200, "despesa", "2026-11-10"), categoria: "Alimentação" },
    { ...t("m2", 500, "despesa", "2026-12-10"), categoria: "Alimentação" },
    t("s", 2000, "receita", "2026-12-05"),
  ];
  const textos = gerarInsights(lista, "2026-12").map((i) => i.texto);
  assert.ok(textos.some((x) => x.includes("Alimentação é seu maior gasto")));
  assert.ok(textos.some((x) => x.includes("subiram 150%") && x.includes("novembro")));
  assert.ok(textos.some((x) => x.includes("guardou 75%")));
});

test("sugerirCategoria reconhece lojas e apps comuns", () => {
  assert.equal(sugerirCategoria("IFOOD *Restaurante"), "Alimentação");
  assert.equal(sugerirCategoria("Uber trip"), "Transporte");
  assert.equal(sugerirCategoria("Netflix.com"), "Assinaturas");
  assert.equal(sugerirCategoria("Drogasil 123"), "Saúde");
  assert.equal(sugerirCategoria("Conta de luz"), "Moradia");
  assert.equal(sugerirCategoria("Barbearia do Zé"), null, "bar não pode casar dentro de barbearia");
  assert.equal(sugerirCategoria("Salário dezembro", "receita"), "Salário");
});

test("dividirLinhaCSV respeita aspas e aspas escapadas", () => {
  assert.deepEqual(dividirLinhaCSV('"Mercado, centro",10,"diz ""oi"""'), ["Mercado, centro", "10", 'diz "oi"']);
  assert.deepEqual(dividirLinhaCSV("a;b;c", ";"), ["a", "b", "c"]);
});

test("lerData aceita AAAA-MM-DD e DD/MM/AAAA e recusa datas impossíveis", () => {
  assert.equal(lerData("2026-12-05"), "2026-12-05");
  assert.equal(lerData("05/12/2026"), "2026-12-05");
  assert.equal(lerData("31/02/2026"), null);
});

test("importarCSV lê extrato no formato do app e no formato de banco", () => {
  const app = importarCSV(
    'descricao,valor,tipo,categoria,data\nSalário,5000,receita,,2026-12-05\n"Mercado, centro","1.250,75",despesa,,2026-12-06\nLinha ruim,abc,despesa,,2026-12-10\n',
    "2026-12-29"
  );
  assert.equal(app.transacoes.length, 2);
  assert.equal(app.ignoradas, 1);
  assert.equal(app.transacoes[0].categoria, "Salário");
  assert.equal(app.transacoes[1].valor, 1250.75);
  assert.equal(app.transacoes[1].categoria, "Alimentação");

  const banco = importarCSV("Data;Descrição;Valor\nUBER TRIP;-23,90;;;05/12/2026", "2026-12-29");
  assert.equal(banco.transacoes.length, 1);
  assert.equal(banco.ignoradas, 0, "cabeçalho não conta como linha com problema");
  assert.equal(banco.transacoes[0].tipo, "despesa");
  assert.equal(banco.transacoes[0].valor, 23.9);
});

test("exportar e importar de volta preserva os dados", () => {
  const lista = [
    { ...t("Café, padaria", 12.5, "despesa", "2026-12-02"), categoria: "Alimentação" },
    t("Salário", 3000, "receita", "2026-12-01"),
  ];
  const volta = importarCSV(exportarCSV(lista), "2026-12-29").transacoes;
  assert.deepEqual(
    volta.map((x) => [x.descricao, x.valor, x.tipo, x.categoria, x.data]),
    [
      ["Salário", 3000, "receita", "Salário", "2026-12-01"],
      ["Café, padaria", 12.5, "despesa", "Alimentação", "2026-12-02"],
    ]
  );
});

test("escaparCSV neutraliza fórmulas (CSV injection)", () => {
  assert.equal(escaparCSV("=HYPERLINK(\"x\")"), "\"'=HYPERLINK(\"\"x\"\")\"");
  assert.equal(escaparCSV("+55 11"), "'+55 11");
  assert.equal(escaparCSV("normal"), "normal");
});

test("normalizarTransacao conserta dados de versões antigas", () => {
  const antiga = normalizarTransacao({ descricao: "Mercado", valor: "45.5", categoria: "Alimentação" }, "2026-12-29");
  assert.equal(antiga.tipo, "despesa");
  assert.equal(antiga.valor, 45.5);
  assert.equal(antiga.data, "2026-12-29");
  assert.ok(antiga.id);
  assert.equal(normalizarTransacao({ descricao: "Taxa", valor: -5 }).tipo, "despesa");
  assert.equal(normalizarTransacao({ descricao: "x", valor: 0 }), null);
  assert.equal(normalizarTransacao(null), null);
});

test("datas: somarMeses e dataNoMes", () => {
  assert.equal(somarMeses("2026-12", 1), "2027-01");
  assert.equal(somarMeses("2026-01", -1), "2025-12");
  assert.equal(dataNoMes("2028-02", 31), "2028-02-29");
});
