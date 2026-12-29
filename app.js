exigirLogin();

var usuario = usuarioAtual();
var prefixo = "cf_" + (usuario ? usuario.email : "anon") + "_";

// Sem login, a página está sendo redirecionada: nada deve ser gravado.
function podeSalvar() {
  return Boolean(usuario);
}

function lerJSON(chave, fallback) {
  try {
    return JSON.parse(localStorage.getItem(chave)) || fallback;
  } catch (erro) {
    return fallback;
  }
}

var saldo = Number(localStorage.getItem(prefixo + "saldo")) || 0;
var transacoes = lerJSON(prefixo + "transacoes", []);
var metas = lerJSON(prefixo + "metas", {});

// Formata no padrão brasileiro: R$ 1.253,35 (com ponto de milhar).
var formatoReal = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function formatarDinheiro(valor) {
  return formatoReal.format(valor);
}

function ehDespesa(transacao) {
  return transacao.tipo === "despesa" || (!transacao.tipo && transacao.categoria);
}

function hojeISO() {
  var agora = new Date();
  var mes = String(agora.getMonth() + 1).padStart(2, "0");
  var dia = String(agora.getDate()).padStart(2, "0");
  return agora.getFullYear() + "-" + mes + "-" + dia;
}

function dataValida(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false;
  }

  var partes = data.split("-");
  var ano = Number(partes[0]);
  var mes = Number(partes[1]);
  var dia = Number(partes[2]);
  var verificacao = new Date(ano, mes - 1, dia);

  return verificacao.getFullYear() === ano &&
    verificacao.getMonth() === mes - 1 &&
    verificacao.getDate() === dia;
}

function formatarData(data) {
  if (!dataValida(data)) {
    return "Sem data";
  }

  var partes = data.split("-");
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function mesAtual() {
  return hojeISO().slice(0, 7);
}

function formatarMes(mes) {
  var nomes = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];
  var partes = mes.split("-");
  var indice = Number(partes[1]) - 1;

  if (indice < 0 || indice > 11) {
    return mes;
  }

  return nomes[indice] + " de " + partes[0];
}

function migrarDatasAntigas() {
  var mudou = false;

  for (var i = 0; i < transacoes.length; i++) {
    if (!dataValida(transacoes[i].data)) {
      transacoes[i].data = hojeISO();
      mudou = true;
    }
  }

  if (mudou) {
    salvarTransacoes();
  }
}

function criarId() {
  return "t_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function encontrarIndiceTransacao(id) {
  for (var i = 0; i < transacoes.length; i++) {
    if (transacoes[i].id === id) {
      return i;
    }
  }

  return -1;
}

function migrarIdsAntigos() {
  var mudou = false;

  for (var i = 0; i < transacoes.length; i++) {
    if (!transacoes[i].id) {
      transacoes[i].id = criarId();
      mudou = true;
    }
  }

  if (mudou) {
    salvarTransacoes();
  }
}

function exibirSaldo() {
  document.getElementById("saldo").textContent = formatarDinheiro(saldo);
  if (podeSalvar()) localStorage.setItem(prefixo + "saldo", saldo);
}

function salvarTransacoes() {
  if (!podeSalvar()) return;
  localStorage.setItem(prefixo + "transacoes", JSON.stringify(transacoes));
}

function salvarMetas() {
  if (!podeSalvar()) return;
  localStorage.setItem(prefixo + "metas", JSON.stringify(metas));
}

var filtroMes = mesAtual();
var transacaoEditandoId = null;
var transacaoEditandoTipo = null;
var exclusaoPendente = null;
var temporizadorExclusao = null;
var tempoAvisoExclusao = 6000;
migrarDatasAntigas();
migrarIdsAntigos();

