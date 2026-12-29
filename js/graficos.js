// Gráficos desenhados em SVG, sem biblioteca externa.
// Todo texto entra com textContent (nunca innerHTML), então uma descrição
// maliciosa não vira código na página.

import { formatarDinheiro, nomeMes, CORES_CATEGORIA } from "./financas.js";

const SVG = "http://www.w3.org/2000/svg";

function svg(tag, atributos = {}) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
  return el;
}

function limpar(container) {
  container.replaceChildren();
}

// Balão que aparece ao passar o mouse (ou tocar) num pedaço do gráfico.
function criarDica(container) {
  const dica = document.createElement("div");
  dica.className = "grafico-dica";
  dica.hidden = true;
  container.appendChild(dica);
  return {
    mostrar(linhas, x, y) {
      dica.replaceChildren(
        ...linhas.map((texto, i) => {
          const el = document.createElement(i === 0 ? "strong" : "span");
          el.textContent = texto;
          return el;
        })
      );
      dica.hidden = false;
      const caixa = container.getBoundingClientRect();
      const largura = dica.offsetWidth;
      dica.style.left = `${Math.min(Math.max(x - largura / 2, 4), caixa.width - largura - 4)}px`;
      dica.style.top = `${Math.max(y - dica.offsetHeight - 12, 4)}px`;
    },
    esconder() {
      dica.hidden = true;
    },
  };
}

function posicaoNoContainer(container, evento) {
  const caixa = container.getBoundingClientRect();
  return { x: evento.clientX - caixa.left, y: evento.clientY - caixa.top };
}

const corCategoria = (cat) => CORES_CATEGORIA[cat] || "#94a3b8";

// ------------------------------------------------------------------
// Rosca: para onde foi o dinheiro
// ------------------------------------------------------------------

export function desenharRosca(container, legenda, dados, { aoEscolher } = {}) {
  limpar(container);
  legenda.replaceChildren();
  const total = dados.reduce((a, d) => a + d.valor, 0);

  const tamanho = 220;
  const raio = 84;
  const espessura = 26;
  const circ = 2 * Math.PI * raio;
  const raiz = svg("svg", { viewBox: `0 0 ${tamanho} ${tamanho}`, role: "img", class: "rosca" });
  raiz.setAttribute("aria-label", total ? "Despesas por categoria" : "Sem despesas no mês");

  const fundo = svg("circle", { cx: 110, cy: 110, r: raio, fill: "none", class: "rosca-fundo", "stroke-width": espessura });
  raiz.appendChild(fundo);

  const centroValor = svg("text", { x: 110, y: 108, class: "rosca-valor", "text-anchor": "middle" });
  const centroRotulo = svg("text", { x: 110, y: 132, class: "rosca-rotulo", "text-anchor": "middle" });
  const mostrarCentro = (valor, rotulo) => {
    centroValor.textContent = formatarDinheiro(valor);
    centroRotulo.textContent = rotulo;
  };
  mostrarCentro(total, total ? "gasto no mês" : "nada gasto ainda");

  const dica = criarDica(container);
  let acumulado = 0;
  const fatias = [];

  dados.forEach((d, i) => {
    const fracao = d.valor / total;
    const comprimento = Math.max(fracao * circ - 2, 0.5);
    const fatia = svg("circle", {
      cx: 110,
      cy: 110,
      r: raio,
      fill: "none",
      stroke: corCategoria(d.categoria),
      "stroke-width": espessura,
      "stroke-dasharray": `0 ${circ}`,
      "stroke-dashoffset": -acumulado * circ,
      transform: "rotate(-90 110 110)",
      class: "rosca-fatia",
      tabindex: 0,
    });
    fatia.setAttribute("aria-label", `${d.categoria}: ${formatarDinheiro(d.valor)}`);
    // Anima "desenhando" cada fatia, uma depois da outra.
    requestAnimationFrame(() =>
      setTimeout(() => fatia.setAttribute("stroke-dasharray", `${comprimento} ${circ}`), 60 * i)
    );
    acumulado += fracao;

    const destacar = (evento) => {
      fatias.forEach((f) => f.classList.toggle("apagada", f !== fatia));
      mostrarCentro(d.valor, `${d.categoria} · ${Math.round(fracao * 100)}%`);
      if (evento && evento.clientX) {
        const p = posicaoNoContainer(container, evento);
        dica.mostrar([d.categoria, formatarDinheiro(d.valor), `${Math.round(fracao * 100)}% das despesas`], p.x, p.y);
      }
    };
    const soltar = () => {
      fatias.forEach((f) => f.classList.remove("apagada"));
      mostrarCentro(total, "gasto no mês");
      dica.esconder();
    };
    fatia.addEventListener("pointermove", destacar);
    fatia.addEventListener("focus", destacar);
    fatia.addEventListener("pointerleave", soltar);
    fatia.addEventListener("blur", soltar);
    fatia.addEventListener("click", () => aoEscolher && aoEscolher(d.categoria));
    fatias.push(fatia);
    raiz.appendChild(fatia);

    const item = document.createElement("li");
    const bolinha = document.createElement("span");
    bolinha.className = "legenda-cor";
    bolinha.style.background = corCategoria(d.categoria);
    const nome = document.createElement("span");
    nome.className = "legenda-nome";
    nome.textContent = d.categoria;
    const valor = document.createElement("span");
    valor.className = "legenda-valor";
    valor.textContent = formatarDinheiro(d.valor);
    const pct = document.createElement("span");
    pct.className = "legenda-pct";
    pct.textContent = `${Math.round(fracao * 100)}%`;
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "legenda-item";
    botao.title = `Ver transações de ${d.categoria}`;
    botao.append(bolinha, nome, pct, valor);
    botao.addEventListener("mouseenter", () => destacar());
    botao.addEventListener("mouseleave", soltar);
    botao.addEventListener("click", () => aoEscolher && aoEscolher(d.categoria));
    item.appendChild(botao);
    legenda.appendChild(item);
  });

  raiz.append(centroValor, centroRotulo);
  container.prepend(raiz);
}

