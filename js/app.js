// Tela do painel: liga os dados (dados.js), as regras (financas.js) e os
// gráficos (graficos.js) aos elementos do app.html.
//
// Regra de segurança: textos digitados ou importados entram na página só
// com textContent, nunca com innerHTML (proteção contra XSS).

import {
  CATEGORIAS_DESPESA,
  CATEGORIAS_RECEITA,
  CORES_CATEGORIA,
  hojeISO,
  mesDe,
  somarMeses,
  nomeMes,
  formatarDinheiro,
  formatarData,
  lerValor,
  dataValida,
  criarId,
  totais,
  doMes,
  saldoAte,
  gastosPorCategoria,
  serieMensal,
  saldoDiario,
  filtrar,
  agruparPorDia,
  gerarParcelas,
  criarRecorrencia,
  projetarFimDoMes,
  situacaoOrcamentos,
  gerarInsights,
  sugerirCategoria,
  importarCSV,
  exportarCSV,
  centavos,
  reais,
} from "./financas.js";
import { criarArmazem } from "./dados.js";
import { desenharRosca, desenharBarras, desenharLinhaSaldo } from "./graficos.js";

// ------------------------------------------------------------------
// Sessão
// ------------------------------------------------------------------

/* global usuarioAtual, sair */
const usuario = typeof usuarioAtual === "function" ? usuarioAtual() : null;
if (!usuario) {
  // Sem login: volta para a tela de entrada sem gravar nada.
  window.location.replace("login.html");
  throw new Error("Sem sessão");
}

const HOJE = hojeISO();
const armazem = criarArmazem(usuario.email, HOJE);
armazem.carregar();
// "dados" é o próprio estado do armazém: mudar aqui e chamar salvar() grava.
const dados = armazem.estado;

const ui = {
  mes: mesDe(HOJE),
  busca: "",
  tipo: "todos",
  categoria: "",
  editando: null, // transação em edição no modal
  tipoForm: "despesa",
  categoriaTocada: false,
};

const $ = (id) => document.getElementById(id);
const reduzirMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto != null) e.textContent = texto;
  return e;
}

// ------------------------------------------------------------------
// Números que "contam" até o valor (só na tela; respeita quem pediu
// menos animação no sistema).
// ------------------------------------------------------------------

const valoresAnteriores = new WeakMap();