function exibirResumo(transacoesPeriodo) {
  var totalReceitas = 0;
  var totalDespesas = 0;

  for (var i = 0; i < transacoesPeriodo.length; i++) {
    if (ehDespesa(transacoesPeriodo[i])) {
      totalDespesas = totalDespesas + transacoesPeriodo[i].valor;
    } else {
      totalReceitas = totalReceitas + transacoesPeriodo[i].valor;
    }
  }

  var saldoPeriodo = totalReceitas - totalDespesas;
  var elementSaldoPeriodo = document.getElementById("saldo-periodo");

  document.getElementById("total-receitas").textContent = formatarDinheiro(totalReceitas);
  document.getElementById("total-despesas").textContent = formatarDinheiro(totalDespesas);

  if (elementSaldoPeriodo) {
    elementSaldoPeriodo.textContent = formatarDinheiro(saldoPeriodo);
    elementSaldoPeriodo.className = saldoPeriodo >= 0 ? "receita" : "despesa";
  }
}

function calcularTotaisCategoria(transacoesPeriodo) {
  var totais = {};

  for (var i = 0; i < transacoesPeriodo.length; i++) {
    var transacao = transacoesPeriodo[i];

    if (ehDespesa(transacao)) {
      var categoria = transacao.categoria || "Outros";

      if (totais[categoria]) {
        totais[categoria] = totais[categoria] + transacao.valor;
      } else {
        totais[categoria] = transacao.valor;
      }
    }
  }

  return totais;
}

function exibirCategorias(transacoesPeriodo) {
  var lista = document.getElementById("lista-categorias");
  lista.textContent = "";

  var totais = calcularTotaisCategoria(transacoesPeriodo);
  var temCategoria = false;

  for (var categoria in totais) {
    temCategoria = true;

    var item = document.createElement("li");
    item.textContent = categoria + " — " + formatarDinheiro(totais[categoria]);
    lista.appendChild(item);
  }

  if (!temCategoria) {
    var vazio = document.createElement("li");
    vazio.className = "lista-vazia";
    vazio.textContent = "Nenhuma despesa neste período.";
    lista.appendChild(vazio);
  }
}

function exibirMetas(transacoesPeriodo) {
  var lista = document.getElementById("lista-metas");

  if (!lista) {
    return;
  }

  var titulo = document.getElementById("titulo-metas");

  if (titulo) {
    titulo.textContent = filtroMes === "todos" ? "Metas (acumulado)" : "Metas do mês";
  }

  lista.textContent = "";

  var totais = calcularTotaisCategoria(transacoesPeriodo);
  var temMeta = false;

  for (var categoria in metas) {
    temMeta = true;

    var limite = metas[categoria];
    var gasto = totais[categoria] || 0;
    var percentual = limite > 0 ? (gasto / limite) * 100 : 0;

    var item = document.createElement("li");
    item.className = "meta-item";

    if (percentual >= 100) {
      item.className = item.className + " meta-estourada";
    } else if (percentual >= 80) {
      item.className = item.className + " meta-alerta";
    }

    var cabecalho = document.createElement("div");
    cabecalho.className = "meta-cabecalho";

    var nome = document.createElement("strong");
    nome.textContent = categoria;

    var valores = document.createElement("span");
    valores.className = "meta-valores";
    valores.textContent = formatarDinheiro(gasto) + " de " + formatarDinheiro(limite);

    cabecalho.appendChild(nome);
    cabecalho.appendChild(valores);

    var trilha = document.createElement("div");
    trilha.className = "meta-trilha";

    var preenchimento = document.createElement("div");
    preenchimento.className = "meta-preenchimento";
    preenchimento.style.width = Math.min(percentual, 100) + "%";

    trilha.appendChild(preenchimento);

    var rodape = document.createElement("div");
    rodape.className = "meta-rodape";

    var status = document.createElement("span");
    status.className = "meta-status";

    if (percentual >= 100) {
      status.textContent = "Excedeu " + formatarDinheiro(gasto - limite) + " (" + percentual.toFixed(1) + "%)";
    } else {
      status.textContent = "Restam " + formatarDinheiro(limite - gasto) + " (" + percentual.toFixed(1) + "%)";
    }

    var remover = document.createElement("button");
    remover.type = "button";
    remover.className = "meta-remover";
    remover.textContent = "Remover";
    remover.dataset.categoria = categoria;

    remover.addEventListener("click", function () {
      delete metas[this.dataset.categoria];
      salvarMetas();
      atualizarTela();
    });

    rodape.appendChild(status);
    rodape.appendChild(remover);

    item.appendChild(cabecalho);
    item.appendChild(trilha);
    item.appendChild(rodape);
    lista.appendChild(item);
  }

  if (!temMeta) {
    var vazio = document.createElement("li");
    vazio.className = "meta-vazio";
    vazio.textContent = "Nenhuma meta definida. Escolha uma categoria e um limite acima.";
    lista.appendChild(vazio);
  }
}

