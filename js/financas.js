// Regras de negócio do Controle Financeiro.
//
// Este arquivo não mexe na tela nem no localStorage: só recebe dados e
// devolve resultados. Isso permite testar cada regra com `node --test`
// (veja a pasta test/) sem abrir o navegador.

export const CATEGORIAS_DESPESA = [
  "Moradia",
  "Alimentação",
  "Transporte",
  "Saúde",
  "Educação",
  "Lazer",
  "Assinaturas",
  "Compras",
  "Outros",
];

export const CATEGORIAS_RECEITA = ["Salário", "Freela", "Investimentos", "Outros"];

// Cor de cada categoria nos gráficos (mesma ordem de CATEGORIAS_DESPESA).
export const CORES_CATEGORIA = {
  Moradia: "#f97316",
  Alimentação: "#facc15",
  Transporte: "#38bdf8",
  Saúde: "#f472b6",
  Educação: "#a78bfa",
  Lazer: "#34d399",
  Assinaturas: "#fb7185",
  Compras: "#2dd4bf",
  Outros: "#94a3b8",
};

// ------------------------------------------------------------------
// Datas (sempre texto "AAAA-MM-DD", no fuso de quem usa o app)
// ------------------------------------------------------------------

const pad = (n) => String(n).padStart(2, "0");

export function paraISO(data) {
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}`;
}

export function hojeISO(agora = new Date()) {
  return paraISO(agora);
}

export function dataValida(texto) {
  if (typeof texto !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [ano, mes, dia] = texto.split("-").map(Number);
  const d = new Date(ano, mes - 1, dia);
  return d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia;
}

export function mesDe(dataISO) {
  return String(dataISO).slice(0, 7);
}

export function diasNoMes(mes) {
  const [ano, m] = mes.split("-").map(Number);
  return new Date(ano, m, 0).getDate();
}

// Soma (ou subtrai) meses de um "AAAA-MM".
export function somarMeses(mes, quantidade) {
  const [ano, m] = mes.split("-").map(Number);
  const d = new Date(ano, m - 1 + quantidade, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

// Dia "dia" do mês, ajustado ao último dia quando o mês é mais curto
// (conta do dia 31 cai em 30/04 e em 28/02).
export function dataNoMes(mes, dia) {
  return `${mes}-${pad(Math.min(Math.max(1, dia), diasNoMes(mes)))}`;
}

const NOMES_MES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

export function nomeMes(mes, { curto = false } = {}) {
  const [ano, m] = mes.split("-").map(Number);
  const nome = NOMES_MES[m - 1];
  if (!nome) return mes;
  if (curto) return nome.slice(0, 3);
  return `${nome[0].toUpperCase()}${nome.slice(1)} de ${ano}`;
}

export function formatarData(dataISO) {
  if (!dataValida(dataISO)) return "Sem data";
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

// ------------------------------------------------------------------
// Dinheiro
// ------------------------------------------------------------------

const formatoReal = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatarDinheiro(valor) {
  return formatoReal.format(Number(valor) || 0);
}

// Trabalha em centavos para não acumular erros de ponto flutuante
// (0,1 + 0,2 não dá 0,3 em JavaScript).
export const centavos = (valor) => Math.round(Number(valor) * 100);
export const reais = (c) => c / 100;

// Lê valores digitados ou vindos de extrato: 45 · 45.90 · 45,90 ·
// 1.500,50 · R$ 2.000 · -30,00. Devolve NaN quando não é número.
export function lerValor(texto) {
  if (typeof texto === "number") return texto;
  let limpo = String(texto ?? "").trim().replace(/^R\$\s*/i, "").replace(/\s/g, "");
  if (limpo === "") return NaN;
  if (limpo.includes(",")) {
    limpo = limpo.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(limpo)) {
    limpo = limpo.replace(/\./g, "");
  }
  return /^-?\d+(\.\d+)?$/.test(limpo) ? Number(limpo) : NaN;
}

// ------------------------------------------------------------------
// Transações
// ------------------------------------------------------------------

export function criarId(prefixo = "t") {
  return `${prefixo}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function ehDespesa(t) {
  return t.tipo === "despesa" || (!t.tipo && Boolean(t.categoria));
}