// ------------------------------------------------------------------
// Barras: receitas x despesas dos últimos meses
// ------------------------------------------------------------------

export function desenharBarras(container, serie, mesAtual) {
  limpar(container);
  const L = Math.max(300, Math.round(container.clientWidth || 560));
  const A = 220;
  const margem = { topo: 16, base: 28, esq: 8, dir: 8 };
  const maximo = Math.max(1, ...serie.flatMap((m) => [m.receitas, m.despesas]));
  const largGrupo = (L - margem.esq - margem.dir) / serie.length;
  const largBarra = Math.min(22, largGrupo / 3.2);
  const alturaUtil = A - margem.topo - margem.base;

  const raiz = svg("svg", { viewBox: `0 0 ${L} ${A}`, role: "img", class: "barras" });
  raiz.setAttribute("aria-label", "Receitas e despesas dos últimos meses");

  for (let i = 0; i <= 3; i++) {
    const y = margem.topo + (alturaUtil * i) / 3;
    raiz.appendChild(svg("line", { x1: margem.esq, x2: L - margem.dir, y1: y, y2: y, class: "grade" }));
  }

  const dica = criarDica(container);

  serie.forEach((m, i) => {
    const centro = margem.esq + largGrupo * i + largGrupo / 2;
    const grupo = svg("g", { class: `barra-grupo${m.mes === mesAtual ? " atual" : ""}`, tabindex: 0 });
    grupo.setAttribute("aria-label", `${nomeMes(m.mes)}: receitas ${formatarDinheiro(m.receitas)}, despesas ${formatarDinheiro(m.despesas)}`);

    const alvo = svg("rect", { x: centro - largGrupo / 2, y: 0, width: largGrupo, height: A - margem.base, class: "barra-alvo" });
    grupo.appendChild(alvo);

    [["receitas", -1], ["despesas", 1]].forEach(([campo, lado], k) => {
      const h = (m[campo] / maximo) * alturaUtil;
      const x = centro + (lado < 0 ? -largBarra - 2 : 2);
      const barra = svg("rect", {
        x,
        y: A - margem.base,
        width: largBarra,
        height: 0,
        rx: 5,
        class: `barra barra-${campo}`,
      });
      requestAnimationFrame(() =>
        setTimeout(() => {
          barra.setAttribute("y", A - margem.base - h);
          barra.setAttribute("height", Math.max(h, m[campo] > 0 ? 2 : 0));
        }, 40 * i + 30 * k)
      );
      grupo.appendChild(barra);
    });

    const rotulo = svg("text", { x: centro, y: A - 8, class: "barra-rotulo", "text-anchor": "middle" });
    rotulo.textContent = nomeMes(m.mes, { curto: true });
    grupo.appendChild(rotulo);

    const mostrar = (evento) => {
      const caixa = container.getBoundingClientRect();
      const x = evento && evento.clientX ? posicaoNoContainer(container, evento).x : (centro / L) * caixa.width;
      dica.mostrar(
        [
          nomeMes(m.mes),
          `Entrou ${formatarDinheiro(m.receitas)}`,
          `Saiu ${formatarDinheiro(m.despesas)}`,
          `Sobrou ${formatarDinheiro(m.saldo)}`,
        ],
        x,
        caixa.height * 0.35
      );
    };
    grupo.addEventListener("pointermove", mostrar);
    grupo.addEventListener("focus", mostrar);
    grupo.addEventListener("pointerleave", () => dica.esconder());
    grupo.addEventListener("blur", () => dica.esconder());
    raiz.appendChild(grupo);
  });

  container.prepend(raiz);
}