function exibirTransacoes(transacoesPeriodo) {
  var lista = document.getElementById("lista-transacoes");
  lista.textContent = "";

  if (transacoesPeriodo.length === 0) {
    var vazio = document.createElement("li");
    vazio.className = "lista-vazia";
    vazio.textContent = "Nenhuma transação neste período.";
    lista.appendChild(vazio);
    return;
  }

  var ordenadas = transacoesPeriodo.slice().reverse();
  ordenadas.sort(function (a, b) {
    return (b.data || "").localeCompare(a.data || "");
  });

  for (var i = 0; i < ordenadas.length; i++) {
    var transacao = ordenadas[i];
    var despesa = ehDespesa(transacao);

    var item = document.createElement("li");

    var info = document.createElement("div");
    info.className = "transacao-info";

    var titulo = document.createElement("div");
    titulo.className = "transacao-titulo";
    titulo.textContent = transacao.descricao;

    var meta = document.createElement("div");
    meta.className = "transacao-meta";
    meta.textContent = (despesa ? "Despesa" : "Receita") + " • " + formatarData(transacao.data);

    if (transacao.categoria) {
      meta.textContent = meta.textContent + " • " + transacao.categoria;
    }

    info.appendChild(titulo);
    info.appendChild(meta);

    var valor = document.createElement("div");
    valor.className = "transacao-valor " + (despesa ? "despesa" : "receita");
    valor.textContent = (despesa ? "- " : "+ ") + formatarDinheiro(transacao.valor);

    var editar = document.createElement("button");
    editar.type = "button";
    editar.className = "btn-acao";
    editar.textContent = "Editar";
    editar.dataset.id = transacao.id;
    editar.title = "Editar " + transacao.descricao;

    editar.addEventListener("click", function () {
      iniciarEdicao(this.dataset.id);
    });

    var excluir = document.createElement("button");
    excluir.type = "button";
    excluir.className = "btn-acao btn-acao-perigo";
    excluir.textContent = "Excluir";
    excluir.dataset.id = transacao.id;
    excluir.title = "Excluir " + transacao.descricao;

    excluir.addEventListener("click", function () {
      excluirTransacao(this.dataset.id);
    });

    var acoes = document.createElement("div");
    acoes.className = "transacao-acoes";
    acoes.appendChild(editar);
    acoes.appendChild(excluir);

    var lado = document.createElement("div");
    lado.className = "transacao-lado";
    lado.appendChild(valor);
    lado.appendChild(acoes);

    item.appendChild(info);
    item.appendChild(lado);
    lista.appendChild(item);
  }
}

function registrarTransacao(descricao, valor, tipo, categoria, data) {
  if (!dataValida(data)) {
    data = hojeISO();
  }

  if (tipo === "despesa") {
    saldo = saldo - valor;
  } else {
    saldo = saldo + valor;
  }

  var transacao = { id: criarId(), descricao: descricao, valor: valor, tipo: tipo, data: data };

  if (categoria) {
    transacao.categoria = categoria;
  }

  transacoes.push(transacao);
  return transacao;
}