// Garante o formato atual em dados de versões antigas do app.
export function normalizarTransacao(t, hoje = hojeISO()) {
  if (!t || typeof t !== "object") return null;
  const valor = Math.abs(Number(t.valor));
  if (!Number.isFinite(valor) || valor <= 0) return null;
  // Valor negativo sem tipo informado é uma saída (como nos extratos de banco).
  const tipo = ehDespesa(t) || (!t.tipo && Number(t.valor) < 0) ? "despesa" : "receita";
  return {
    ...t,
    id: t.id || criarId(),
    descricao: String(t.descricao || "Sem descrição").slice(0, 120),
    valor: reais(centavos(valor)),
    tipo,
    categoria: t.categoria || (tipo === "despesa" ? "Outros" : "Outros"),
    data: dataValida(t.data) ? t.data : hoje,
  };
}

const sinal = (t) => (ehDespesa(t) ? -1 : 1);

export function totais(lista) {
  let receitas = 0;
  let despesas = 0;
  for (const t of lista) {
    if (ehDespesa(t)) despesas += centavos(t.valor);
    else receitas += centavos(t.valor);
  }
  return { receitas: reais(receitas), despesas: reais(despesas), saldo: reais(receitas - despesas) };
}

export function doMes(lista, mes) {
  return lista.filter((t) => mesDe(t.data) === mes);
}

// Saldo de verdade = tudo o que já aconteceu até hoje. Lançamentos com
// data futura (parcelas, contas agendadas) ainda não saíram da conta.
export function saldoAte(lista, dataISO) {
  return reais(
    lista.filter((t) => t.data <= dataISO).reduce((acc, t) => acc + sinal(t) * centavos(t.valor), 0)
  );
}

export function gastosPorCategoria(lista) {
  const mapa = new Map();
  for (const t of lista) {
    if (!ehDespesa(t)) continue;
    const cat = t.categoria || "Outros";
    mapa.set(cat, (mapa.get(cat) || 0) + centavos(t.valor));
  }
  return [...mapa.entries()]
    .map(([categoria, c]) => ({ categoria, valor: reais(c) }))
    .sort((a, b) => b.valor - a.valor);
}

// Receitas e despesas de cada um dos últimos `quantidade` meses.
export function serieMensal(lista, mesFinal, quantidade = 6) {
  const meses = [];
  for (let i = quantidade - 1; i >= 0; i--) meses.push(somarMeses(mesFinal, -i));
  return meses.map((mes) => ({ mes, ...totais(doMes(lista, mes)) }));
}

// Saldo no fim de cada dia do mês (para o gráfico de linha).
export function saldoDiario(lista, mes) {
  const dias = diasNoMes(mes);
  const inicio = saldoAte(lista, `${somarMeses(mes, 0)}-00`);
  const porDia = new Array(dias).fill(0);
  for (const t of doMes(lista, mes)) {
    const dia = Number(t.data.slice(8, 10));
    porDia[dia - 1] += sinal(t) * centavos(t.valor);
  }
  let acc = centavos(inicio);
  return porDia.map((c, i) => {
    acc += c;
    return { dia: i + 1, saldo: reais(acc) };
  });
}

export function filtrar(lista, { busca = "", tipo = "todos", categoria = "" } = {}) {
  const termo = semAcento(busca.trim().toLowerCase());
  return lista.filter((t) => {
    if (tipo !== "todos" && t.tipo !== tipo) return false;
    if (categoria && t.categoria !== categoria) return false;
    if (termo && !semAcento(`${t.descricao} ${t.categoria}`.toLowerCase()).includes(termo)) return false;
    return true;
  });
}

// Agrupa por dia, do mais recente para o mais antigo.
export function agruparPorDia(lista) {
  const ordenada = [...lista].sort((a, b) => b.data.localeCompare(a.data) || (b.criadoEm || 0) - (a.criadoEm || 0));
  const grupos = [];
  for (const t of ordenada) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.data === t.data) ultimo.itens.push(t);
    else grupos.push({ data: t.data, itens: [t] });
  }
  return grupos.map((g) => ({ ...g, total: totais(g.itens).saldo }));
}

// ------------------------------------------------------------------
// Parcelas: "12x de uma compra de R$ 1.000" vira 12 lançamentos
// ------------------------------------------------------------------

export function gerarParcelas({ descricao, valorTotal, parcelas, data, categoria, tipo = "despesa" }) {
  const n = Math.max(2, Math.min(48, Math.round(Number(parcelas))));
  const total = centavos(valorTotal);
  const base = Math.floor(total / n);
  const sobra = total - base * n; // centavos que não dividem certinho vão na 1ª parcela
  const grupoId = criarId("g");
  const dia = Number(data.slice(8, 10));
  return Array.from({ length: n }, (_, i) => ({
    id: criarId(),
    descricao: `${descricao} (${i + 1}/${n})`,
    valor: reais(base + (i === 0 ? sobra : 0)),
    tipo,
    categoria,
    data: dataNoMes(somarMeses(mesDe(data), i), dia),
    grupoId,
    parcela: { atual: i + 1, total: n },
  }));
}