// ------------------------------------------------------------------
// Linha: saldo dia a dia, com a projeção tracejada até o fim do mês
// ------------------------------------------------------------------

export function desenharLinhaSaldo(container, pontos, { diaHoje = null, saldoProjetado = null } = {}) {
  limpar(container);
  // Usa o tamanho real do espaço, para a linha ocupar a largura toda.
  const L = Math.max(280, Math.round(container.clientWidth || 600));
  const A = Math.max(100, Math.round(container.clientHeight || 150));
  const m = 10;
  const ultimoReal = diaHoje ?? pontos.length;
  const reais = pontos.slice(0, ultimoReal);
  const valores = reais.map((p) => p.saldo);
  if (saldoProjetado != null) valores.push(saldoProjetado);
  // Escala acompanha os valores (com folga), para a variação aparecer.
  const menor = Math.min(...valores);
  const maior = Math.max(...valores, 1);
  const folga = (maior - menor) * 0.18 || Math.abs(maior) * 0.1 || 1;
  const min = menor >= 0 ? Math.max(0, menor - folga) : menor - folga;
  const max = maior + folga;
  const faixa = max - min || 1;
  const x = (dia) => m + ((dia - 1) / Math.max(1, pontos.length - 1)) * (L - 2 * m);
  const y = (v) => m + (1 - (v - min) / faixa) * (A - 2 * m);

  const raiz = svg("svg", { viewBox: `0 0 ${L} ${A}`, class: "linha-saldo", "aria-hidden": "true" });
  const defs = svg("defs");
  const grad = svg("linearGradient", { id: "grad-saldo", x1: 0, x2: 0, y1: 0, y2: 1 });
  grad.append(svg("stop", { offset: "0%", class: "grad-topo" }), svg("stop", { offset: "100%", class: "grad-base" }));
  defs.appendChild(grad);
  raiz.appendChild(defs);

  if (min < 0) raiz.appendChild(svg("line", { x1: m, x2: L - m, y1: y(0), y2: y(0), class: "linha-zero" }));

  if (reais.length) {
    const caminho = reais.map((p, i) => `${i ? "L" : "M"}${x(p.dia).toFixed(1)},${y(p.saldo).toFixed(1)}`).join(" ");
    const area = `${caminho} L${x(reais[reais.length - 1].dia).toFixed(1)},${A - m} L${x(1).toFixed(1)},${A - m} Z`;
    raiz.appendChild(svg("path", { d: area, class: "linha-area" }));
    const linha = svg("path", { d: caminho, class: "linha-real", pathLength: 1 });
    raiz.appendChild(linha);

    if (saldoProjetado != null && ultimoReal < pontos.length) {
      const ultimo = reais[reais.length - 1];
      raiz.appendChild(
        svg("path", {
          d: `M${x(ultimo.dia)},${y(ultimo.saldo)} L${x(pontos.length)},${y(saldoProjetado)}`,
          class: `linha-projecao${saldoProjetado < 0 ? " negativa" : ""}`,
        })
      );
      raiz.appendChild(svg("circle", { cx: x(pontos.length), cy: y(saldoProjetado), r: 4, class: "ponto-projecao" }));
    }
    const ultimo = reais[reais.length - 1];
    raiz.appendChild(svg("circle", { cx: x(ultimo.dia), cy: y(ultimo.saldo), r: 5, class: "ponto-hoje" }));
  }

  container.appendChild(raiz);
}