function atualizarTransacao(id, descricao, valor, tipo, categoria, data) {
  var indice = encontrarIndiceTransacao(id);

  if (indice === -1) {
    return null;
  }

  if (!dataValida(data)) {
    data = hojeISO();
  }

  var transacao = transacoes[indice];

  if (ehDespesa(transacao)) {
    saldo = saldo + transacao.valor;
  } else {
    saldo = saldo - transacao.valor;
  }

  transacao.descricao = descricao;
  transacao.valor = valor;
  transacao.tipo = tipo;
  transacao.data = data;

  if (categoria) {
    transacao.categoria = categoria;
  } else {
    delete transacao.categoria;
  }

  if (ehDespesa(transacao)) {
    saldo = saldo - valor;
  } else {
    saldo = saldo + valor;
  }

  return transacao;
}

function limparEdicaoReceita() {
  document.getElementById("form-receita").reset();
  document.getElementById("data-receita").value = hojeISO();
  document.getElementById("titulo-form-receita").textContent = "Adicionar receita";
  document.getElementById("btn-receita").textContent = "Adicionar receita";
  document.getElementById("cancelar-receita").hidden = true;
  document.getElementById("card-receita").classList.remove("editando");
}

function limparEdicaoDespesa() {
  document.getElementById("form-despesa").reset();
  document.getElementById("data-despesa").value = hojeISO();
  document.getElementById("titulo-form-despesa").textContent = "Adicionar despesa";
  document.getElementById("btn-despesa").textContent = "Adicionar despesa";
  document.getElementById("cancelar-despesa").hidden = true;
  document.getElementById("card-despesa").classList.remove("editando");
}

function cancelarEdicao() {
  var tipo = transacaoEditandoTipo;
  transacaoEditandoId = null;
  transacaoEditandoTipo = null;

  if (tipo === "receita") {
    limparEdicaoReceita();
  } else if (tipo === "despesa") {
    limparEdicaoDespesa();
  }
}

function iniciarEdicao(id) {
  var indice = encontrarIndiceTransacao(id);

  if (indice === -1) {
    return;
  }

  cancelarEdicao();

  var transacao = transacoes[indice];
  transacaoEditandoId = id;
  transacaoEditandoTipo = ehDespesa(transacao) ? "despesa" : "receita";

  if (transacaoEditandoTipo === "despesa") {
    var selectCategoria = document.getElementById("categoria-despesa");
    selectCategoria.value = transacao.categoria || "Outros";

    if (!selectCategoria.value) {
      selectCategoria.value = "Outros";
    }

    document.getElementById("descricao-despesa").value = transacao.descricao;
    document.getElementById("valor-despesa").value = transacao.valor;
    document.getElementById("data-despesa").value = dataValida(transacao.data) ? transacao.data : hojeISO();
    document.getElementById("titulo-form-despesa").textContent = "Editar despesa";
    document.getElementById("btn-despesa").textContent = "Salvar alterações";
    document.getElementById("cancelar-despesa").hidden = false;
    document.getElementById("card-despesa").classList.add("editando");
    document.getElementById("descricao-despesa").focus();
  } else {
    document.getElementById("descricao").value = transacao.descricao;
    document.getElementById("valor").value = transacao.valor;
    document.getElementById("data-receita").value = dataValida(transacao.data) ? transacao.data : hojeISO();
    document.getElementById("titulo-form-receita").textContent = "Editar receita";
    document.getElementById("btn-receita").textContent = "Salvar alterações";
    document.getElementById("cancelar-receita").hidden = false;
    document.getElementById("card-receita").classList.add("editando");
    document.getElementById("descricao").focus();
  }
}

function ocultarAvisoExclusao() {
  var aviso = document.getElementById("aviso-exclusao");

  if (temporizadorExclusao !== null) {
    clearTimeout(temporizadorExclusao);
    temporizadorExclusao = null;
  }

  exclusaoPendente = null;

  if (aviso) {
    aviso.hidden = true;
  }
}