// ------------------------------------------------------------------
// Contas fixas (recorrências): aluguel, salário, assinaturas...
// ------------------------------------------------------------------

export function criarRecorrencia({ descricao, valor, tipo, categoria, data }) {
  return {
    id: criarId("r"),
    descricao,
    valor: reais(centavos(valor)),
    tipo,
    categoria,
    dia: Number(data.slice(8, 10)),
    inicio: mesDe(data),
    ativa: true,
  };
}

// Cria os lançamentos das contas fixas que ainda não existem, do mês de
// início até `ateMes` (inclusive). Nunca duplica: cada lançamento gerado
// guarda recorrenciaId + mês de referência.
export function gerarLancamentosRecorrentes(recorrencias, transacoes, ateMes) {
  const existentes = new Set(
    transacoes.filter((t) => t.recorrenciaId).map((t) => `${t.recorrenciaId}|${t.referencia}`)
  );
  const novos = [];
  for (const r of recorrencias) {
    if (!r.ativa) continue;
    const fim = r.fim && r.fim < ateMes ? r.fim : ateMes;
    for (let mes = r.inicio; mes <= fim; mes = somarMeses(mes, 1)) {
      // "puladas": meses em que a pessoa excluiu o lançamento de propósito.
      if (existentes.has(`${r.id}|${mes}`) || (r.puladas || []).includes(mes)) continue;
      novos.push({
        id: criarId(),
        descricao: r.descricao,
        valor: r.valor,
        tipo: r.tipo,
        categoria: r.categoria,
        data: dataNoMes(mes, r.dia),
        recorrenciaId: r.id,
        referencia: mes,
      });
    }
  }
  return novos;
}

// ------------------------------------------------------------------
// Projeção do fim do mês
// ------------------------------------------------------------------

// Quanto deve sobrar no fim do mês:
// - saldo de hoje;
// - + lançamentos já agendados até o fim do mês (parcelas, contas fixas);
// - - gastos do dia a dia no mesmo ritmo dos dias que já passaram
//   (só despesas avulsas: contas fixas e parcelas já entram acima).
export function projetarFimDoMes(lista, hoje = hojeISO()) {
  const mes = mesDe(hoje);
  const fimDoMes = dataNoMes(mes, 31);
  const diaHoje = Number(hoje.slice(8, 10));
  const dias = diasNoMes(mes);
  const restantes = dias - diaHoje;

  const saldoHoje = saldoAte(lista, hoje);
  const agendados = lista.filter((t) => t.data > hoje && t.data <= fimDoMes);
  const totalAgendado = agendados.reduce((acc, t) => acc + sinal(t) * centavos(t.valor), 0);

  const avulsasDoMes = doMes(lista, mes).filter(
    (t) => ehDespesa(t) && t.data <= hoje && !t.recorrenciaId && !t.grupoId
  );
  const gastoAvulso = avulsasDoMes.reduce((acc, t) => acc + centavos(t.valor), 0);
  const ritmoDiario = diaHoje > 0 ? gastoAvulso / diaHoje : 0;
  const ritmoProjetado = Math.round(ritmoDiario * restantes);

  return {
    saldoHoje,
    agendado: reais(totalAgendado),
    qtdAgendados: agendados.length,
    gastoDiarioMedio: reais(Math.round(ritmoDiario)),
    ritmoProjetado: reais(ritmoProjetado),
    saldoProjetado: reais(centavos(saldoHoje) + totalAgendado - ritmoProjetado),
    diasRestantes: restantes,
  };
}

// ------------------------------------------------------------------
// Orçamento por categoria (limite mensal)
// ------------------------------------------------------------------

export function situacaoOrcamentos(orcamentos, listaDoMes) {
  const gastos = new Map(gastosPorCategoria(listaDoMes).map((g) => [g.categoria, g.valor]));
  return Object.entries(orcamentos)
    .filter(([, limite]) => Number(limite) > 0)
    .map(([categoria, limite]) => {
      const gasto = gastos.get(categoria) || 0;
      const percentual = (gasto / limite) * 100;
      const estado = percentual >= 100 ? "estourado" : percentual >= 80 ? "alerta" : "ok";
      return { categoria, limite, gasto, restante: reais(centavos(limite) - centavos(gasto)), percentual, estado };
    })
    .sort((a, b) => b.percentual - a.percentual);
}