function animarValor(elemento, valor, { sinal = false } = {}) {
  const formatar = (v) => (sinal && v > 0 ? "+" : "") + formatarDinheiro(v);
  const inicio = valoresAnteriores.get(elemento) ?? 0;
  valoresAnteriores.set(elemento, valor);
  // O texto final já fica certo para leitores de tela e para o caso de a
  // aba estar em segundo plano (onde o navegador pausa as animações).
  elemento.setAttribute("aria-label", formatar(valor));
  if (reduzirMovimento || inicio === valor || document.hidden) {
    elemento.textContent = formatar(valor);
    return;
  }
  const duracao = 700;
  const t0 = performance.now();
  const passo = (agora) => {
    if (valoresAnteriores.get(elemento) !== valor) return; // chegou valor novo
    const p = Math.min(1, (agora - t0) / duracao);
    const suave = 1 - Math.pow(1 - p, 3);
    elemento.textContent = formatar(inicio + (valor - inicio) * suave);
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
  // Garantia: mesmo sem quadros de animação, o valor final aparece.
  setTimeout(() => {
    if (valoresAnteriores.get(elemento) === valor) elemento.textContent = formatar(valor);
  }, duracao + 80);
}

// ------------------------------------------------------------------
// Aviso no rodapé (com "Desfazer")
// ------------------------------------------------------------------

let timerAviso = null;
function avisar(texto, { desfazer = null, tempo = 5000 } = {}) {
  const aviso = $("aviso");
  $("aviso-texto").textContent = texto;
  const acao = $("aviso-acao");
  acao.hidden = !desfazer;
  acao.onclick = desfazer
    ? () => {
        desfazer();
        aviso.hidden = true;
      }
    : null;
  aviso.hidden = false;
  aviso.classList.remove("entrando");
  void aviso.offsetWidth;
  aviso.classList.add("entrando");
  clearTimeout(timerAviso);
  timerAviso = setTimeout(() => (aviso.hidden = true), tempo);
}

function salvar() {
  if (!armazem.salvar()) avisar("Não foi possível salvar no navegador (armazenamento cheio ou bloqueado).");
}

// ------------------------------------------------------------------
// Desenho da tela
// ------------------------------------------------------------------

function render() {
  const lista = dados.transacoes;
  const doMesAtual = doMes(lista, ui.mes);
  const t = totais(doMesAtual);
  const ehMesCorrente = ui.mes === mesDe(HOJE);

  // Cabeçalho do mês
  $("mes-titulo").textContent = nomeMes(ui.mes);
  $("mes-titulo").classList.toggle("fora", !ehMesCorrente);
  document.title = `${nomeMes(ui.mes)} — Controle Financeiro`;

  // Saldo
  // Mês atual: saldo de hoje. Outros meses: saldo no último dia do mês
  // (nos meses futuros, considerando o que já está agendado).
  const saldo = saldoAte(lista, ehMesCorrente ? HOJE : `${ui.mes}-31`);
  const nomeCurto = nomeMes(ui.mes).split(" ")[0].toLowerCase();
  $("titulo-saldo").textContent = ehMesCorrente
    ? "Saldo hoje"
    : ui.mes < mesDe(HOJE)
      ? `Saldo no fim de ${nomeCurto}`
      : `Saldo previsto no fim de ${nomeCurto}`;
  animarValor($("saldo"), saldo);
  $("saldo").classList.toggle("negativo", saldo < 0);
  const variacao = $("saldo-variacao");
  variacao.textContent = t.receitas || t.despesas
    ? `${t.saldo >= 0 ? "▲" : "▼"} ${formatarDinheiro(Math.abs(t.saldo))} no mês`
    : "Sem movimentação neste mês";
  variacao.className = `saldo-variacao ${t.saldo >= 0 ? "positivo" : "negativo"}`;

  // Métricas
  animarValor($("total-receitas"), t.receitas);
  animarValor($("total-despesas"), t.despesas);
  const qtdR = doMesAtual.filter((x) => x.tipo === "receita").length;
  const qtdD = doMesAtual.length - qtdR;
  $("dica-receitas").textContent = `${qtdR} entrada${qtdR === 1 ? "" : "s"}`;
  $("dica-despesas").textContent = `${qtdD} saída${qtdD === 1 ? "" : "s"}`;

  const cartaoProj = document.querySelector(".metrica-projecao");
  if (ehMesCorrente) {
    const p = projetarFimDoMes(lista, HOJE);
    cartaoProj.querySelector(".rotulo").textContent = "Previsão para o fim do mês";
    animarValor($("projecao"), p.saldoProjetado);
    $("projecao").className = `metrica-valor ${p.saldoProjetado < 0 ? "despesa" : ""}`;
    const partes = [];
    if (p.qtdAgendados) partes.push(`${p.qtdAgendados} lançamento${p.qtdAgendados > 1 ? "s" : ""} agendado${p.qtdAgendados > 1 ? "s" : ""} (${formatarDinheiro(p.agendado)})`);
    if (p.gastoDiarioMedio > 0) partes.push(`gasto do dia a dia de ~${formatarDinheiro(p.gastoDiarioMedio)}/dia`);
    $("dica-projecao").textContent = partes.length ? `Considera ${partes.join(" e ")}.` : "Sem gastos previstos até o fim do mês.";
    desenharLinhaSaldo($("grafico-linha"), saldoDiario(lista, ui.mes), {
      diaHoje: Number(HOJE.slice(8, 10)),
      saldoProjetado: p.saldoProjetado,
    });
    document.querySelector(".tracinho.projecao").parentElement.hidden = false;
  } else {
    cartaoProj.querySelector(".rotulo").textContent = ui.mes < mesDe(HOJE) ? "Sobrou no mês" : "Previsto no mês";
    animarValor($("projecao"), t.saldo);
    $("projecao").className = `metrica-valor ${t.saldo < 0 ? "despesa" : "receita"}`;
    $("dica-projecao").textContent = t.receitas > 0
      ? `${Math.round(((t.receitas - t.despesas) / t.receitas) * 100)}% do que entrou`
      : "Sem entradas no mês";
    desenharLinhaSaldo($("grafico-linha"), saldoDiario(lista, ui.mes));
    document.querySelector(".tracinho.projecao").parentElement.hidden = true;
  }

  // Gráficos
  const categorias = gastosPorCategoria(doMesAtual);
  $("selo-categorias").textContent = categorias.length ? `${categorias.length} categoria${categorias.length > 1 ? "s" : ""}` : "";
  desenharRosca($("grafico-rosca"), $("legenda-rosca"), categorias, {
    aoEscolher: (cat) => {
      ui.categoria = ui.categoria === cat ? "" : cat;
      ui.tipo = "todos";
      renderTransacoes();
      $("titulo-transacoes").scrollIntoView({ behavior: reduzirMovimento ? "auto" : "smooth", block: "start" });
    },
  });
  if (!categorias.length) {
    $("legenda-rosca").appendChild(el("li", "vazio", "Nenhuma saída neste mês. Use “Nova transação” para começar."));
  }
  desenharBarras($("grafico-barras"), serieMensal(lista, ui.mes, 6), ui.mes);

  renderTransacoes();
  renderInsights(lista);
  renderOrcamentos(doMesAtual);
  renderFixas();
}

function renderTransacoes() {
  const doMesAtual = doMes(dados.transacoes, ui.mes);
  const filtradas = filtrar(doMesAtual, { busca: ui.busca, tipo: ui.tipo, categoria: ui.categoria });
  const container = $("lista-transacoes");
  container.replaceChildren();

  document.querySelectorAll(".filtros .chip[data-tipo]").forEach((c) => {
    const ativo = c.dataset.tipo === ui.tipo;
    c.classList.toggle("ativo", ativo);
    c.setAttribute("aria-checked", String(ativo));
  });
  const chipCat = $("filtro-categoria");
  chipCat.hidden = !ui.categoria;
  chipCat.textContent = ui.categoria ? `${ui.categoria}  ×` : "";
  chipCat.style.setProperty("--cor", CORES_CATEGORIA[ui.categoria] || "var(--acento)");

  $("selo-transacoes").textContent = filtradas.length === doMesAtual.length
    ? `${doMesAtual.length}`
    : `${filtradas.length} de ${doMesAtual.length}`;

  if (!filtradas.length) {
    const vazio = el("div", "estado-vazio");
    vazio.appendChild(el("strong", null, doMesAtual.length ? "Nada encontrado" : "Nenhuma transação neste mês"));
    vazio.appendChild(
      el("span", null, doMesAtual.length ? "Tente outra busca ou limpe os filtros." : "Registre uma entrada ou saída para ver os gráficos ganharem vida.")
    );
    if (!doMesAtual.length) {
      const b = el("button", "btn btn-primario btn-pequeno", "+ Nova transação");
      b.type = "button";
      b.addEventListener("click", () => abrirTransacao());
      vazio.appendChild(b);
    }
    container.appendChild(vazio);
    return;
  }

  for (const grupo of agruparPorDia(filtradas)) {
    const bloco = el("div", "dia");
    const topo = el("div", "dia-topo");
    topo.appendChild(el("span", "dia-data", rotuloDia(grupo.data)));
    topo.appendChild(el("span", `dia-total ${grupo.total >= 0 ? "receita" : "despesa"}`, `${grupo.total > 0 ? "+" : ""}${formatarDinheiro(grupo.total)}`));
    bloco.appendChild(topo);

    const ul = el("ul", "transacoes");
    for (const t of grupo.itens) ul.appendChild(itemTransacao(t));
    bloco.appendChild(ul);
    container.appendChild(bloco);
  }
}

function rotuloDia(data) {
  if (data === HOJE) return "Hoje";
  const ontem = new Date();
  ontem.setDate(ontem.getDate() - 1);
  if (data === hojeISO(ontem)) return "Ontem";
  const d = new Date(`${data}T12:00:00`);
  const semana = d.toLocaleDateString("pt-BR", { weekday: "long" });
  return `${formatarData(data).slice(0, 5)} · ${semana}${data > HOJE ? " · agendada" : ""}`;
}

function itemTransacao(t) {
  const li = el("li", `transacao${t.data > HOJE ? " futura" : ""}`);
  const botao = el("button", "transacao-botao");
  botao.type = "button";
  botao.setAttribute("aria-label", `Editar ${t.descricao}, ${formatarDinheiro(t.valor)}`);

  const icone = el("span", "transacao-icone", (t.categoria || "?").slice(0, 1));
  icone.style.setProperty("--cor", t.tipo === "receita" ? "var(--receita)" : CORES_CATEGORIA[t.categoria] || "#94a3b8");
  const info = el("span", "transacao-info");
  info.appendChild(el("span", "transacao-descricao", t.descricao));
  const meta = el("span", "transacao-meta", t.categoria || "");
  if (t.recorrenciaId) meta.appendChild(el("span", "etiqueta", "fixa"));
  if (t.parcela) meta.appendChild(el("span", "etiqueta", `parcela ${t.parcela.atual}/${t.parcela.total}`));
  if (t.origem === "openfinance") meta.appendChild(el("span", "etiqueta", "banco"));
  info.appendChild(meta);
  const valor = el("span", `transacao-valor ${t.tipo}`, `${t.tipo === "despesa" ? "−" : "+"} ${formatarDinheiro(t.valor)}`);

  botao.append(icone, info, valor);
  botao.addEventListener("click", () => abrirTransacao(t));
  li.appendChild(botao);
  return li;
}

function renderInsights(lista) {
  const ul = $("insights");
  ul.replaceChildren();
  const itens = gerarInsights(lista, ui.mes);
  if (!itens.length) {
    ul.appendChild(el("li", "insight vazio", "Os insights aparecem quando houver movimentação no mês."));
    return;
  }
  for (const i of itens) ul.appendChild(el("li", `insight ${i.tipo}`, i.texto));
}

function renderOrcamentos(doMesAtual) {
  const ul = $("orcamentos");
  ul.replaceChildren();
  const situacao = situacaoOrcamentos(dados.orcamentos, doMesAtual);
  if (!situacao.length) {
    const li = el("li", "vazio");
    li.appendChild(el("span", null, "Defina um limite por categoria e receba alerta antes de estourar."));
    ul.appendChild(li);
    return;
  }
  for (const s of situacao) {
    const li = el("li", `orcamento ${s.estado}`);
    const topo = el("div", "orcamento-topo");
    topo.appendChild(el("strong", null, s.categoria));
    topo.appendChild(el("span", null, `${formatarDinheiro(s.gasto)} de ${formatarDinheiro(s.limite)}`));
    const barra = el("div", "barra-progresso");
    barra.setAttribute("role", "progressbar");
    barra.setAttribute("aria-valuemin", "0");
    barra.setAttribute("aria-valuemax", "100");
    barra.setAttribute("aria-valuenow", String(Math.min(100, Math.round(s.percentual))));
    barra.setAttribute("aria-label", `${s.categoria}: ${Math.round(s.percentual)}% do orçamento`);
    const preenchido = el("span");
    preenchido.style.setProperty("--cor", CORES_CATEGORIA[s.categoria] || "var(--acento)");
    barra.appendChild(preenchido);
    requestAnimationFrame(() => (preenchido.style.width = `${Math.min(100, s.percentual)}%`));
    const rodape = el(
      "small",
      null,
      s.estado === "estourado"
        ? `Passou ${formatarDinheiro(-s.restante)} do limite`
        : s.estado === "alerta"
          ? `Atenção: restam ${formatarDinheiro(s.restante)}`
          : `Restam ${formatarDinheiro(s.restante)}`
    );
    li.append(topo, barra, rodape);
    ul.appendChild(li);
  }
}

function renderFixas() {
  const ul = $("fixas");
  ul.replaceChildren();
  const ativas = dados.recorrencias.filter((r) => r.ativa);
  const total = ativas.reduce(
    (acc, r) => acc + (r.tipo === "despesa" ? -1 : 1) * centavos(r.valor),
    0
  );
  $("selo-fixas").textContent = ativas.length ? `${total >= 0 ? "+" : "−"}${formatarDinheiro(Math.abs(reais(total)))}/mês` : "";

  if (!ativas.length) {
    ul.appendChild(el("li", "vazio", "Aluguel, salário e assinaturas: marque “Todo mês” ao criar a transação e ela se repete sozinha."));
    return;
  }
  for (const r of ativas.sort((a, b) => a.dia - b.dia)) {
    const li = el("li", "fixa");
    const dia = el("span", "fixa-dia", String(r.dia).padStart(2, "0"));
    const info = el("span", "fixa-info");
    info.appendChild(el("strong", null, r.descricao));
    info.appendChild(el("small", null, `${r.categoria} · todo dia ${r.dia}`));
    const valor = el("span", `fixa-valor ${r.tipo}`, `${r.tipo === "despesa" ? "−" : "+"}${formatarDinheiro(r.valor)}`);
    const parar = el("button", "icone-btn pequeno", "×");
    parar.type = "button";
    parar.title = "Parar de repetir";
    parar.setAttribute("aria-label", `Parar de repetir ${r.descricao}`);
    parar.addEventListener("click", () => pararRecorrencia(r));
    li.append(dia, info, valor, parar);
    ul.appendChild(li);
  }
}

// ------------------------------------------------------------------
// Modal de transação
// ------------------------------------------------------------------

function preencherCategorias(tipo, selecionada) {
  const select = $("campo-categoria");
  select.replaceChildren(
    ...(tipo === "despesa" ? CATEGORIAS_DESPESA : CATEGORIAS_RECEITA).map((c) => {
      const o = el("option", null, c);
      o.value = c;
      return o;
    })
  );
  if (selecionada && [...select.options].some((o) => o.value === selecionada)) select.value = selecionada;
}

function definirTipoForm(tipo) {
  ui.tipoForm = tipo;
  const form = $("form-transacao");
  form.dataset.tipo = tipo;
  form.querySelectorAll(".tipo-opcao").forEach((b) => {
    b.setAttribute("aria-checked", String(b.dataset.tipo === tipo));
  });
  preencherCategorias(tipo, $("campo-categoria").value);
  $("opcao-parcelada").hidden = tipo !== "despesa";
  if (tipo !== "despesa" && repeticaoEscolhida() === "parcelada") marcarRepeticao("unica");
  atualizarSugestao();
}

const repeticaoEscolhida = () => document.querySelector('input[name="repeticao"]:checked').value;
function marcarRepeticao(valor) {
  document.querySelector(`input[name="repeticao"][value="${valor}"]`).checked = true;
  atualizarRepeticao();
}

function atualizarRepeticao() {
  const parcelada = repeticaoEscolhida() === "parcelada";
  $("campo-parcelas").hidden = !parcelada;
  if (parcelada) {
    const total = lerValor($("campo-valor").value);
    const n = Number($("campo-qtd-parcelas").value);
    $("dica-parcelas").textContent =
      Number.isFinite(total) && total > 0 && n >= 2
        ? `${n}x de ${formatarDinheiro(total / n)} · o valor digitado é o total da compra`
        : "O valor digitado é o total da compra.";
  }
}

function atualizarSugestao() {
  const aviso = $("sugestao-categoria");
  const sugestao = sugerirCategoria($("campo-descricao").value, ui.tipoForm);
  if (sugestao && !ui.categoriaTocada) $("campo-categoria").value = sugestao;
  aviso.hidden = !sugestao;
  aviso.textContent = sugestao ? `✨ Categoria sugerida: ${sugestao}` : "";
}

function abrirTransacao(t = null) {
  ui.editando = t;
  ui.categoriaTocada = Boolean(t);
  const form = $("form-transacao");
  form.reset();
  $("erro-form").textContent = "";
  $("modal-titulo").textContent = t ? "Editar transação" : "Nova transação";
  $("btn-salvar").textContent = t ? "Salvar alterações" : "Adicionar";
  $("btn-excluir-modal").hidden = !t;
  $("grupo-repeticao").hidden = Boolean(t);

  preencherCategorias(t ? t.tipo : "despesa", t?.categoria);
  definirTipoForm(t ? t.tipo : "despesa");
  if (t) $("campo-categoria").value = t.categoria;
  $("campo-valor").value = t ? String(t.valor.toFixed(2)).replace(".", ",") : "";
  $("campo-descricao").value = t ? t.descricao : "";
  const mesTela = ui.mes === mesDe(HOJE) ? HOJE : `${ui.mes}-01`;
  $("campo-data").value = t ? t.data : mesTela;
  marcarRepeticao("unica");
  atualizarSugestao();

  $("modal-transacao").showModal();
  setTimeout(() => $("campo-valor").focus(), 30);
}

function erroForm(texto, campo) {
  $("erro-form").textContent = texto;
  if (campo) $(campo).focus();
}

function salvarTransacao() {
  const valor = lerValor($("campo-valor").value);
  const descricao = $("campo-descricao").value.trim();
  const categoria = $("campo-categoria").value;
  const data = $("campo-data").value;
  const tipo = ui.tipoForm;

  if (!Number.isFinite(valor) || valor <= 0) return erroForm("Digite um valor maior que zero, como 45,90.", "campo-valor");
  if (valor > 100_000_000) return erroForm("Esse valor parece grande demais. Confira os dígitos.", "campo-valor");
  if (!descricao) return erroForm("Dê um nome para a transação.", "campo-descricao");
  if (!dataValida(data)) return erroForm("Escolha uma data válida.", "campo-data");

  if (ui.editando) {
    Object.assign(ui.editando, { valor: reais(centavos(valor)), descricao, categoria, data, tipo });
    salvar();
    $("modal-transacao").close();
    ui.mes = mesDe(data);
    render();
    avisar("Transação atualizada.");
    return;
  }

  const repeticao = repeticaoEscolhida();
  let criadas = [];
  let mensagem = "Transação adicionada.";

  if (repeticao === "parcelada") {
    const n = Math.round(Number($("campo-qtd-parcelas").value));
    if (!(n >= 2 && n <= 48)) return erroForm("Escolha de 2 a 48 parcelas.", "campo-qtd-parcelas");
    criadas = gerarParcelas({ descricao, valorTotal: valor, parcelas: n, data, categoria, tipo });
    dados.transacoes.push(...criadas);
    mensagem = `${n} parcelas de ${formatarDinheiro(criadas[1].valor)} criadas.`;
  } else if (repeticao === "fixa") {
    const r = criarRecorrencia({ descricao, valor, tipo, categoria, data });
    dados.recorrencias.push(r);
    const antes = dados.transacoes.length;
    armazem.gerarRecorrentes();
    criadas = dados.transacoes.slice(antes);
    if (!criadas.length) {
      // Data no futuro além deste mês: cria só o primeiro lançamento.
      const primeira = { id: criarId(), descricao, valor: r.valor, tipo, categoria, data, recorrenciaId: r.id, referencia: r.inicio };
      dados.transacoes.push(primeira);
      criadas = [primeira];
    }
    mensagem = `“${descricao}” vai se repetir todo dia ${r.dia}.`;
  } else {
    const nova = { id: criarId(), descricao, valor: reais(centavos(valor)), tipo, categoria, data, criadoEm: Date.now() };
    dados.transacoes.push(nova);
    criadas = [nova];
  }

  salvar();
  $("modal-transacao").close();
  // Conta fixa começando no passado: fica no mês atual, onde ela já aparece.
  ui.mes = repeticao === "fixa" && mesDe(data) < mesDe(HOJE) ? mesDe(HOJE) : mesDe(data);
  render();
  const ids = new Set(criadas.map((c) => c.id));
  const recorrenciaCriada = repeticao === "fixa" ? dados.recorrencias[dados.recorrencias.length - 1] : null;
  avisar(mensagem, {
    desfazer: () => {
      dados.transacoes = dados.transacoes.filter((x) => !ids.has(x.id));
      if (recorrenciaCriada) dados.recorrencias = dados.recorrencias.filter((r) => r !== recorrenciaCriada);
      salvar();
      render();
    },
  });
}

// ------------------------------------------------------------------
// Excluir (com opções para parcelas e contas fixas)
// ------------------------------------------------------------------

function confirmar(titulo, texto, opcoes) {
  return new Promise((resolve) => {
    const modal = $("modal-confirmar");
    $("confirmar-titulo").textContent = titulo;
    $("confirmar-texto").textContent = texto;
    const botoes = $("confirmar-botoes");
    botoes.replaceChildren();
    for (const op of opcoes) {
      const b = el("button", `btn ${op.classe || "btn-secundario"}`, op.texto);
      b.type = "button";
      b.addEventListener("click", () => {
        modal.close();
        resolve(op.valor);
      });
      botoes.appendChild(b);
    }
    modal.onclose = () => resolve(null);
    modal.showModal();
  });
}

async function excluirTransacao(t) {
  let alvo = [t];
  let pularMes = null;

  if (t.grupoId) {
    const futuras = dados.transacoes.filter((x) => x.grupoId === t.grupoId && x.data >= t.data);
    const escolha = await confirmar("Excluir parcela", `“${t.descricao}” faz parte de uma compra parcelada.`, [
      { texto: "Só esta parcela", valor: "uma", classe: "btn-secundario" },
      { texto: `Esta e as próximas (${futuras.length})`, valor: "futuras", classe: "btn-perigo" },
      { texto: "Cancelar", valor: null, classe: "btn-fantasma" },
    ]);
    if (!escolha) return;
    if (escolha === "futuras") alvo = futuras;
  } else if (t.recorrenciaId) {
    const escolha = await confirmar("Excluir conta fixa", `“${t.descricao}” se repete todo mês.`, [
      { texto: "Só a deste mês", valor: "uma", classe: "btn-secundario" },
      { texto: "Parar de repetir daqui pra frente", valor: "parar", classe: "btn-perigo" },
      { texto: "Cancelar", valor: null, classe: "btn-fantasma" },
    ]);
    if (!escolha) return;
    const r = dados.recorrencias.find((x) => x.id === t.recorrenciaId);
    if (escolha === "parar" && r) {
      pararRecorrencia(r, t.referencia);
      return;
    }
    pularMes = r ? { r, mes: t.referencia } : null;
  }

  const ids = new Set(alvo.map((x) => x.id));
  const removidas = dados.transacoes.filter((x) => ids.has(x.id));
  dados.transacoes = dados.transacoes.filter((x) => !ids.has(x.id));
  if (pularMes) pularMes.r.puladas = [...(pularMes.r.puladas || []), pularMes.mes];
  salvar();
  render();
  avisar(removidas.length > 1 ? `${removidas.length} parcelas excluídas.` : `“${t.descricao}” excluída.`, {
    tempo: 7000,
    desfazer: () => {
      dados.transacoes.push(...removidas);
      if (pularMes) pularMes.r.puladas = (pularMes.r.puladas || []).filter((m) => m !== pularMes.mes);
      salvar();
      render();
    },
  });
}

// Para de repetir a conta fixa. Sem mês informado, remove só os
// lançamentos que ainda não aconteceram (o que já foi pago fica).
function pararRecorrencia(r, aPartirDe = null) {
  const anterior = { ativa: r.ativa };
  const removidas = dados.transacoes.filter(
    (x) => x.recorrenciaId === r.id && (aPartirDe ? x.referencia >= aPartirDe : x.data > HOJE)
  );
  const ids = new Set(removidas.map((x) => x.id));
  dados.transacoes = dados.transacoes.filter((x) => !ids.has(x.id));
  r.ativa = false;
  salvar();
  render();
  avisar(`“${r.descricao}” não vai mais se repetir.`, {
    tempo: 7000,
    desfazer: () => {
      r.ativa = anterior.ativa;
      dados.transacoes.push(...removidas);
      salvar();
      render();
    },
  });
}

// ------------------------------------------------------------------
// Orçamentos
// ------------------------------------------------------------------

function abrirOrcamento() {
  const area = $("orcamento-campos");
  area.replaceChildren();
  const gastos = new Map(gastosPorCategoria(doMes(dados.transacoes, ui.mes)).map((g) => [g.categoria, g.valor]));
  for (const cat of CATEGORIAS_DESPESA) {
    const linha = el("label", "orcamento-linha");
    const nome = el("span", "orcamento-nome");
    const bolinha = el("i", "bolinha");
    bolinha.style.background = CORES_CATEGORIA[cat];
    nome.append(bolinha, document.createTextNode(cat));
    const gasto = el("small", null, gastos.get(cat) ? `gasto: ${formatarDinheiro(gastos.get(cat))}` : "");
    const input = el("input");
    input.type = "text";
    input.inputMode = "decimal";
    input.placeholder = "sem limite";
    input.dataset.categoria = cat;
    input.setAttribute("aria-label", `Limite para ${cat}`);
    if (dados.orcamentos[cat]) input.value = String(dados.orcamentos[cat]).replace(".", ",");
    linha.append(nome, gasto, input);
    area.appendChild(linha);
  }
  $("modal-orcamento").showModal();
}

function salvarOrcamento() {
  const novos = {};
  for (const input of $("orcamento-campos").querySelectorAll("input")) {
    const v = lerValor(input.value);
    if (Number.isFinite(v) && v > 0) novos[input.dataset.categoria] = reais(centavos(v));
  }
  dados.orcamentos = novos;
  salvar();
  $("modal-orcamento").close();
  render();
  avisar("Orçamento salvo.");
}

// ------------------------------------------------------------------
// Importar / exportar / Open Finance
// ------------------------------------------------------------------

function importarArquivo(arquivo) {
  if (!arquivo) return;
  const status = $("csv-status");
  if (arquivo.size > 2 * 1024 * 1024) {
    status.textContent = "Arquivo grande demais (máximo 2 MB).";
    return;
  }
  status.textContent = `Lendo ${arquivo.name}...`;
  const leitor = new FileReader();
  leitor.onload = () => {
    const { transacoes, ignoradas } = importarCSV(String(leitor.result), HOJE);
    if (!transacoes.length) {
      status.textContent = `Nenhuma transação encontrada${ignoradas ? ` (${ignoradas} linha(s) com problema)` : ""}. O formato esperado é descricao,valor,tipo,categoria,data.`;
      return;
    }
    dados.transacoes.push(...transacoes);
    salvar();
    ui.mes = mesDe(transacoes[transacoes.length - 1].data);
    render();
    status.textContent = `${transacoes.length} transação(ões) importada(s)${ignoradas ? `. ${ignoradas} linha(s) ignorada(s): confira descrição, valor e tipo` : ""}.`;
    const ids = new Set(transacoes.map((t) => t.id));
    avisar(`${transacoes.length} transações importadas.`, {
      tempo: 8000,
      desfazer: () => {
        dados.transacoes = dados.transacoes.filter((t) => !ids.has(t.id));
        salvar();
        render();
        status.textContent = "Importação desfeita.";
      },
    });
  };
  leitor.onerror = () => (status.textContent = "Não foi possível ler o arquivo.");
  leitor.readAsText(arquivo, "UTF-8");
}

function exportar() {
  const lista = doMes(dados.transacoes, ui.mes);
  const status = $("exportar-status");
  if (!lista.length) {
    status.textContent = "Nenhuma transação neste mês para exportar.";
    return;
  }
  const blob = new Blob([exportarCSV(lista)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `controle-financeiro-${ui.mes}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = `${lista.length} transação(ões) exportada(s) em ${a.download}.`;
}

const contasOpenFinance = {
  "Banco Aurora": [
    { descricao: "Pix recebido", valor: 250, tipo: "receita", categoria: "Outros" },
    { descricao: "Supermercado", valor: 320.5, tipo: "despesa", categoria: "Alimentação" },
    { descricao: "Posto de gasolina", valor: 180, tipo: "despesa", categoria: "Transporte" },
  ],
  "Banco Laranja": [
    { descricao: "Salário", valor: 2800, tipo: "receita", categoria: "Salário" },
    { descricao: "Conta de luz", valor: 145.9, tipo: "despesa", categoria: "Moradia" },
    { descricao: "Farmácia", valor: 62.4, tipo: "despesa", categoria: "Saúde" },
    { descricao: "Streaming", valor: 39.9, tipo: "despesa", categoria: "Assinaturas" },
  ],
  "Fintech Pingo": [
    { descricao: "Transferência recebida", valor: 500, tipo: "receita", categoria: "Outros" },
    { descricao: "Restaurante", valor: 88.6, tipo: "despesa", categoria: "Alimentação" },
    { descricao: "Aplicativo de transporte", valor: 27.5, tipo: "despesa", categoria: "Transporte" },
  ],
};
const sincronizados = new Set();

function conectarOpenFinance() {
  const banco = $("banco-openfinance").value;
  const status = $("status-openfinance");
  if (!$("consentimento-openfinance").checked) {
    status.textContent = "Marque a autorização para continuar.";
    $("consentimento-openfinance").focus();
    return;
  }
  if (sincronizados.has(banco)) {
    status.textContent = `O ${banco} já foi conectado nesta sessão.`;
    return;
  }
  const botao = $("btn-openfinance");
  botao.disabled = true;
  status.textContent = `Conectando ao ${banco}...`;
  setTimeout(() => {
    const novas = contasOpenFinance[banco].map((m) => ({ ...m, id: criarId(), data: HOJE, origem: "openfinance" }));
    dados.transacoes.push(...novas);
    sincronizados.add(banco);
    salvar();
    ui.mes = mesDe(HOJE);
    render();
    status.textContent = `${novas.length} transação(ões) trazida(s) do ${banco}.`;
    botao.disabled = false;
  }, 900);
}

// ------------------------------------------------------------------
// Eventos
// ------------------------------------------------------------------

function trocarMes(delta) {
  ui.mes = somarMeses(ui.mes, delta);
  ui.categoria = "";
  render();
}

$("mes-anterior").addEventListener("click", () => trocarMes(-1));
$("mes-seguinte").addEventListener("click", () => trocarMes(1));
$("mes-titulo").addEventListener("click", () => {
  ui.mes = mesDe(HOJE);
  render();
});

$("btn-nova").addEventListener("click", () => abrirTransacao());
$("fab-nova").addEventListener("click", () => abrirTransacao());
$("btn-sair").addEventListener("click", () => sair());
$("btn-orcamento").addEventListener("click", abrirOrcamento);
$("btn-exportar").addEventListener("click", exportar);
$("btn-openfinance").addEventListener("click", conectarOpenFinance);

$("busca").addEventListener("input", (e) => {
  ui.busca = e.target.value;
  renderTransacoes();
});
document.querySelectorAll(".filtros .chip[data-tipo]").forEach((chip) =>
  chip.addEventListener("click", () => {
    ui.tipo = chip.dataset.tipo;
    renderTransacoes();
  })
);
$("filtro-categoria").addEventListener("click", () => {
  ui.categoria = "";
  renderTransacoes();
});

// Formulário de transação
$("form-transacao").addEventListener("submit", (e) => {
  e.preventDefault();
  salvarTransacao();
});
document.querySelectorAll(".tipo-opcao").forEach((b) =>
  b.addEventListener("click", () => {
    ui.categoriaTocada = false;
    definirTipoForm(b.dataset.tipo);
  })
);
$("campo-descricao").addEventListener("input", atualizarSugestao);
$("campo-categoria").addEventListener("change", () => (ui.categoriaTocada = true));
$("campo-valor").addEventListener("input", atualizarRepeticao);
$("campo-qtd-parcelas").addEventListener("input", atualizarRepeticao);
document.querySelectorAll('input[name="repeticao"]').forEach((r) => r.addEventListener("change", atualizarRepeticao));
$("btn-excluir-modal").addEventListener("click", () => {
  const t = ui.editando;
  $("modal-transacao").close();
  if (t) excluirTransacao(t);
});

$("form-orcamento").addEventListener("submit", (e) => {
  e.preventDefault();
  salvarOrcamento();
});

// Botões "fechar" e clique fora do modal
document.querySelectorAll("dialog").forEach((d) => {
  d.querySelectorAll("[data-fechar]").forEach((b) => b.addEventListener("click", () => d.close()));
  d.addEventListener("click", (e) => {
    if (e.target === d) d.close();
  });
});

// Arrastar e soltar o CSV
const areaCsv = $("area-csv");
$("arquivo-csv").addEventListener("change", (e) => {
  importarArquivo(e.target.files[0]);
  e.target.value = "";
});
["dragenter", "dragover"].forEach((ev) =>
  areaCsv.addEventListener(ev, (e) => {
    e.preventDefault();
    areaCsv.classList.add("arrastando");
  })
);
["dragleave", "drop"].forEach((ev) => areaCsv.addEventListener(ev, () => areaCsv.classList.remove("arrastando")));
areaCsv.addEventListener("drop", (e) => {
  e.preventDefault();
  importarArquivo(e.dataTransfer.files[0]);
});

// Tema
$("btn-tema").addEventListener("click", () => {
  const claro = document.documentElement.dataset.tema !== "claro";
  if (claro) document.documentElement.dataset.tema = "claro";
  else delete document.documentElement.dataset.tema;
  try {
    localStorage.setItem("cf_tema", claro ? "claro" : "escuro");
  } catch {
    /* sem armazenamento: o tema vale só nesta aba */
  }
});

// Atalhos: N = nova transação, / = buscar, ← → = trocar mês
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const digitando = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.querySelector("dialog[open]");
  if (digitando) return;
  if (e.key === "n" || e.key === "N") {
    e.preventDefault();
    abrirTransacao();
  } else if (e.key === "/") {
    e.preventDefault();
    $("busca").focus();
  } else if (e.key === "ArrowLeft") trocarMes(-1);
  else if (e.key === "ArrowRight") trocarMes(1);
});

// Cartões aparecem suavemente ao rolar
if (!reduzirMovimento && "IntersectionObserver" in window) {
  const obs = new IntersectionObserver(
    (entradas) =>
      entradas.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("visivel");
          obs.unobserve(en.target);
        }
      }),
    { threshold: 0.08 }
  );
  document.querySelectorAll(".revelar").forEach((c, i) => {
    c.style.setProperty("--atraso", `${Math.min(i, 6) * 60}ms`);
    obs.observe(c);
  });
} else {
  document.querySelectorAll(".revelar").forEach((c) => c.classList.add("visivel"));
}

// Usuário
const primeiroNome = String(usuario.nome || usuario.email).trim().split(/\s+/)[0];
$("usuario-atual").textContent = primeiroNome;
$("avatar").textContent = primeiroNome.slice(0, 1).toUpperCase();

render();

// Redesenha os gráficos quando a largura da tela muda (girar o celular etc.).
let larguraAnterior = innerWidth;
let timerResize = null;
addEventListener("resize", () => {
  if (Math.abs(innerWidth - larguraAnterior) < 40) return;
  larguraAnterior = innerWidth;
  clearTimeout(timerResize);
  timerResize = setTimeout(render, 200);
});