function mostrarAvisoExclusao(transacao, indice) {
  ocultarAvisoExclusao();

  var aviso = document.getElementById("aviso-exclusao");
  var texto = document.getElementById("aviso-exclusao-texto");

  if (!aviso || !texto) {
    return;
  }

  exclusaoPendente = { transacao: transacao, indice: indice };

  var tipo = ehDespesa(transacao) ? "Despesa" : "Receita";
  var descricao = transacao.descricao || "Sem descrição";
  texto.textContent = tipo + ' "' + descricao + '" excluída.';
  aviso.hidden = false;

  temporizadorExclusao = setTimeout(function () {
    ocultarAvisoExclusao();
  }, tempoAvisoExclusao);
}

function desfazerExclusao() {
  if (!exclusaoPendente) {
    return;
  }

  var pendente = exclusaoPendente;
  ocultarAvisoExclusao();

  if (encontrarIndiceTransacao(pendente.transacao.id) !== -1) {
    return;
  }

  if (ehDespesa(pendente.transacao)) {
    saldo = saldo - pendente.transacao.valor;
  } else {
    saldo = saldo + pendente.transacao.valor;
  }

  var indice = Math.max(0, Math.min(pendente.indice, transacoes.length));
  transacoes.splice(indice, 0, pendente.transacao);

  if (filtroMes !== "todos" && dataValida(pendente.transacao.data)) {
    filtroMes = pendente.transacao.data.slice(0, 7);
  }

  atualizarTela();
}

function excluirTransacao(id) {
  var indice = encontrarIndiceTransacao(id);

  if (indice === -1) {
    return;
  }

  var transacao = transacoes[indice];

  if (!confirm('Excluir "' + transacao.descricao + '"? Você pode desfazer nos próximos 6 segundos.')) {
    return;
  }

  if (ehDespesa(transacao)) {
    saldo = saldo + transacao.valor;
  } else {
    saldo = saldo - transacao.valor;
  }

  transacoes.splice(indice, 1);

  if (transacaoEditandoId === id) {
    cancelarEdicao();
  }

  atualizarTela();
  mostrarAvisoExclusao(transacao, indice);
}

function atualizarOpcoesMes() {
  var select = document.getElementById("filtro-mes");

  if (!select) {
    return;
  }

  var meses = {};
  meses[mesAtual()] = true;

  for (var i = 0; i < transacoes.length; i++) {
    var data = transacoes[i].data;

    if (dataValida(data)) {
      meses[data.slice(0, 7)] = true;
    }
  }

  var listaMeses = Object.keys(meses).sort().reverse();
  select.textContent = "";

  var opcaoTodos = document.createElement("option");
  opcaoTodos.value = "todos";
  opcaoTodos.textContent = "Todos os períodos";
  select.appendChild(opcaoTodos);

  for (var j = 0; j < listaMeses.length; j++) {
    var opcao = document.createElement("option");
    opcao.value = listaMeses[j];
    opcao.textContent = formatarMes(listaMeses[j]);
    select.appendChild(opcao);
  }

  var existe = false;

  for (var k = 0; k < select.options.length; k++) {
    if (select.options[k].value === filtroMes) {
      existe = true;
    }
  }

  if (!existe) {
    filtroMes = mesAtual();
  }

  select.value = filtroMes;
}

function transacoesDoPeriodo() {
  if (filtroMes === "todos") {
    return transacoes.slice();
  }

  return transacoes.filter(function (transacao) {
    return transacao.data && transacao.data.slice(0, 7) === filtroMes;
  });
}

function atualizarStatusFiltro() {
  var status = document.getElementById("filtro-status");

  if (!status) {
    return;
  }

  if (filtroMes === "todos") {
    status.textContent = "Exibindo todos os períodos.";
  } else {
    status.textContent = "Exibindo " + formatarMes(filtroMes) + ".";
  }
}