// ------------------------------------------------------------------
// Insights: frases curtas sobre o mês
// ------------------------------------------------------------------

export function gerarInsights(lista, mes) {
  const atual = doMes(lista, mes);
  const anterior = doMes(lista, somarMeses(mes, -1));
  const insights = [];

  const cats = gastosPorCategoria(atual);
  if (cats.length) {
    const total = cats.reduce((a, c) => a + c.valor, 0);
    const maior = cats[0];
    insights.push({
      tipo: "info",
      texto: `${maior.categoria} é seu maior gasto: ${Math.round((maior.valor / total) * 100)}% das despesas do mês.`,
    });
  }

  const antes = new Map(gastosPorCategoria(anterior).map((c) => [c.categoria, c.valor]));
  let maiorAlta = null;
  for (const c of cats) {
    const base = antes.get(c.categoria);
    if (!base || base < 50) continue;
    const alta = (c.valor - base) / base;
    if (alta > 0.2 && (!maiorAlta || alta > maiorAlta.alta)) maiorAlta = { ...c, alta };
  }
  if (maiorAlta) {
    insights.push({
      tipo: "alerta",
      texto: `Gastos com ${maiorAlta.categoria} subiram ${Math.round(maiorAlta.alta * 100)}% em relação a ${nomeMes(somarMeses(mes, -1)).split(" ")[0].toLowerCase()}.`,
    });
  }

  const t = totais(atual);
  if (t.receitas > 0) {
    const taxa = (t.receitas - t.despesas) / t.receitas;
    insights.push(
      taxa >= 0
        ? { tipo: "bom", texto: `Você guardou ${Math.round(taxa * 100)}% do que entrou este mês.` }
        : { tipo: "alerta", texto: `Você gastou ${formatarDinheiro(t.despesas - t.receitas)} a mais do que entrou este mês.` }
    );
  }

  const assinaturas = atual.filter((x) => ehDespesa(x) && x.categoria === "Assinaturas");
  if (assinaturas.length >= 2) {
    insights.push({
      tipo: "info",
      texto: `${assinaturas.length} assinaturas somam ${formatarDinheiro(totais(assinaturas).despesas)} por mês.`,
    });
  }

  return insights;
}

// ------------------------------------------------------------------
// Categorização automática pelo texto da descrição
// ------------------------------------------------------------------

const PALAVRAS_CATEGORIA = [
  ["Alimentação", ["ifood", "rappi", "mercado", "supermercado", "padaria", "restaurante", "lanche", "pizza", "acougue", "hortifruti", "atacadao", "assai", "carrefour", "pao de acucar", "burger", "mc donalds", "mcdonalds"]],
  ["Transporte", ["uber", "99", "99app", "taxi", "combustivel", "gasolina", "posto", "estacionamento", "pedagio", "metro", "onibus", "bilhete unico", "sem parar", "shell", "ipiranga"]],
  ["Moradia", ["aluguel", "condominio", "luz", "energia", "enel", "cemig", "agua", "sabesp", "gas", "iptu", "internet", "vivo fibra", "claro"]],
  ["Saúde", ["farmacia", "drogaria", "droga raia", "drogasil", "medico", "consulta", "exame", "dentista", "plano de saude", "unimed", "academia", "smart fit"]],
  ["Educação", ["curso", "faculdade", "escola", "livro", "udemy", "alura", "mensalidade"]],
  ["Assinaturas", ["netflix", "spotify", "disney", "prime video", "amazon prime", "hbo", "max", "youtube premium", "apple", "icloud", "google one", "chatgpt", "deezer", "globoplay"]],
  ["Lazer", ["cinema", "show", "ingresso", "bar", "viagem", "hotel", "airbnb", "steam", "playstation", "xbox"]],
  ["Compras", ["shopee", "mercado livre", "amazon", "magalu", "shein", "aliexpress", "americanas", "renner", "riachuelo", "loja"]],
];

const PALAVRAS_RECEITA = [
  ["Salário", ["salario", "pagamento", "holerite", "folha"]],
  ["Freela", ["freela", "freelance", "projeto", "servico", "cliente"]],
  ["Investimentos", ["rendimento", "dividendo", "juros", "cdb", "tesouro", "resgate"]],
];