function atualizarTela() {
  exibirSaldo();
  salvarTransacoes();
  atualizarOpcoesMes();

  var transacoesPeriodo = transacoesDoPeriodo();

  exibirTransacoes(transacoesPeriodo);
  exibirResumo(transacoesPeriodo);
  exibirCategorias(transacoesPeriodo);
  exibirMetas(transacoesPeriodo);
  atualizarStatusFiltro();
}

function dividirLinhaCSV(linha) {
  var colunas = [];
  var atual = "";
  var dentroAspas = false;

  for (var i = 0; i < linha.length; i++) {
    var caractere = linha[i];

    if (caractere === '"') {
      if (dentroAspas && linha[i + 1] === '"') {
        atual = atual + '"';
        i++;
      } else {
        dentroAspas = !dentroAspas;
      }
    } else if (caractere === "," && !dentroAspas) {
      colunas.push(atual);
      atual = "";
    } else {
      atual = atual + caractere;
    }
  }

  colunas.push(atual);
  return colunas;
}

// Lê valores como 45, 45.90, 45,90 ou 1.500,50 (formato brasileiro).
function lerValorCSV(texto) {
  var limpo = String(texto || "").trim().replace(/^R\$\s*/i, "");

  if (limpo.indexOf(",") !== -1) {
    // 1.500,50 -> 1500.50
    limpo = limpo.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) {
    // 2.000 ou 1.250.000 -> pontos são separadores de milhar
    limpo = limpo.replace(/\./g, "");
  }

  return Number(limpo);
}

function importarCSV(texto) {
  var linhas = texto.replace(/^\uFEFF/, "").split(/\r?\n/);
  var importadas = 0;
  var ignoradas = 0;
  var ultimoMes = "";

  for (var i = 0; i < linhas.length; i++) {
    var linha = linhas[i].trim();

    if (linha === "") {
      continue;
    }

    var partes = dividirLinhaCSV(linha);
    var descricao = partes[0].trim();

    // Cabeçalho (descricao,valor,...) não é transação nem erro.
    if (importadas === 0 && ignoradas === 0 && descricao.toLowerCase() === "descricao") {
      continue;
    }

    var valor = lerValorCSV(partes[1]);
    var tipo = (partes[2] || "").trim().toLowerCase();
    var categoria = (partes[3] || "").trim();
    var data = (partes[4] || "").trim();

    if (descricao === "" || !isFinite(valor) || valor <= 0) {
      ignoradas = ignoradas + 1;
      continue;
    }

    if (tipo !== "receita" && tipo !== "despesa") {
      ignoradas = ignoradas + 1;
      continue;
    }

    if (!dataValida(data)) {
      data = hojeISO();
    }

    var transacao = registrarTransacao(descricao, valor, tipo, categoria, data);
    ultimoMes = transacao.data.slice(0, 7);
    importadas = importadas + 1;
  }

  if (importadas > 0 && filtroMes !== "todos") {
    filtroMes = ultimoMes;
  }

  atualizarTela();

  var statusCsv = document.getElementById("csv-status");
  if (statusCsv) {
    var resumo = importadas + " transação(ões) importada(s).";

    if (ignoradas > 0) {
      resumo += " " + ignoradas + " linha(s) ignorada(s): confira se têm descrição, valor maior que zero e tipo receita ou despesa.";
    }

    statusCsv.textContent = resumo;
  }

  var inputCsv = document.getElementById("arquivo-csv");
  if (inputCsv) {
    inputCsv.value = "";
  }
}

function escaparCSV(valor) {
  var texto = String(valor === undefined || valor === null ? "" : valor);

  if (/^[=+\-@]/.test(texto)) {
    texto = "'" + texto;
  }

  if (/[",\r\n]/.test(texto)) {
    return '"' + texto.replace(/"/g, '""') + '"';
  }

  return texto;
}

function linhaCSV(campos) {
  var colunas = [];

  for (var i = 0; i < campos.length; i++) {
    colunas.push(escaparCSV(campos[i]));
  }

  return colunas.join(",");
}

function exportarRelatorio() {
  var status = document.getElementById("exportar-status");
  var transacoesPeriodo = transacoesDoPeriodo();

  if (transacoesPeriodo.length === 0) {
    status.textContent = "Nenhuma transação no período para exportar.";
    return;
  }

  var ordenadas = transacoesPeriodo.slice().sort(function (a, b) {
    return (a.data || "").localeCompare(b.data || "");
  });

  var linhas = ["descricao,valor,tipo,categoria,data"];

  for (var i = 0; i < ordenadas.length; i++) {
    var transacao = ordenadas[i];
    linhas.push(linhaCSV([
      transacao.descricao,
      Number(transacao.valor).toFixed(2),
      transacao.tipo || (ehDespesa(transacao) ? "despesa" : "receita"),
      transacao.categoria || "",
      transacao.data
    ]));
  }

  var conteudo = "\uFEFF" + linhas.join("\r\n") + "\r\n";
  var blob = new Blob([conteudo], { type: "text/csv;charset=utf-8;" });
  var url = URL.createObjectURL(blob);
  var link = document.createElement("a");

  link.href = url;
  link.download = "relatorio-" + (filtroMes === "todos" ? "todos" : filtroMes) + ".csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);

  status.textContent = ordenadas.length + " transação(ões) exportada(s) em " + link.download + ".";
}

document.getElementById("btn-exportar").addEventListener("click", exportarRelatorio);

document.getElementById("form-receita").addEventListener("submit", function (evento) {
  evento.preventDefault();

  var descricao = document.getElementById("descricao").value.trim();
  var valor = Number(document.getElementById("valor").value);
  var data = document.getElementById("data-receita").value;

  if (descricao === "") {
    alert("Digite uma descrição.");
    return;
  }

  if (!isFinite(valor) || valor <= 0) {
    alert("Digite um valor maior que zero.");
    return;
  }

  if (!dataValida(data)) {
    alert("Escolha uma data válida.");
    return;
  }

  var transacao;

  if (transacaoEditandoId && transacaoEditandoTipo === "receita") {
    transacao = atualizarTransacao(transacaoEditandoId, descricao, valor, "receita", "", data);
  } else {
    transacao = registrarTransacao(descricao, valor, "receita", "", data);
  }

  if (transacao && filtroMes !== "todos") {
    filtroMes = transacao.data.slice(0, 7);
  }

  cancelarEdicao();
  atualizarTela();
});

document.getElementById("form-despesa").addEventListener("submit", function (evento) {
  evento.preventDefault();

  var descricao = document.getElementById("descricao-despesa").value.trim();
  var valor = Number(document.getElementById("valor-despesa").value);
  var categoria = document.getElementById("categoria-despesa").value;
  var data = document.getElementById("data-despesa").value;

  if (descricao === "") {
    alert("Digite uma descrição.");
    return;
  }

  if (!isFinite(valor) || valor <= 0) {
    alert("Digite um valor maior que zero.");
    return;
  }

  if (!dataValida(data)) {
    alert("Escolha uma data válida.");
    return;
  }

  var transacao;

  if (transacaoEditandoId && transacaoEditandoTipo === "despesa") {
    transacao = atualizarTransacao(transacaoEditandoId, descricao, valor, "despesa", categoria, data);
  } else {
    transacao = registrarTransacao(descricao, valor, "despesa", categoria, data);
  }

  if (transacao && filtroMes !== "todos") {
    filtroMes = transacao.data.slice(0, 7);
  }

  cancelarEdicao();
  atualizarTela();
});

document.getElementById("cancelar-receita").addEventListener("click", function () {
  cancelarEdicao();
});

document.getElementById("cancelar-despesa").addEventListener("click", function () {
  cancelarEdicao();
});

document.getElementById("btn-desfazer").addEventListener("click", function () {
  desfazerExclusao();
});

document.getElementById("form-meta").addEventListener("submit", function (evento) {
  evento.preventDefault();

  var categoria = document.getElementById("categoria-meta").value;
  var valor = Number(document.getElementById("valor-meta").value);

  if (!isFinite(valor) || valor <= 0) {
    alert("Digite uma meta maior que zero.");
    return;
  }

  metas[categoria] = valor;
  salvarMetas();
  atualizarTela();

  document.getElementById("valor-meta").value = "";
});

document.getElementById("arquivo-csv").addEventListener("change", function (evento) {
  var arquivo = evento.target.files[0];

  if (!arquivo) {
    return;
  }

  var statusCsv = document.getElementById("csv-status");

  if (statusCsv) {
    statusCsv.textContent = "Lendo " + arquivo.name + "...";
  }

  var leitor = new FileReader();

  leitor.onload = function () {
    importarCSV(leitor.result);
  };

  leitor.readAsText(arquivo, "UTF-8");
});

var contasOpenFinance = {
  "Banco Aurora": [
    { descricao: "Pix recebido", valor: 250, tipo: "receita" },
    { descricao: "Supermercado", valor: 320.5, tipo: "despesa", categoria: "Alimentação" },
    { descricao: "Posto de gasolina", valor: 180, tipo: "despesa", categoria: "Transporte" }
  ],
  "Banco Laranja": [
    { descricao: "Salário", valor: 2800, tipo: "receita" },
    { descricao: "Conta de luz", valor: 145.9, tipo: "despesa", categoria: "Moradia" },
    { descricao: "Farmácia", valor: 62.4, tipo: "despesa", categoria: "Saúde" },
    { descricao: "Streaming", valor: 39.9, tipo: "despesa", categoria: "Lazer" }
  ],
  "Fintech Pingo": [
    { descricao: "Transferência recebida", valor: 500, tipo: "receita" },
    { descricao: "Restaurante", valor: 88.6, tipo: "despesa", categoria: "Alimentação" },
    { descricao: "Aplicativo de transporte", valor: 27.5, tipo: "despesa", categoria: "Transporte" }
  ]
};

var bancosSincronizados = {};

document.getElementById("btn-openfinance").addEventListener("click", function () {
  var banco = document.getElementById("banco-openfinance").value;
  var consentimento = document.getElementById("consentimento-openfinance").checked;
  var status = document.getElementById("status-openfinance");
  var botao = document.getElementById("btn-openfinance");

  if (!consentimento) {
    alert("Marque a autorização para compartilhar os dados (simulado).");
    return;
  }

  if (bancosSincronizados[banco]) {
    status.textContent = "O " + banco + " já foi sincronizado nesta sessão.";
    return;
  }

  botao.disabled = true;
  status.textContent = "Conectando ao " + banco + "...";

  setTimeout(function () {
    var movimentacoes = contasOpenFinance[banco];
    var dataHoje = hojeISO();

    for (var i = 0; i < movimentacoes.length; i++) {
      var movimentacao = movimentacoes[i];
      registrarTransacao(movimentacao.descricao, movimentacao.valor, movimentacao.tipo, movimentacao.categoria, dataHoje);
    }

    if (filtroMes !== "todos") {
      filtroMes = mesAtual();
    }

    bancosSincronizados[banco] = true;
    atualizarTela();
    status.textContent = movimentacoes.length + " transação(ões) sincronizada(s) do " + banco + ".";
    botao.disabled = false;
  }, 1500);
});

document.getElementById("usuario-atual").textContent = "Olá, " + (usuario ? usuario.nome : "") + "!";
document.getElementById("btn-sair").addEventListener("click", sair);

document.getElementById("data-receita").value = hojeISO();
document.getElementById("data-despesa").value = hojeISO();

document.getElementById("filtro-mes").addEventListener("change", function () {
  filtroMes = this.value;
  atualizarTela();
});

atualizarTela();