export function semAcento(texto) {
  return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Devolve a categoria provável ou null. Compara palavras inteiras para
// "bar" não casar com "barbearia".
export function sugerirCategoria(descricao, tipo = "despesa") {
  const texto = ` ${semAcento(String(descricao).toLowerCase()).replace(/[^a-z0-9]+/g, " ")} `;
  const tabela = tipo === "receita" ? PALAVRAS_RECEITA : PALAVRAS_CATEGORIA;
  for (const [categoria, palavras] of tabela) {
    if (palavras.some((p) => texto.includes(` ${p} `))) return categoria;
  }
  return null;
}

// ------------------------------------------------------------------
// CSV (importar extrato e exportar relatório)
// ------------------------------------------------------------------

// Divide uma linha respeitando aspas: "Mercado, centro",10 -> 2 campos.
export function dividirLinhaCSV(linha, separador = ",") {
  const campos = [];
  let atual = "";
  let aspas = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (aspas) {
      if (c === '"' && linha[i + 1] === '"') {
        atual += '"';
        i++;
      } else if (c === '"') aspas = false;
      else atual += c;
    } else if (c === '"') aspas = true;
    else if (c === separador) {
      campos.push(atual);
      atual = "";
    } else atual += c;
  }
  campos.push(atual);
  return campos.map((c) => c.trim());
}

// Aceita data AAAA-MM-DD ou DD/MM/AAAA (formato dos bancos brasileiros).
export function lerData(texto) {
  const t = String(texto || "").trim();
  if (dataValida(t)) return t;
  const m = t.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m && dataValida(`${m[3]}-${m[2]}-${m[1]}`)) return `${m[3]}-${m[2]}-${m[1]}`;
  return null;
}

// Formato: descricao,valor,tipo,categoria,data (cabeçalho opcional).
// Também aceita ";" como separador e valor negativo sem tipo (= despesa),
// que é como muitos bancos exportam o extrato.
export function importarCSV(texto, hoje = hojeISO()) {
  const linhas = String(texto).replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  if (!linhas.length) return { transacoes: [], ignoradas: 0 };
  const separador = (linhas[0].match(/;/g) || []).length > (linhas[0].match(/,/g) || []).length ? ";" : ",";
  const transacoes = [];
  let ignoradas = 0;

  linhas.forEach((linha, i) => {
    const [descricao = "", valorTxt = "", tipoTxt = "", categoriaTxt = "", dataTxt = ""] = dividirLinhaCSV(linha, separador);
    // Cabeçalho: primeira linha que fala de descrição/valor e não tem número.
    if (i === 0 && /descri|valor|data/.test(semAcento(linha.toLowerCase())) && !Number.isFinite(lerValor(valorTxt))) return;

    const bruto = lerValor(valorTxt);
    let tipo = semAcento(tipoTxt.toLowerCase());
    if (tipo !== "receita" && tipo !== "despesa") tipo = bruto < 0 ? "despesa" : tipoTxt ? "" : "receita";
    const valor = Math.abs(bruto);

    if (!descricao || !Number.isFinite(valor) || valor <= 0 || !tipo) {
      ignoradas++;
      return;
    }

    const lista = tipo === "despesa" ? CATEGORIAS_DESPESA : CATEGORIAS_RECEITA;
    const categoria = lista.includes(categoriaTxt) ? categoriaTxt : sugerirCategoria(descricao, tipo) || "Outros";

    transacoes.push({
      id: criarId(),
      descricao: descricao.slice(0, 120),
      valor: reais(centavos(valor)),
      tipo,
      categoria,
      data: lerData(dataTxt) || hoje,
    });
  });

  return { transacoes, ignoradas };
}

// Campos que começam com = + - @ viram fórmula no Excel: um "'" na frente
// impede que um extrato malicioso execute algo ao ser aberto (CSV injection).
export function escaparCSV(valor) {
  let texto = String(valor ?? "");
  if (/^[=+\-@]/.test(texto)) texto = `'${texto}`;
  return /[",;\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

export function exportarCSV(lista) {
  const linhas = ["descricao,valor,tipo,categoria,data"];
  for (const t of [...lista].sort((a, b) => a.data.localeCompare(b.data))) {
    linhas.push([t.descricao, Number(t.valor).toFixed(2), t.tipo, t.categoria || "", t.data].map(escaparCSV).join(","));
  }
  return `\uFEFF${linhas.join("\r\n")}\r\n`;
}
