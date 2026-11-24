# EBOOK — Controle Financeiro do Zero
### Tutorial guiado, microetapa por microetapa

> Projeto didático: um site responsivo de controle financeiro pessoal (receitas, despesas, saldo, datas e filtro por mês, metas por categoria, edição/exclusão com desfazer e exportação de CSV), construído do zero, ensinando programação para iniciantes absolutos.

---

## Como funciona este tutorial
- Avançamos **uma microetapa por vez**, sempre com: objetivo → implementação → explicação → teste → resultado.
- Linguagem acessível: cada conceito novo é explicado primeiro em português simples.
- O projeto usa apenas HTML, CSS e JavaScript puro — sem instalar nada além de um editor (VSCode, opcional).
- Alguns exemplos fixam datas de outubro de 2026 só para demonstrar o filtro; o `exemplo-extrato.csv` usa novembro de 2026, o mês da apresentação.

---

## Sumário
1. Fase 1 — Estrutura e interface básica
   - Microetapa 1: A estrutura de arquivos
   - Microetapa 2: A base do HTML
   - Microetapa 3: O primeiro CSS
   - Microetapa 4: O primeiro JavaScript
2. Fase 2 — Cadastro de transações
   - Microetapa 1: O formulário de receita
   - Microetapa 1b: O visual dark + laranja
   - Microetapa 2: O botão Adicionar funciona
   - Microetapa 3: O formulário de despesa
   - Microetapa 3b: Salvando com localStorage
   - Microetapa 4: O extrato (array e JSON)
   - Bugs corrigidos: saldo após F5 + transação sem valor
3. Fase 3 — Categorias e organização
   - Microetapa 1: O seletor de categorias
   - Microetapa 2: Salvar a categoria em cada transação
   - Microetapa 3: Mostrar a categoria no extrato
4. Fase 4 — Resumo e total por categoria
   - Microetapa 1: Tipo da transação e cores no extrato (verde/vermelho)
   - Microetapa 2: A seção Resumo (total de receitas e despesas)
   - Microetapa 3: Gastos por categoria
5. Fase 5 — Aperfeiçoamentos e diferenciais
   - Microetapa 1: Importação de extrato em CSV
   - Microetapa 2: Open Finance simulado
6. Fase 6 — Entrada do site: landing + cadastro/login
   - Microetapa 1: Separar o app em app.html
   - Microetapa 2: A biblioteca auth.js
   - Microetapa 3: Cadastro (cadastro.html + cadastro.js)
   - Microetapa 4: Login (login.html + login.js)
   - Microetapa 5: Proteger o app + dados por usuário
   - Microetapa 6: A landing (index.html + entrar.css)
   - Microetapa 7: Aplicar o visual da landing ao app (app.html + style.css)
7. Fase 7 — Metas de gasto por categoria
   - Microetapa 1: Guardar as metas por usuário
   - Microetapa 2: Formulário para definir a meta
   - Microetapa 3: Barra de progresso, aviso e remoção
8. Fase 8 — Datas nas transações e filtro por mês
   - Microetapa 1: Data local em formato ISO
   - Microetapa 2: Migrar transações antigas
   - Microetapa 3: Data nos formulários
   - Microetapa 4: Filtro de período
   - Microetapa 5: Resumo, extrato, categorias e metas do período
   - Microetapa 6: CSV e Open Finance com data
9. Fase 9 — Editar e excluir transações
   - Microetapa 1: Ids estáveis e migração
   - Microetapa 2: Botões de ação no extrato
   - Microetapa 3: Editar nos formulários
   - Microetapa 4: Excluir com confirmação
10. Fase 10 — Desfazer exclusão
   - Microetapa 1: Guardar a última exclusão e mostrar o aviso
   - Microetapa 2: Restaurar a transação e o saldo
   - Microetapa 3: Temporizador e exclusões consecutivas
   - Microetapa 4: Filtro, estilos, acessibilidade e testes
11. Fase 11 — Exportar relatório em CSV
   - Microetapa 1: Botão de exportação e status
   - Microetapa 2: Montando o CSV (escapar células e BOM)
   - Microetapa 3: Baixando o arquivo com Blob
12. GitHub: subindo o projeto para a nuvem
13. Conceitos aprendidos até aqui (glossário)
14. Encerramento — resumo e ideias futuras
15. Relatório de IA — como o trabalho foi feito

---

# FASE 1 — ESTRUTURA E INTERFACE BÁSICA

## Microetapa 1 — A estrutura de arquivos

**Objetivo:** criar a "casa" do projeto: uma pasta com 4 arquivos.

**O que foi criado:**

| Arquivo | Função |
|---|---|
| `index.html` | Estrutura da página (textos, campos, botões) |
| `style.css` | Visual (cores, espaçamento, responsividade) |
| `app.js` | Lógica (somar, guardar, mostrar dados) |
| `PROGRESSO.md` | Memória do projeto (este diário) |

**Conceito novo: extensão de arquivo.** É o final do nome (`html`, `css`, `js`, `md`). Diz ao computador o tipo do arquivo e qual programa sabe abrir. O `index.html` é sempre a porta de entrada de um site.

---

## Microetapa 2 — A base do HTML

**Objetivo:** montar o esqueleto: cabeçalho e área principal.

```html
<body>
  <header>
    <h1>Meu Controle Financeiro</h1>
  </header>
  <main>
    <p>Aqui vão ficar seus registros de receitas e despesas.</p>
  </main>
</body>
```

**Explicação:**
- `<header>` → o topo da página (cabeçalho). Tag semântica: diz a função daquela parte.
- `<h1>` → título grande.
- `<main>` → a área principal do conteúdo.
- `<p>` → parágrafo.

**Conceito novo: tags em pares.** `<header>` abre e `</header>` fecha. É como caixas: o que está dentro pertence à caixa. Caixas podem ficar dentro de outras (o `<h1>` dentro do `<header>`).

---

## Microetapa 3 — O primeiro CSS

**Objetivo:** dar cores e organização; funcionar em PC e celular.

Ligamos o CSS ao HTML com: `<link rel="stylesheet" href="style.css">`

```css
body {
  font-family: Arial, sans-serif;
  margin: 0;
  background-color: #f4f4f9;
  color: #333;
}

header {
  background-color: #4a90e2;
  color: white;
  padding: 20px;
  text-align: center;
}

@media (min-width: 768px) {
  main {
    max-width: 700px;
    margin: 0 auto;
  }
}
```

**Explicação:**
- `body` → regras gerais da página. `font-family` define a letra; `margin: 0` remove bordas automáticas; `#f4f4f9` é um **código de cor hexadecimal** (sempre começa com `#`).
- `padding` → espaço interno da caixa ("respiro").
- `text-align: center` → centraliza texto.

**Conceito novo: media query (responsividade).** `@media (min-width: 768px)` aplica as regras de dentro **somente** quando a tela tem pelo menos 768px (PC/tablet). No celular, a área principal ocupa a largura toda; no PC ela fica estreita e centralizada (`margin: 0 auto`).

---

## Microetapa 4 — O primeiro JavaScript

**Objetivo:** JS escreve o saldo na tela. Nasceu a divisão que vale para todo o projeto: **HTML define o lugar, CSS enfeita, JS comanda.**

```html
<p>R$ <span id="saldo"></span></p>
<script src="app.js"></script>
```

```js
var saldo = 0;

function exibirSaldo() {
  document.getElementById("saldo").textContent = "R$ " + saldo.toFixed(2).replace(".", ",");
}

exibirSaldo();
```

**Explicação:**
- `<span id="saldo">` → uma "caixinha" com um **endereço** (`id`). O JS usa o endereço para achar e preencher o lugar.
- `<script src="app.js"></script>` → carrega o JS (como o `<link>` carrega o CSS).
- `var saldo = 0;` → **variável**: uma caixa na memória que guarda um valor.
- `function exibirSaldo() { ... }` → **função**: um bloco de código que executa quando chamado.
- `document.getElementById("saldo")` → o JS "conversando" com o HTML: pega o elemento pelo id.
- `.textContent` → substitui o texto dentro do elemento.
- `saldo.toFixed(2)` → força 2 casas decimais. `.replace(".", ",")` → troca ponto por vírgula (formato brasileiro).
- `exibirSaldo();` → **chamada da função** — sem ela, a função só existe escrita, não roda.

---

# FASE 2 — CADASTRO DE TRANSAÇÕES

## Microetapa 1 — O formulário de receita

**Objetivo:** criar a tela para digitar descrição e valor de uma receita.

```html
<form id="form-receita">
  <label for="descricao">Descrição</label>
  <input type="text" id="descricao" placeholder="Ex: Salário">
  <label for="valor">Valor (R$)</label>
  <input type="number" id="valor" step="0.01" min="0">
  <button type="submit">Adicionar</button>
</form>
```

**Explicação:**
- `<form>` → formulário (área de preenchimento). Ganhou `id` para o JS achar.
- `<label for="descricao">` → etiqueta; o `for` liga ao campo de mesmo `id`.
- `input type="text"` → campo de texto; `placeholder` é a sugestão que some ao digitar.
- `input type="number"` → só aceita números; `step="0.01"` permite centavos; `min="0"` barra negativos.
- `button type="submit"` → botão que "envia" o formulário (o JS vai interceptar isso). `cursor: pointer` no CSS deixa o mouse como "mãozinha".

---

## Microetapa 1b — O visual dark + laranja

**Objetivo:** trocar a "roupa" da página: tema escuro com laranja, inspirado no Meu Planner Financeiro.

Paleta: fundo `#111827`, cartões `#1f2937`, destaque `#f97316`, texto `#f9fafb`.

**O que se aprendeu:**
- **Dark mode cria profundidade**: o que está "por cima" é mais claro que o fundo.
- **Seletor combinado** `header h1` → "o `<h1>` dentro do `<header>`".
- `section` com `border-radius` → cantos arredondados viram cartões.
- Contraste: campo escuro com texto claro (legibilidade).
- `#saldo` (o `#` = "elemento com o id saldo") com `font-size: 2em` e `font-weight: bold` → saldo com destaque.

---

## Microetapa 2 — O botão Adicionar funciona

**Objetivo:** o clique no botão pega o valor digitado, soma ao saldo e mostra na tela.

```js
document.getElementById("form-receita").addEventListener("submit", function (evento) {
  evento.preventDefault();

  var descricao = document.getElementById("descricao").value;
  var valor = Number(document.getElementById("valor").value);

  saldo = saldo + valor;
  exibirSaldo();
});
```

**Explicação:**
- `addEventListener("submit", ...)` → o JS **escuta** o evento de clique no botão do formulário.
- `evento.preventDefault()` → **impede o comportamento padrão**: recarregar a página. Sem isso, tudo se apagava.
- `.value` → lê o que o usuário digitou.
- `Number(...)` → converte o texto (**"250"**) em número (**250**). Sem isso, `"250" + 100` viraria `"250100"` (junção de textos, não soma).
- `var descricao` → guardada para ser usada na etapa da lista de transações (mais à frente).

**Conceito novo: evento.** Um sinal do navegador ("alguém clicou"). O JS escuta e reage.

---

## Microetapa 3 — O formulário de despesa

**Objetivo:** cadastrar despesas — mesma estrutura da receita, mas **subtrai** valor.

Campos com **ids diferentes** (`descricao-despesa`, `valor-despesa`) porque **ids devem ser únicos** na página — senão o JS não sabe qual campo é qual.

```js
document.getElementById("form-despesa").addEventListener("submit", function (evento) {
  evento.preventDefault();
  var valor = Number(document.getElementById("valor-despesa").value);
  saldo = saldo - valor;
  exibirSaldo();
});
```

**Lição sobre padrão:** copiamos uma estrutura parecida e ajustamos o essencial (o `id` e o sinal `-`). Esse é um padrão comum em programação. Mais adiante vamos reduzir a repetição.

---

## Microetapa 3b — Salvando com localStorage

**Objetivo:** os dados sobreviverem ao F5, sem servidor.

```js
var saldo = Number(localStorage.getItem("saldo")) || 0;

function exibirSaldo() {
  document.getElementById("saldo").textContent = "R$ " + saldo.toFixed(2).replace(".", ",");
  localStorage.setItem("saldo", saldo);
}
```

**Explicação:**
- `localStorage.getItem("saldo")` → lê da "gaveta" do navegador (devolve texto ou `null`).
- `Number(...)` → converte de volta para número (a gaveta só guarda texto).
- `|| 0` → "ou então 0": se não houver nada guardado, começa em 0.
- `localStorage.setItem("saldo", saldo)` → grava na gaveta. Foi colocada dentro de `exibirSaldo()`, que roda a cada mudança → **sempre que muda, salva** (um único lugar para salvar evita bugs).

**Conceito novo: persistência.** Guardar informações para além do momento em que o programa roda. É o que faz o app lembrar do usuário.

**Como ver a gaveta:** F12 → aba Application → Local Storage → nome do arquivo.

---

## Microetapa 4 — O extrato (array e JSON)

**Objetivo:** cada transação aparece na tela como item do "Extrato" (descrição + valor), e a lista inteira também é salva na gaveta.

HTML (nova seção):
```html
<section>
  <h2>Extrato</h2>
  <ul id="lista-transacoes"></ul>
</section>
```

CSS:
```css
ul { list-style: none; padding: 0; margin: 0; }
li { background-color: #111827; padding: 10px; border-radius: 6px; margin-bottom: 8px; }
```

JS (as novidades):
```js
var transacoes = JSON.parse(localStorage.getItem("transacoes")) || [];

function salvarTransacoes() {
  localStorage.setItem("transacoes", JSON.stringify(transacoes));
}

function exibirTransacoes() {
  var lista = document.getElementById("lista-transacoes");
  lista.textContent = "";

  for (var i = 0; i < transacoes.length; i++) {
    var item = document.createElement("li");
    var transacao = transacoes[i];
    item.textContent = transacao.descricao + " — R$ " + transacao.valor.toFixed(2).replace(".", ",");
    lista.appendChild(item);
  }
}
```

E nos dois formulários, ao adicionar: `transacoes.push({ descricao: descricao, valor: valor });` + `salvarTransacoes();` + `exibirTransacoes();`

**Conceitos novos:**
- **Array (lista):** `[ ]` guarda vários valores em fila. `var transacoes` é a lista de transações.
- **Objeto:** `{ chave: valor }` guarda várias informações sobre a mesma coisa (descrição + valor).
- **`push(...)`:** adiciona um item no final da lista.
- **Laço `for`:** repete enquanto a condição valer. `for (var i = 0; i < transacoes.length; i++)` percorre a lista do primeiro ao último; `transacoes[i]` é o item da vez. `length` = tamanho.
- **`document.createElement("li")`:** cria um item (ainda fora da tela).
- **`lista.appendChild(item)`:** anexa o item criado dentro da lista da página.
- **JSON:** a gaveta só guarda texto. `JSON.stringify(transacoes)` transforma a lista em texto (para salvar); `JSON.parse(...)` transforma de volta em lista (para ler). É a "ponte texto ↔ lista".
- **`lista.textContent = ""`:** limpa antes de redesenhar — sem isso, a lista dobraria a cada clique.

🎉 **Fim da Fase 2.** O app soma, subtrai, mostra o histórico e não perde nada.

---

## BUG CORRIGIDO — transação sem valor entrava no extrato

**Sintoma (você relatou):** clicar em "Adicionar" com o valor vazio criava a transação mesmo assim.

**Diagnóstico:** `Number("")` vira `0` (campo vazio = 0), e não havia nenhuma checagem antes de salvar. Os campos de formulário *sugerem*, mas não *bloqueiam* — a proteção de verdade é feita no código.

**Correção (validação de entrada)** — adicionada nos DOIS formulários, antes de qualquer coisa:
```js
if (valor <= 0) {
  alert("Digite um valor maior que zero.");
  return;
}
```

**Conceitos novos:**
- **`if (condição)`:** o "se" da programação — executa o bloco só se a condição for verdadeira.
- **`alert("...")`:** janelinha de aviso do navegador (retorno ao usuário).
- **`return;`:** sai da função na hora, ignorando o resto. Como a checagem vem antes do saldo/extrato, nada é somado nem listado. É o "ponto de interdição".

**Lição:** todo dado que entra no sistema precisa ser **validado** antes de ser usado. Isso se chama validação de entrada e é uma base de segurança em qualquer app.

---

# FASE 3 — CATEGORIAS E ORGANIZAÇÃO

## Microetapa 1 — O seletor de categorias

**Objetivo:** adicionar um menu de escolha (dropdown) com categorias no formulário de despesas, para futuramente organizar e resumir os gastos.

**Por que:** sem categoria, o extrato é só uma lista solta. Com ela, poderemos responder "quanto gastei em alimentação?" — o coração de um controle financeiro.

HTML adicionado ao formulário de despesa:
```html
<label for="categoria-despesa">Categoria</label>
<select id="categoria-despesa">
  <option>Moradia</option>
  <option>Alimentação</option>
  <option>Transporte</option>
  <option>Lazer</option>
  <option>Saúde</option>
  <option>Outros</option>
</select>
```

CSS (mesmas regras do input, para que os campos tenham a mesma aparência):
```css
select {
  width: 100%;
  padding: 8px;
  border: 1px solid #374151;
  border-radius: 4px;
  background-color: #111827;
  color: #f9fafb;
}
```

**Conceitos novos:**
- **`<select>`** = caixa de menu (dropdown). Igual aos outros campos: `<label>` explicando + `id` para o JS achar.
- **`<option>`** = cada escolha possível dentro do menu. O primeiro já vem selecionado por padrão.
- **Categorias iniciais:** Moradia, Alimentação, Transporte, Lazer, Saúde, Outros.

**Importante:** nesta microetapa a categoria aparece na tela, mas **ainda não é salva** — isso é a próxima etapa (o JS precisa ler o valor do `<select>` e guardá-lo).

---

## Microetapa 2 — Salvar a categoria em cada transação

**Objetivo:** o JS passar a ler o valor escolhido no menu e guardá-lo junto com a despesa.

```js
var categoria = document.getElementById("categoria-despesa").value;
transacoes.push({ descricao: descricao, valor: valor, categoria: categoria });
```

**Explicação:**
- `document.getElementById("categoria-despesa").value` → lemos o valor escolhido no `<select>`. Todo campo tem `.value`: no `<input>` é o texto digitado; no `<select>` é a `<option>` selecionada.
- `categoria: categoria` → adicionamos um **novo campo** ao objeto da transação. O objeto nasceu com `{ descricao, valor }` e agora tem também `categoria`.
- **Não foi preciso mudar como salvamos:** a lista inteira já é guardada com `salvarTransacoes()` (JSON). Como o objeto ganhou o campo novo, ele é salvo automaticamente.

---

## Microetapa 3 — Mostrar a categoria no extrato

**Objetivo:** o item do extrato mostrar a categoria, mas só quando ela existir (receitas não têm categoria).

```js
if (transacao.categoria) {
  item.textContent = transacao.descricao + " [" + transacao.categoria + "] — R$ " + transacao.valor.toFixed(2).replace(".", ",");
} else {
  item.textContent = transacao.descricao + " — R$ " + transacao.valor.toFixed(2).replace(".", ",");
}
```

**Explicação:**
- **`if` / `else`** → "se ... senão ...". Um caminho quando a condição é verdadeira, outro quando é falsa.
- `if (transacao.categoria)` → além de `true`/`false`, o `if` aceita qualquer valor "verdadeiro". Se o campo não existir, é `undefined` (falso) → cai no `else`.
- **Lição:** o mesmo tipo de dado pode ter **formatos diferentes** (despesa tem categoria, receita não). O código precisa se adaptar a isso.

🎉 **Fim da Fase 3.** As despesas agora estão organizadas por categoria.

---

# FASE 4 — RESUMO E TOTAL POR CATEGORIA

## Microetapa 1 — Tipo da transação e cores no extrato (verde/vermelho)

**Objetivo:** pintar de **verde** o que entra (receita) e de **vermelho** o que sai (despesa). Para isso, cada transação precisa "saber" o que ela é.

Antes, o extrato só somava/subtraía o saldo, mas o item não guardava **se era** receita ou despesa. Adicionamos um campo `tipo` no objeto:

```js
transacoes.push({ descricao: descricao, valor: valor, tipo: "receita" });
transacoes.push({ descricao: descricao, valor: valor, categoria: categoria, tipo: "despesa" });
```

Agora o JS consegue identificar cada uma. Criamos uma **função auxiliar** (evita repetir a mesma pergunta em vários lugares):

```js
function ehDespesa(transacao) {
  return transacao.tipo === "despesa" || (!transacao.tipo && transacao.categoria);
}
```

No extrato, usamos o tipo para escolher a cor e o sinal:

```js
var despesa = ehDespesa(transacao);
var sinal = despesa ? "- " : "+ ";
item.textContent = transacao.descricao + " — " + sinal + formatarDinheiro(transacao.valor);
item.className = despesa ? "despesa" : "receita";
```

CSS das cores:

```css
.receita {
  color: #22c55e;
  font-weight: bold;
}

.despesa {
  color: #ef4444;
  font-weight: bold;
}
```

**Conceitos novos:**
- **Campo `tipo`:** guarda a "natureza" da transação. É o dado que faltava para colorir e resumir.
- **`===`:** comparação de valor e tipo (diferente de `=` que *atribui*). "É exatamente igual a".
- **Operador ternário `condição ? a : b`:** versão curta do `if/else` — "se for verdade, use `a`; senão, `b`".
- **`item.className`:** troca a classe CSS do elemento criado, ligando-o às regras `.receita` / `.despesa`.
- **Função auxiliar:** uma pequena função reaproveitada em vários pontos — deixa o código mais limpo (princípio DRY, "Don't Repeat Yourself").
- **Retrocompatibilidade:** `ehDespesa` também reconhece despesas antigas (salvas antes do campo `tipo`), usando a presença de `categoria` como pista.

---

## Microetapa 2 — A seção Resumo (total de receitas e despesas)

**Objetivo:** mostrar, separadamente, quanto entrou e quanto saiu — e não só o saldo final.

HTML (nova seção, logo abaixo do saldo):

```html
<section>
  <h2>Resumo</h2>
  <p>Receitas: <span id="total-receitas" class="receita"></span></p>
  <p>Despesas: <span id="total-despesas" class="despesa"></span></p>
</section>
```

JS — percorremos a lista somando em **acumuladores**:

```js
function exibirResumo() {
  var totalReceitas = 0;
  var totalDespesas = 0;

  for (var i = 0; i < transacoes.length; i++) {
    if (ehDespesa(transacoes[i])) {
      totalDespesas = totalDespesas + transacoes[i].valor;
    } else {
      totalReceitas = totalReceitas + transacoes[i].valor;
    }
  }

  document.getElementById("total-receitas").textContent = formatarDinheiro(totalReceitas);
  document.getElementById("total-despesas").textContent = formatarDinheiro(totalDespesas);
}
```

**Conceitos novos:**
- **Acumulador:** uma variável que começa em `0` e vai recebendo soma a cada volta do laço (`total = total + valor`). É assim que se calcula total em qualquer sistema.
- **Verde e vermelho com significado:** a cor comunica rápido (entrada x saída). É a mesma ideia das planilhas financeiras.

---

## Microetapa 3 — Gastos por categoria

**Objetivo:** responder "quanto gastei em cada categoria?" — somando os valores por categoria.

HTML (nova seção):

```html
<section>
  <h2>Gastos por categoria</h2>
  <ul id="lista-categorias"></ul>
</section>
```

JS — usamos um **objeto como dicionário**: a categoria é a *chave* e o total é o *valor*:

```js
function exibirCategorias() {
  var lista = document.getElementById("lista-categorias");
  lista.textContent = "";

  var totais = {};

  for (var i = 0; i < transacoes.length; i++) {
    var transacao = transacoes[i];

    if (ehDespesa(transacao)) {
      var categoria = transacao.categoria;

      if (totais[categoria]) {
        totais[categoria] = totais[categoria] + transacao.valor;
      } else {
        totais[categoria] = transacao.valor;
      }
    }
  }

  for (var categoria in totais) {
    var item = document.createElement("li");
    item.textContent = categoria + " — " + formatarDinheiro(totais[categoria]);
    lista.appendChild(item);
  }
}
```

**Conceitos novos:**
- **Objeto como dicionário:** `totais[categoria]` usa o *valor da variável* como chave. Se `categoria` vale `"Lazer"`, é o mesmo que `totais["Lazer"]`.
- **Criar a chave na primeira vez:** se `totais[categoria]` ainda não existe, guardamos o primeiro valor; nas próximas, somamos. É o padrão "inicializa e acumula".
- **Laço `for...in`:** percorre as **chaves** de um objeto (aqui, cada categoria), diferente do `for` clássico que percorre posições de uma lista.
- **`formatarDinheiro`:** função criada para não repetir `"R$ " + valor.toFixed(2).replace(".", ",")` em todo lugar.

🎉 **Fim da Fase 4.** O app mostra saldo, resumo com cores e os gastos por categoria.

---

# FASE 5 — APERFEIÇOAMENTOS E DIFERENCIAIS

## Microetapa 1 — Importação de extrato em CSV

**Objetivo:** em vez de digitar transação por transação, o usuário escolhe um arquivo `.csv` (planilha em texto) e o app lança todas de uma vez. É o "diferencial" do projeto.

**Por que CSV:** é um formato simples e universal (abre no Excel, Google Planilhas e bloco de notas). Serve como uma alternativa didática ao Open Finance (que exigiria banco e certificados).

**Formato adotado** (uma transação por linha):

```
descricao,valor,tipo,categoria
Salario,3000,receita,
Mercado,450.75,despesa,Alimentação
Aluguel,1200,despesa,Moradia
```

- Colunas separadas por **vírgula**; decimal com **ponto** (padrão do CSV).
- `tipo` deve ser `receita` ou `despesa`; `categoria` só para despesas (pode ficar vazia).
- A primeira linha é o **cabeçalho** (nomes das colunas) — o app a ignora sozinho.

HTML (nova seção):

```html
<section>
  <h2>Importar extrato (CSV)</h2>
  <p class="dica">Formato: descricao,valor,tipo,categoria (uma transação por linha).</p>
  <input type="file" id="arquivo-csv" accept=".csv">
</section>
```

Primeiro, uma **refatoração** (reduzir repetição): as duas telas já faziam a mesma coisa — atualizar saldo, guardar e redesenhar. Extraímos isso para funções reutilizáveis:

```js
function registrarTransacao(descricao, valor, tipo, categoria) {
  if (tipo === "despesa") {
    saldo = saldo - valor;
  } else {
    saldo = saldo + valor;
  }

  var transacao = { descricao: descricao, valor: valor, tipo: tipo };

  if (categoria) {
    transacao.categoria = categoria;
  }

  transacoes.push(transacao);
}

function atualizarTela() {
  exibirSaldo();
  salvarTransacoes();
  exibirTransacoes();
  exibirResumo();
  exibirCategorias();
}
```

Assim, os formulários e a importação usam **a mesma lógica** (fonte única, menos bugs). A leitura do arquivo:

```js
document.getElementById("arquivo-csv").addEventListener("change", function (evento) {
  var arquivo = evento.target.files[0];

  if (!arquivo) {
    return;
  }

  var leitor = new FileReader();

  leitor.onload = function () {
    importarCSV(leitor.result);
  };

  leitor.readAsText(arquivo, "UTF-8");
});
```

E a função que interpreta o texto do CSV:

```js
function importarCSV(texto) {
  var linhas = texto.split(/\r?\n/);
  var importadas = 0;

  for (var i = 0; i < linhas.length; i++) {
    var linha = linhas[i].trim();

    if (linha === "") {
      continue;
    }

    var partes = linha.split(",");
    var descricao = partes[0].trim();
    var valor = Number(partes[1]);
    var tipo = (partes[2] || "").trim().toLowerCase();
    var categoria = (partes[3] || "").trim();

    if (descricao === "" || isNaN(valor) || valor <= 0) {
      continue;
    }

    if (tipo !== "receita" && tipo !== "despesa") {
      continue;
    }

    registrarTransacao(descricao, valor, tipo, categoria);
    importadas = importadas + 1;
  }

  atualizarTela();
  alert(importadas + " transação(ões) importada(s).");
}
```

**Conceitos novos:**
- **`<input type="file">`** → abre a janela do computador para escolher um arquivo. `accept=".csv"` filtra por tipo. O arquivo escolhido fica em `evento.target.files[0]`.
- **`FileReader`** → objeto do navegador que **lê arquivos**. `readAsText(arquivo, "UTF-8")` lê como texto; quando termina (`onload`), o conteúdo está em `leitor.result`. É assíncrono: os dados só chegam depois, dentro do `onload`.
- **`split(/\r?\n/)`** → quebra o texto em linhas. O `/\r?\n/` é uma **expressão regular** que aceita tanto `\n` (Linux) quanto `\r\n` (Windows).
- **`.trim()`** → remove espaços em branco e o "enter" do começo/fim de um texto (evita linhas e células "sujas").
- **`isNaN(valor)`** → "is Not a Number" (não é número). `Number("abc")` vira `NaN`; usamos isso para **descartar linhas inválidas** (inclusive o cabeçalho, pois a coluna valor tem a palavra "valor").
- **`continue;`** → pula para a próxima volta do laço **na hora**, sem executar o resto do bloco. Diferente do `return` (que sai da função toda), aqui pulamos só a linha inválida e continuamos importando.
- **`(partes[2] || "")`** → se a célula não existir (linha curta), usamos texto vazio para evitar erro.
- **`.toLowerCase()`** → deixa o texto minúsculo, para aceitar `Receita`, `RECEITA` ou `receita`.
- **Refatoração / DRY:** `registrarTransacao` e `atualizarTela` centralizam a lógica. Digitar e importar passam pelo mesmo caminho.

**Teste:** há um arquivo `exemplo-extrato.csv` na pasta do projeto — escolha-o na tela de importação e veja o saldo, o resumo e as categorias atualizarem de uma vez.

**Lição:** todo dado que vem de fora (arquivo, digitado, da internet) é "suspeito" e precisa ser **validado**. Linhas erradas são simplesmente ignoradas, sem quebrar o app.

---

## Microetapa 2 — Open Finance simulado

**Objetivo:** simular a conexão com um banco. O usuário escolhe uma instituição, autoriza o compartilhamento e o app "sincroniza" as movimentações.

**Por que "simulado":** o Open Finance **de verdade** exige registro no Banco Central, certificados digitais e regras de LGPD — inviável num projeto de faculdade. Aqui representamos a **ideia** sem usar dados reais: os bancos e as movimentações são fictícios, guardados no próprio código.

**O que é o Open Finance (a ideia):** é um sistema criado pelo Banco Central para que você possa compartilhar seus dados financeiros entre instituições, **com o seu consentimento**. Com ele, um app (como o nosso) consegue ler as movimentações de vários bancos de uma vez.

HTML (nova seção):

```html
<section>
  <h2>Open Finance (simulado)</h2>
  <p class="dica">Conexão fictícia com um banco. Nenhum dado real é usado — é só uma simulação.</p>
  <label for="banco-openfinance">Instituição</label>
  <select id="banco-openfinance">
    <option>Banco Aurora</option>
    <option>Banco Laranja</option>
    <option>Fintech Pingo</option>
  </select>
  <label class="consentimento">
    <input type="checkbox" id="consentimento-openfinance">
    Autorizo o compartilhamento dos meus dados (simulado)
  </label>
  <button type="button" id="btn-openfinance">Conectar e importar</button>
  <p id="status-openfinance"></p>
</section>
```

**"Banco de dados" da simulação:** um objeto cujos valores são **listas** de movimentações.

```js
var contasOpenFinance = {
  "Banco Aurora": [
    { descricao: "Pix recebido", valor: 250, tipo: "receita" },
    { descricao: "Supermercado", valor: 320.5, tipo: "despesa", categoria: "Alimentação" },
    { descricao: "Posto de gasolina", valor: 180, tipo: "despesa", categoria: "Transporte" }
  ],
  "Banco Laranja": [ /* ... */ ],
  "Fintech Pingo": [ /* ... */ ]
};
```

A ação do botão:

```js
document.getElementById("btn-openfinance").addEventListener("click", function () {
  var banco = document.getElementById("banco-openfinance").value;
  var consentimento = document.getElementById("consentimento-openfinance").checked;
  var status = document.getElementById("status-openfinance");
  var botao = document.getElementById("btn-openfinance");

  if (!consentimento) {
    alert("Marque a autorização para compartilhar os dados (simulado).");
    return;
  }

  botao.disabled = true;
  status.textContent = "Conectando ao " + banco + "...";

  setTimeout(function () {
    var movimentacoes = contasOpenFinance[banco];

    for (var i = 0; i < movimentacoes.length; i++) {
      var movimentacao = movimentacoes[i];
      registrarTransacao(movimentacao.descricao, movimentacao.valor, movimentacao.tipo, movimentacao.categoria);
    }

    atualizarTela();
    status.textContent = movimentacoes.length + " transação(ões) sincronizada(s) do " + banco + ".";
    botao.disabled = false;
  }, 1500);
});
```

**Conceitos novos:**
- **Simulação (mock):** imitar o comportamento de algo real (um banco) sem depender dele. Muito usado para testar e prototipar com segurança.
- **Consentimento:** antes de "conectar", o usuário precisa **autorizar**. No Open Finance real isso é obrigatório e está ligado à **LGPD** (lei de proteção de dados).
- **`.checked`:** lê o estado de um `<input type="checkbox">` — `true` se estiver marcado, `false` se não.
- **`.disabled`:** desliga o botão enquanto a conexão acontece, para o usuário não clicar duas vezes. É reativado (`false`) no final.
- **`setTimeout(função, 1500)`:** agenda uma função para rodar **depois de 1500 ms** (1,5 s). É **assíncrono**: o resto do código continua e essa parte roda mais tarde. Usamos para simular o tempo de "conectar ao banco".
- **Objeto com listas dentro:** `contasOpenFinance[banco]` devolve a lista de movimentações daquele banco. É uma estrutura de dados mais rica (dicionário → lista → objetos).
- **`button type="button"`:** diz ao navegador que o botão **não** é de enviar formulário (diferente do `type="submit"`).

**A grande sacada:** a sincronização **reaproveita** `registrarTransacao` e `atualizarTela` (criadas na Microetapa 1). Como já tínhamos centralizado a lógica, adicionar um banco novo não exigiu mexer no saldo, no extrato nem no resumo. **É o valor da refatoração aparecendo.**

**Teste:** marque a autorização, escolha um banco e clique em "Conectar e importar". As movimentações entram no extrato e nos totais automaticamente.

**Lição:** em sistemas reais, integrar com terceiros (bancos, APIs) envolve **consentimento, tratamento de erros e tempo de espera**. Aqui vimos a versão simplificada dessa ideia.

---

# FASE 6 — ENTRADA DO SITE: LANDING + CADASTRO/LOGIN

Até agora, ao abrir o `index.html`, você caía direto no app. Nesta fase o site ganha uma **porta de entrada**: uma página de apresentação (landing), telas de **cadastro** e **login**, e o app só abre para quem está logado.

## Microetapa 1 — Separar o app em app.html

**O que é / por quê:** a página que já existia (o app) vira `app.html`, e o nome `index.html` passa a ser a **landing** (página de apresentação). Assim separamos "entrada do site" de "aplicativo".

**Como fizemos:** copiamos o conteúdo que estava no `index.html` para um novo arquivo `app.html`. A partir de agora:

| Arquivo | Papel |
|---|---|
| `index.html` | landing (página de apresentação) |
| `cadastro.html` / `login.html` | criar conta / entrar |
| `app.html` | o aplicativo (saldo, extrato, resumo...) |

**Conceito novo — site multi-página:** o projeto deixou de ser uma página só e passou a ser **várias páginas** ligadas por links (`<a href="...">`) e pelo JavaScript (`window.location.href = "app.html"`).

**Importante:** o `localStorage` é **compartilhado entre as páginas** da mesma pasta/origem. É por isso que a sessão (quem está logado) "atravessa" da tela de login para o app.

## Microetapa 2 — A biblioteca auth.js

**O que é:** um arquivo só com as funções de autenticação, reaproveitado por todas as páginas — uma **caixa de ferramentas compartilhada**. Incluímos com `<script src="auth.js"></script>` **antes** do script de cada página.

**As funções:**
- `carregarUsuarios()` / `salvarUsuarios(lista)` — leem e gravam a lista de contas (chave `cf_usuarios`).
- `hashSenha(senha)` — transforma a senha em um **código** (hash), para não guardar o texto puro.
- `existeEmail(email)` — evita cadastrar o mesmo e-mail duas vezes.
- `sessaoEmail()` / `definirSessao(email)` / `sair()` — guardam/limpam quem está logado (chave `cf_sessao`).
- `usuarioAtual()` — devolve os dados do usuário logado.
- `exigirLogin()` — se não há sessão, manda o navegador para o login.

**Conceitos novos:**
- **Biblioteca / código compartilhado:** uma função escrita uma vez serve para várias páginas. Isso é **DRY** de novo (não repetir).
- **Hash de senha:** um resumo embaralhado da senha. **Atenção:** o nosso é um hash **simples e didático** — em um app real a senha é protegida **no servidor**, com algoritmos próprios (bcrypt etc.), HTTPS e LGPD.

## Microetapa 3 — Cadastro (cadastro.html + cadastro.js)

**O que faz:** formulário com **nome, e-mail e senha**. Ao enviar:
1. `preventDefault()` para não recarregar;
2. valida se há campos vazios;
3. `existeEmail` bloqueia e-mail repetido;
4. monta o objeto do usuário com `senha: hashSenha(senha)`;
5. `salvarUsuarios` grava a lista;
6. mostra um `alert` de sucesso e vai para o `login.html`.

**Conceitos:** **reutilizar funções de outro arquivo** (auth.js), `alert()`, `window.location.href`.

## Microetapa 4 — Login (login.html + login.js)

**O que faz:** lê e-mail e senha e procura o usuário; compara `hashSenha(senha)` com a senha guardada. Se bater, chama `definirSessao(email)` e vai para o `app.html`. Se não, avisa "e-mail ou senha inválidos".

**Lição de segurança:** não revelamos **qual** dos dois errou — isso não dá pistas para quem tenta adivinhar senhas.

## Microetapa 5 — Proteger o app + dados por usuário

**Exigir login:** a **primeira linha** do `app.js` é:

```js
exigirLogin();
```

Quem não tem sessão nunca chega a ver o app — é redirecionado para o login.

**Dados separados por conta:** as chaves do `localStorage` passam a ter o e-mail do usuário:

```js
var usuario = usuarioAtual();
var prefixo = "cf_" + usuario.email + "_";
var saldo = Number(localStorage.getItem(prefixo + "saldo")) || 0;
```

Assim a Maria não vê os dados do João: cada conta tem suas próprias chaves (`cf_maria@..._saldo`, `cf_joao@..._saldo`...).

**Saudação + Sair:** o cabeçalho mostra "Olá, <nome>!" e um botão **Sair** que chama `sair()` — apaga a sessão e volta para a landing.

## Microetapa 6 — A landing (index.html + entrar.css)

**O que faz:** página de apresentação com cabeçalho (Entrar / Criar conta), um **destaque (hero)** com a chamada principal, uma **faixa de categorias** que rola, **cartões de recursos** e um convite final para criar conta.

**Estilo:** inspirado no site **valuationia.com.br** (visual editorial: título grande, cantos retos, grade sutil no fundo, cartões que "sobem" no hover e pequenos rótulos em fonte mono), **mas com as cores do projeto** (fundo `#111827`, cartões `#1f2937`, destaque laranja `#f97316`, texto `#f9fafb`).

**Conceitos novos de CSS:**
- **Variáveis em `:root`** — guardamos as cores/tamanhos em um só lugar (`--accent: #f97316`) e reusamos.
- **Grade de fundo** com `background-image` + `linear-gradient` de 1px.
- **`mask-image`** — recorte suave (o fade do fundo e das bordas da faixa).
- **`@keyframes` + `animation`** — a entrada dos textos e a faixa que rola para sempre.
- **`-webkit-text-stroke`** — o texto "vazado" (só contorno) no destaque.
- **Fontes do Google** (Plus Jakarta Sans e JetBrains Mono) e `:hover` com `translateY` + `transition`.

**Teste:** abra `index.html` → Criar conta → cadastre → faça login → o app abre com "Olá, ...". Recarregue (F5): continua logado. Clique em **Sair**: volta para a landing e o app deixa de abrir.

**Lição:** adicionar login mudou a **arquitetura** do site (de 1 para várias páginas) e ensinou dois temas de ouro: **reutilizar código** (auth.js) e **organizar dados** (prefixo por usuário). E reforçou que autenticação **de verdade** precisa de servidor — aqui é uma simulação didática.

## Microetapa 7 — Aplicar o visual da landing ao app

**O que é / por quê:** o app ainda usava Arial, cantos arredondados (8px) e cores "soltas" repetidas. Deixamos o **app com a mesma cara da landing**, para o site inteiro parecer um só.

**O que mudou em `style.css`:**
- **Fontes** iguais às da landing (Plus Jakarta Sans no texto, JetBrains Mono nos detalhes) via Google Fonts (`<link>` no `app.html`).
- **Variáveis em `:root`** (`--accent`, `--surface`, `--border`...) — trocar uma cor muda tudo de uma vez.
- **Cantos retos** (`border-radius: 2px`) no lugar dos 8px/4px/6px.
- **Grade de fundo + brilho laranja** (os mesmos pseudo-elementos `body::before`/`::after` da landing).
- **Rótulos e títulos** das seções em fonte mono, maiúsculos e espaçados (`h2`, `label`).
- **Botões** laranja com texto escuro, foco dos campos com brilho laranja, listas como cartõezinhos com borda que clareia no hover.

**Bug corrigido de passagem:** o saldo aparecia **"R$ R$ 2500,00"**. A função `formatarDinheiro` já coloca o "R$", mas o `app.html` também tinha um "R$" fixo antes do `<span>`. Removemos o "R$" do HTML.

**Conceitos:** reaproveitar um estilo em várias páginas; usar variáveis CSS para manter a paleta num só lugar; pseudo-elementos para decoração de fundo.

---

# FASE 7 — METAS DE GASTO POR CATEGORIA

Até aqui o app já mostra quanto você gastou em cada categoria. Nesta fase ele passa a comparar esse gasto com um **limite** definido por você — a meta.

## Microetapa 1 - Guardar as metas por usuário

**O que é / por quê:** cada categoria pode ter um valor-limite. Guardamos tudo em um objeto `{ "Alimentação": 600, "Lazer": 200 }` no localStorage, com o mesmo prefixo por usuário.

**Como ficou no `app.js`:**

```js
var metas = JSON.parse(localStorage.getItem(prefixo + "metas")) || {};

function salvarMetas() {
  localStorage.setItem(prefixo + "metas", JSON.stringify(metas));
}
```

**Conceitos:** dicionário (objeto cujas chaves são as categorias), `JSON.stringify`/`JSON.parse` e chave por usuário (`cf_<email>_metas`). Assim a meta de uma conta não aparece na outra.

**Teste:** defina uma meta, recarregue com F5 e confirme que ela continua lá.

## Microetapa 2 - Formulário para definir a meta

**O que faz:** um novo cartão "Metas de gasto" com:
- um `select` de categoria (as mesmas do formulário de despesa);
- um campo numérico para o limite;
- o botão **Definir meta**.

**A lógica:**

```js
document.getElementById("form-meta").addEventListener("submit", function (evento) {
  evento.preventDefault();

  var categoria = document.getElementById("categoria-meta").value;
  var valor = Number(document.getElementById("valor-meta").value);

  if (valor <= 0) {
    alert("Digite uma meta maior que zero.");
    return;
  }

  metas[categoria] = valor;
  salvarMetas();
  atualizarTela();
});
```

**Detalhe importante:** se você escolher uma categoria que já tem meta, o valor é **substituído** (não duplicado). O objeto guarda no máximo uma meta por categoria.

**Conceitos:** reutilização da validação (`if valor <= 0`), atribuição em objeto com chave dinâmica (`metas[categoria]`) e limpeza do campo depois de salvar.

## Microetapa 3 - Barra de progresso, aviso e remoção

**O que mostra:** para cada meta, o app calcula:

```js
var gasto = totais[categoria] || 0;
var percentual = limite > 0 ? (gasto / limite) * 100 : 0;
```

E monta um cartão com:
- nome da categoria e "R$ gasto de R$ limite";
- uma **trilha** com uma barra preenchida (`width` em %);
- status "Restam R$ ..." ou "Excedeu R$ ...";
- botão **Remover**.

**Cores por faixa:**

| Percentual | Classe | Cor |
|---|---|---|
| abaixo de 80% | (padrão) | verde |
| 80% a 99% | `.meta-alerta` | laranja |
| 100% ou mais | `.meta-estourada` | vermelho |

A largura é limitada com `Math.min(percentual, 100)` para a barra não "vazar" do cartão.

**Remover:** cada botão guarda a categoria em `dataset.categoria`. No clique, usamos `this` para saber qual botão foi clicado:

```js
remover.addEventListener("click", function () {
  delete metas[this.dataset.categoria];
  salvarMetas();
  atualizarTela();
});
```

**Conceitos novos:** percentual, `Math.min`, `style.width`, classes de estado, `dataset`, `this` no evento e `delete`.

**Teste:** defina uma meta de R$ 250 para Alimentação e adicione uma despesa de R$ 200. A barra fica em 80% (laranja). Adicione mais R$ 200: a barra chega a 100% e o status muda para "Excedeu". Remova a meta e o cartão volta ao estado vazio.

**Correções de passagem:**
- Despesas sem categoria (CSV antigo/importado) caíam em uma chave `undefined` na lista de gastos. Agora usam `transacao.categoria || "Outros"`.
- Vários textos do `app.js` estavam com "mojibake" (`SalÃ¡rio`, `â€”`): o arquivo tinha UTF-8 interpretado como Windows-1252. As strings foram reescritas corretamente.

**Observação:** na Fase 7 o progresso usava o **total acumulado** da categoria, porque as transações ainda não tinham data. Na Fase 8 isso muda: as metas passam a acompanhar o **mês selecionado** no filtro (e "Todos os períodos" mostra o acumulado).

**Ajuste na landing (na época):** o card de recursos e o plano Grátis passaram a mencionar metas; depois da Fase 8, o PRO passou a falar em "metas diferentes para cada mês (em breve)". Esse texto foi revisado no fechamento do projeto: hoje a landing deixa claro que esses itens são roadmap conceitual, fora do escopo.

**Lição:** uma meta transforma um número solto em **decisão**: "posso gastar mais?" fica mais fácil de responder quando vemos quanto falta. E calcular percentual é só dividir o gasto pelo limite e multiplicar por 100.

---

# FASE 8 — DATAS NAS TRANSAÇÕES E FILTRO POR MÊS

Até aqui o app somava tudo o que já tinha sido lançado. Nesta fase cada transação ganha uma **data**, e o app passa a mostrar um **período por vez** — o mês atual por padrão, com a opção de ver todos os meses.

## Microetapa 1 — Data local em formato ISO

**O que é / por quê:** usamos o formato **ISO** `AAAA-MM-DD` (ex.: `2026-10-25`). É o mesmo formato do `<input type="date">`, é fácil de guardar como texto e ordena sozinho: comparar `"2026-10-25"` com `"2026-09-10"` funciona como comparar números.

**Os helpers no `app.js`:**

```js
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
```

**Por que não usar `toISOString()`?** Porque ele converte para UTC. Em um fuso como o do Brasil (UTC−3), uma data local à noite pode virar o dia seguinte em UTC e aparecer errada. Usamos os getters locais (`getFullYear`, `getMonth`, `getDate`) e montamos o texto manualmente.

**Conceitos:** `getFullYear`, `getMonth` (janeiro é 0, por isso `+ 1`), `getDate`, `padStart` para completar com zero, `split`, `slice(0, 7)` e expressão regular.

**Teste:** `dataValida("2026-02-31")` deve retornar `false`; `formatarData("2026-10-25")` deve retornar `25/10/2026`; `formatarMes("2026-10")` deve retornar `Outubro de 2026`.

## Microetapa 2 — Migrar transações antigas

**O problema:** quem já usava o app tinha transações salvas **sem data**. Se o filtro passasse a exigir data, essas transações sumiriam.

**A decisão:** atribuir **hoje** às transações antigas, uma única vez, e salvar a lista corrigida. É uma **migração de dados**: adaptar registros antigos ao formato novo sem perder o histórico.

```js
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

var filtroMes = mesAtual();
migrarDatasAntigas();
```

**Detalhe:** a migração só mexe em quem está sem data ou com data inválida. Quem já tem data continua igual. O `if (mudou)` evita gravar no localStorage sem necessidade.

**Teste:** abra o app com uma transação antiga, recarregue com F5 e confirme que ela aparece com a data de hoje e que essa data ficou salva.

## Microetapa 3 — Data nos formulários

**O HTML:** cada formulário ganhou um campo de data:

```html
<div class="campo">
  <label for="data-receita">Data</label>
  <input type="date" id="data-receita">
</div>
```

O campo de despesa usa `id="data-despesa"`. No carregamento, o JS preenche os dois com a data de hoje:

```js
document.getElementById("data-receita").value = hojeISO();
document.getElementById("data-despesa").value = hojeISO();
```

**A lógica:** antes de registrar, validamos a data e passamos ela para `registrarTransacao`:

```js
var data = document.getElementById("data-receita").value;

if (!dataValida(data)) {
  alert("Escolha uma data válida.");
  return;
}

var transacao = registrarTransacao(descricao, valor, "receita", "", data);
```

E a transação passa a guardar o campo:

```js
var transacao = { descricao: descricao, valor: valor, tipo: tipo, data: data };
```

Se `data` não vier (CSV antigo, Open Finance, chamada interna), a função usa `hojeISO()` como fallback.

**Teste:** adicione uma receita com data de ontem. Ela deve aparecer no extrato com a data no formato `DD/MM/AAAA` e continuar lá após o F5.

## Microetapa 4 — Filtro de período

**O HTML:** uma barra acima da grade principal:

```html
<section class="card barra-filtro surgir">
  <div class="campo">
    <label for="filtro-mes">Período</label>
    <select id="filtro-mes"></select>
  </div>
  <p class="dica" id="filtro-status"></p>
</section>
```

**As opções:** o `<select>` começa vazio no HTML e é preenchido pelo JS. O mês atual sempre aparece, mesmo sem transações. Os meses existentes vêm das datas das transações, sem repetir:

```js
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
```

**Separar a lista do período:** `filter` cria uma lista nova só com as transações do mês escolhido:

```js
function transacoesDoPeriodo() {
  if (filtroMes === "todos") {
    return transacoes.slice();
  }

  return transacoes.filter(function (transacao) {
    return transacao.data && transacao.data.slice(0, 7) === filtroMes;
  });
}
```

**Trocar o filtro:** o evento `change` do `<select>` atualiza a variável e redesenha a tela:

```js
document.getElementById("filtro-mes").addEventListener("change", function () {
  filtroMes = this.value;
  atualizarTela();
});
```

**Conceitos novos:** `Object.keys` (chaves de um objeto), `sort` + `reverse` (ordem decrescente), `filter` (lista filtrada) e comparação de textos ISO.

**Teste:** crie transações em dois meses diferentes. O filtro deve abrir no mês atual; ao trocar para o outro mês, o extrato e os totais mudam; em "Todos os períodos", tudo volta a aparecer.

## Microetapa 5 — Resumo, extrato, categorias e metas do período

Agora todas as listas recebem a mesma lista filtrada. A função `atualizarTela` fica assim:

```js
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
```

**O que mudou em cada parte:**
- **Resumo:** mostra receitas, despesas e o novo **Saldo do período** (`receitas − despesas`), com verde ou vermelho.
- **Extrato:** mostra a data em cada item e ordena do mais recente para o mais antigo. Se o período não tiver transações, aparece "Nenhuma transação neste período."
- **Gastos por categoria:** calcula os totais só com as despesas do período. Sem despesas, aparece "Nenhuma despesa neste período."
- **Metas:** o progresso usa o gasto do período. O título muda para **"Metas do mês"** ou **"Metas (acumulado)"** quando o filtro é "Todos os períodos".
- **Saldo atual:** continua sendo o total geral, de todas as transações. Ele não muda ao trocar o filtro; o que muda é o "Saldo do período".

**Ordenação do extrato:**

```js
var ordenadas = transacoesPeriodo.slice().reverse();
ordenadas.sort(function (a, b) {
  return (b.data || "").localeCompare(a.data || "");
});
```

O `reverse()` antes do `sort()` faz com que, em datas iguais, a transação adicionada por último apareça primeiro. O `sort` é estável, então a ordem se mantém.

**Remover meta:** como o cálculo agora depende do período, o botão Remover chama `atualizarTela()` em vez de só `exibirMetas()`:

```js
remover.addEventListener("click", function () {
  delete metas[this.dataset.categoria];
  salvarMetas();
  atualizarTela();
});
```

**Teste:** defina uma meta de Lazer de R$ 40, adicione R$ 50 de lazer no mês atual e R$ 100 no mês passado. No mês atual a meta deve estourar; no mês passado ela não deve considerar os R$ 50 do mês atual. Em "Todos", o gasto acumulado aparece.

## Microetapa 6 — CSV e Open Finance com data

**CSV:** o formato ganhou uma 5ª coluna opcional com a data ISO:

```csv
descricao,valor,tipo,categoria,data
Salário,3000,receita,,2026-10-01
Mercado,450.75,despesa,Alimentação,2026-10-05
```

A leitura ficou assim:

```js
var data = (partes[4] || "").trim();

if (!dataValida(data)) {
  data = hojeISO();
}

var transacao = registrarTransacao(descricao, valor, tipo, categoria, data);
```

Se a coluna não existir ou tiver uma data inválida, a transação entra com a data de hoje — assim arquivos antigos continuam funcionando. O `exemplo-extrato.csv` foi atualizado com datas.

**Open Finance:** as movimentações simuladas também recebem a data de hoje:

```js
var dataHoje = hojeISO();

for (var i = 0; i < movimentacoes.length; i++) {
  var movimentacao = movimentacoes[i];
  registrarTransacao(movimentacao.descricao, movimentacao.valor, movimentacao.tipo, movimentacao.categoria, dataHoje);
}
```

**Detalhe de usabilidade:** se o filtro não estiver em "Todos os períodos", depois de uma importação o app muda para o mês da última transação importada; no Open Finance, muda para o mês atual. Assim você vê o que acabou de entrar.

**Teste:** importe o `exemplo-extrato.csv`, confira as datas no extrato e teste um arquivo sem a coluna de data (deve usar hoje).

## Estilos e detalhes

- **Barra de filtro:** `.barra-filtro` usa `display: flex`, alinha os campos e vira coluna no celular.
- **Calendário no tema escuro:** `color-scheme: dark` nos inputs faz o ícone nativo do seletor de data aparecer corretamente.
- **Estados vazios:** `.lista-vazia` mostra uma mensagem com borda tracejada quando não há transações ou despesas no período.
- **Data no extrato:** o texto "Despesa • 25/10/2026 • Alimentação" mantém o padrão em fonte mono.

**Lição:** a data é o **eixo** do controle financeiro. Sem ela, os números são um acumulado; com ela, dá para responder "como foi este mês?". Filtrar é separar uma lista maior em listas menores, e a migração garante que o histórico antigo não seja perdido quando o formato muda.

---

# FASE 9 — EDITAR E EXCLUIR TRANSAÇÕES

Até aqui o extrato era só leitura: para corrigir um valor errado ou apagar um lançamento, não havia caminho dentro do app. Nesta fase cada transação ganha **ações** de Editar e Excluir, e o saldo é recalculado corretamente.

## Microetapa 1 — Ids estáveis e migração

**O problema:** o extrato é filtrado por mês e ordenado por data. Se usássemos a **posição** da transação na lista para identificá-la, essa posição mudaria ao trocar o filtro, ordenar ou excluir. O botão Editar poderia abrir a transação errada.

**A solução:** cada transação recebe um **id estável**, um texto único que não muda:

```js
function criarId() {
  return "t_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
```

- `Date.now()` dá o horário em milissegundos; `toString(36)` compacta o número usando letras e dígitos.
- `Math.random()` + `slice(2, 8)` acrescenta seis caracteres aleatórios para evitar colisão quando duas transações são criadas no mesmo milissegundo.
- O prefixo `"t_"` deixa claro que é o id de uma transação.

Ao registrar, o id entra no objeto:

```js
var transacao = {
  id: criarId(),
  descricao: descricao,
  valor: valor,
  tipo: tipo,
  data: data
};
```

**Buscar por id:** em vez de procurar pela posição, percorremos a lista e devolvemos o índice de quem tem o id procurado:

```js
function encontrarIndiceTransacao(id) {
  for (var i = 0; i < transacoes.length; i++) {
    if (transacoes[i].id === id) {
      return i;
    }
  }

  return -1;
}
```

O `-1` é o código combinado para "não encontrei".

**Migração:** transações salvas antes desta fase não têm id. Assim como fizemos com as datas, corrigimos uma única vez:

```js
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

var filtroMes = mesAtual();
var transacaoEditandoId = null;
var transacaoEditandoTipo = null;
migrarDatasAntigas();
migrarIdsAntigos();
```

**Teste:** recarregue o app com dados antigos e confira no localStorage que todas as transações ganharam um `id` diferente. Recarregue de novo: os ids devem continuar os mesmos.

## Microetapa 2 — Botões de ação no extrato

Cada item do extrato agora cria dois botões:

```js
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
```

**Por que `this.dataset.id`?** Dentro do listener, `this` é o botão que foi clicado. O `dataset` lê o atributo `data-id` que guardamos nele. Se usássemos a variável `transacao` do laço, todos os botões apontariam para a última transação — um erro clássico de closures.

**Agrupando o lado direito:** o valor e os botões ficam juntos em uma coluna:

```js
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
```

**Teste:** cada linha do extrato deve mostrar Editar e Excluir. Troque o filtro de mês: os botões continuam abrindo a transação certa.

## Microetapa 3 — Editar nos formulários

**O estado da edição:** duas variáveis dizem se estamos criando ou atualizando:

```js
var transacaoEditandoId = null;
var transacaoEditandoTipo = null;
```

- `transacaoEditandoId` guarda o id da transação em edição.
- `transacaoEditandoTipo` guarda `"receita"` ou `"despesa"`, para usar o formulário certo.

**Começar a edição:** encontramos a transação, preenchemos o formulário correspondente e mudamos os textos:

```js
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
    document.getElementById("descricao-despesa").value = transacao.descricao;
    document.getElementById("valor-despesa").value = transacao.valor;
    document.getElementById("categoria-despesa").value = transacao.categoria || "Outros";
    document.getElementById("data-despesa").value = transacao.data;
    document.getElementById("titulo-form-despesa").textContent = "Editar despesa";
    document.getElementById("btn-despesa").textContent = "Salvar alterações";
    document.getElementById("cancelar-despesa").hidden = false;
    document.getElementById("card-despesa").classList.add("editando");
    document.getElementById("descricao-despesa").focus();
  } else {
    document.getElementById("descricao").value = transacao.descricao;
    document.getElementById("valor").value = transacao.valor;
    document.getElementById("data-receita").value = transacao.data;
    document.getElementById("titulo-form-receita").textContent = "Editar receita";
    document.getElementById("btn-receita").textContent = "Salvar alterações";
    document.getElementById("cancelar-receita").hidden = false;
    document.getElementById("card-receita").classList.add("editando");
    document.getElementById("descricao").focus();
  }
}
```

O código real também valida a categoria e a data antes de preencher. Se a categoria não existir no `<select>`, usa "Outros"; se a data estiver inválida, usa hoje.

**Cancelar:** limpamos o formulário que estava em edição, restauramos os textos e escondemos o botão de cancelar:

```js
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
```

`limparEdicaoReceita` e `limparEdicaoDespesa` chamam `form.reset()`, repõem a data para hoje, voltam o título para "Adicionar..." e removem a classe `editando`. Só o formulário da edição atual é limpo; o outro mantém o que o usuário digitou.

**Atualizar de verdade:** antes de mudar, desfazemos o efeito antigo no saldo; depois aplicamos o novo:

```js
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
```

O `id` não muda. Se o valor era 200 e virou 300 em uma despesa, o saldo recebe 200 de volta e perde 300: a diferença de 100 é aplicada uma única vez.

**No submit,** escolhemos entre atualizar e criar:

```js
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
```

A verificação do **tipo** evita um bug: se você estiver editando uma receita e enviar o formulário de despesa, o app cria uma despesa nova em vez de transformar a receita. Nesse caso, `cancelarEdicao()` encerra a edição antiga.

**Teste:** edite uma despesa de 200 para 300. O total de despesas e o saldo do período devem subir 100, e o saldo atual deve cair 100. Mude a data para outro mês: o filtro deve acompanhar o novo mês. Clique em Cancelar depois de digitar: nada deve ser salvo.

## Microetapa 4 — Excluir com confirmação

Excluir é irreversível, então pedimos confirmação:

```js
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
}
```

- **`confirm`** devolve `true` para OK e `false` para Cancelar. O `!` inverte: se o usuário cancelar, saímos sem fazer nada.
- **`splice(indice, 1)`** remove um item a partir do índice.
- **Saldo:** uma despesa excluída devolve o valor ao saldo; uma receita excluída retira o valor.
- Se a transação excluída era a que estava em edição, o formulário é limpo.

**Teste:** exclua uma despesa e confirme que o saldo aumentou. Cancele a confirmação de outra exclusão e veja que nada mudou. Exclua uma receita e confirme que o saldo diminuiu.

## Estilos e detalhes

- **Ações:** `.btn-acao` usa fonte mono, borda discreta e `text-transform: uppercase`; `.btn-acao-perigo:hover` fica vermelho.
- **Layout:** `.transacao-lado` agrupa valor e botões; no celular ele ocupa a largura toda.
- **Edição:** `.card.editando` destaca o cartão com a cor laranja.
- **Cancelar:** o botão começa com o atributo `hidden` e o CSS `[hidden] { display: none !important; }` garante que ele não apareça.
- **Formulários:** `.form-acoes` alinha o botão principal e o de cancelar.

**Lição:** para editar ou excluir, o programa precisa **encontrar** o item certo. Posições mudam; **ids estáveis** não. Além disso, editar não é só trocar um texto: é desfazer o efeito antigo, aplicar o novo e salvar — por isso o saldo é recalculado em duas etapas.

---

# FASE 10 — DESFAZER EXCLUSÃO

Na Fase 9, excluir era definitivo: um clique errado apagava a transação para sempre. Nesta fase, depois de excluir, aparece um **aviso temporário** com o botão **Desfazer**. Ele guarda a transação e o lugar de onde ela saiu.

## Microetapa 1 — Guardar a última exclusão e mostrar o aviso

Precisamos de três informações:

```js
var exclusaoPendente = null;
var temporizadorExclusao = null;
var tempoAvisoExclusao = 6000;
```

- `exclusaoPendente` guarda `{ transacao, indice }` da última exclusão.
- `temporizadorExclusao` guarda o id do `setTimeout`, para poder cancelar.
- `tempoAvisoExclusao` é o tempo em milissegundos: 6000 = 6 segundos.

**O aviso no HTML** fica fora do `<main>`, para não interferir no layout:

```html
<div id="aviso-exclusao" class="aviso-exclusao" role="status" aria-live="polite" aria-atomic="true" hidden>
  <span id="aviso-exclusao-texto"></span>
  <button type="button" id="btn-desfazer" class="btn-acao">Desfazer</button>
</div>
```

- `role="status"` e `aria-live="polite"` fazem leitores de tela anunciarem o aviso.
- `aria-atomic="true"` lê o texto inteiro, não só o pedaço que mudou.
- `hidden` esconde o aviso até a primeira exclusão.

**Mostrar e esconder:**

```js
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
```

`mostrarAvisoExclusao` começa chamando `ocultarAvisoExclusao()`: se já havia um aviso, ele e o temporizador antigo são descartados antes de guardar a nova exclusão.

**Ligar a exclusão ao aviso:** em `excluirTransacao`, depois de `atualizarTela()`:

```js
atualizarTela();
mostrarAvisoExclusao(transacao, indice);
```

O `indice` foi capturado antes do `splice`. A transação continua sendo um objeto válido na memória, mesmo depois de sair do array.

**Teste:** ao excluir, o aviso deve aparecer no canto inferior direito com o tipo, a descrição e o botão Desfazer.

## Microetapa 2 — Restaurar a transação e o saldo

Desfazer é o caminho inverso da exclusão:

```js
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
```

Passo a passo:

1. Guardamos `pendente` antes de limpar o estado.
2. Se o id já estiver na lista, não fazemos nada (evita duplicar).
3. **Saldo:** uma despesa excluída havia somado o valor; desfazer subtrai. Uma receita excluída havia subtraído; desfazer soma.
4. `Math.max(0, Math.min(indice, transacoes.length))` protege contra índices fora dos limites.
5. `splice(indice, 0, transacao)` **insere** sem remover ninguém.
6. Se o filtro não for "Todos", ele volta para o mês da transação restaurada.
7. `atualizarTela()` redesenha tudo e salva no localStorage.

**O botão:** no fim do `app.js`:

```js
document.getElementById("btn-desfazer").addEventListener("click", function () {
  desfazerExclusao();
});
```

**Teste:** exclua uma despesa de R$ 300, clique em Desfazer e confira que ela volta para a mesma posição, o saldo diminui R$ 300 e o resumo do período volta ao valor anterior.

## Microetapa 3 — Temporizador e exclusões consecutivas

O aviso não pode ficar na tela para sempre. O `setTimeout` agenda o fechamento:

```js
temporizadorExclusao = setTimeout(function () {
  ocultarAvisoExclusao();
}, tempoAvisoExclusao);
```

Quando o tempo acaba, `ocultarAvisoExclusao` limpa o timer, apaga `exclusaoPendente` e esconde o aviso. A exclusão continua valendo — só o **desfazer** deixa de existir.

Se o usuário clicar em Desfazer antes, `ocultarAvisoExclusao` chama `clearTimeout(temporizadorExclusao)` e cancela o fechamento agendado.

**Duas exclusões seguidas:** a segunda chama `ocultarAvisoExclusao()` e substitui o aviso. Só a **última** exclusão pode ser desfeita. Isso evita uma fila complicada de desfazer e deixa o comportamento previsível.

**Cancelar a confirmação:** se o usuário clicar em Excluir e depois em Cancelar no `confirm`, `excluirTransacao` retorna antes de mexer na lista. O aviso anterior continua intacto, com o temporizador ainda correndo.

**Recarregar a página:** o estado fica só na memória. Ao recarregar, o aviso some e a exclusão já feita permanece. Para um "lixo" permanente seria preciso guardar as exclusões no localStorage.

**Teste:** exclua uma transação, espere 6 segundos e veja o aviso sumir. Exclua duas seguidas: apenas a segunda deve voltar ao clicar em Desfazer.

## Microetapa 4 — Filtro, estilos, acessibilidade e testes

- **Filtro:** ao desfazer, o app muda para o mês da transação (exceto em "Todos os períodos"). Isso importa quando a exclusão do último item de um mês faz o filtro voltar para o mês atual.
- **Aviso fixo:** `.aviso-exclusao` usa `position: fixed`, canto inferior direito, borda laranja e `z-index` para ficar acima do conteúdo.
- **Mobile:** em telas menores, o aviso ocupa a largura toda com `left` e `right` de 16px.
- **Animação:** `@keyframes aviso-entrar` faz o aviso subir suavemente; `prefers-reduced-motion` desliga animações.
- **Acessibilidade:** `role="status"` e `aria-live="polite"` avisam sem interromper o usuário.

**Teste do temporizador sem esperar 6 segundos:** nos testes de integração, substituímos `window.setTimeout` por uma função que guarda o callback, fazemos a exclusão e chamamos o callback manualmente. Assim o teste é rápido e determinístico.

**Lição:** desfazer exige guardar um **snapshot** do que foi removido (o objeto e a posição) e inverter a operação no saldo. O temporizador transforma uma ação destrutiva em uma decisão reversível por alguns segundos — um padrão comum em e-mails e editores.

---

# FASE 11 — EXPORTAR RELATÓRIO EM CSV

Até aqui os dados entravam no app (formulários, CSV e Open Finance simulado), mas não saíam. Nesta última fase vamos gerar um **relatório em CSV** das transações do período selecionado e baixá-lo no navegador. O formato será idêntico ao da importação — `descricao,valor,tipo,categoria,data` — para que o arquivo exportado possa ser importado de volta.

## Microetapa 1 — Botão de exportação e status

Acrescentamos um cartão no `app.html`, logo abaixo do card de importação:

```html
<section class="card surgir surgir-3">
  <h2>Exportar relatório (CSV)</h2>
  <p class="dica">Baixe as transações do período selecionado em um arquivo compatível com a importação.</p>
  <button type="button" id="btn-exportar" class="btn-principal">Exportar CSV</button>
  <p id="exportar-status" class="status-texto"></p>
</section>
```

- `type="button"` evita que o botão envie algum formulário.
- `status-texto` é a mesma classe usada no Open Finance: mostramos quantas linhas foram exportadas, ou avisamos que o período está vazio.
- Nenhum CSS novo é necessário: reaproveitamos os componentes já existentes.

No `app.js`, ligamos o botão à função:

```js
document.getElementById("btn-exportar").addEventListener("click", exportarRelatorio);
```

**Teste:** clique em **Exportar CSV** e confirme que o status aparece. Naquele ponto do tutorial, a função ainda seria criada na próxima etapa.

## Microetapa 2 — Montando o CSV (escapar células e BOM)

Um CSV separa colunas por vírgula. Se a descrição contiver uma vírgula, aspas ou quebra de linha, o arquivo quebra. A solução é colocar a célula entre aspas duplas e trocar cada aspas interna por duas aspas:

```js
function escaparCSV(valor) {
  var texto = String(valor === undefined || valor === null ? "" : valor);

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
```

Exemplo: `Aluguel "centro", 1.200` vira `"Aluguel ""centro"", 1.200"` — uma única célula.

Agora montamos as linhas a partir de `transacoesDoPeriodo()`, que já respeita o filtro de mês:

```js
var ordenadas = transacoesPeriodo.slice().sort(function (a, b) {
  return (a.data || "").localeCompare(b.data || "");
});

var linhas = ["descricao,valor,tipo,categoria,data"];

for (var i = 0; i < ordenadas.length; i++) {
  var transacao = ordenadas[i];
  linhas.push(linhaCSV([
    transacao.descricao,
    Number(transacao.valor).toFixed(2),
    transacao.tipo,
    transacao.categoria || "",
    transacao.data
  ]));
}

var conteudo = "\uFEFF" + linhas.join("\r\n") + "\r\n";
```

Três detalhes importantes:

- `slice()` faz uma cópia antes de `sort()`, para não reordenar o array original.
- `Number(valor).toFixed(2)` mantém duas casas decimais com ponto, o mesmo que `importarCSV` entende.
- `"\uFEFF"` é o **BOM UTF-8**: um caractere invisível no começo que faz o Excel abrir `ç`, `ã` e `é` corretamente. `\r\n` é a quebra de linha padrão de arquivos CSV no Windows.

**Teste:** com duas transações no período, `linhas` deve ter três posições: o cabeçalho e as duas transações.

## Microetapa 3 — Baixando o arquivo com Blob

O navegador consegue criar um arquivo apenas com o que já temos na memória. Um `Blob` embrulha o texto, `URL.createObjectURL` cria um endereço temporário e um link com `download` dispara o salvamento:

```js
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
      transacao.tipo,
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
  URL.revokeObjectURL(url);

  status.textContent = ordenadas.length + " transação(ões) exportada(s) em " + link.download + ".";
}
```

Passo a passo do download:

1. `Blob([...], { type: "text/csv;charset=utf-8;" })` cria o arquivo em memória.
2. `URL.createObjectURL(blob)` devolve uma URL temporária (`blob:http://...`).
3. Criamos um `<a>` invisível, apontamos para essa URL e definimos `download` com o nome do arquivo. O nome usa o mês filtrado: `relatorio-2026-10.csv` (ou `relatorio-todos.csv`).
4. `link.click()` simula o clique; o link é removido do DOM em seguida.
5. `URL.revokeObjectURL(url)` libera a memória da URL temporária.

Nada é enviado para a internet: o arquivo é montado e salvo inteiramente no seu computador.

**Ajuste na importação:** o `importarCSV` da Fase 5 usava `linha.split(",")` e quebraria uma descrição como `Aluguel "centro", 1.200` em duas colunas. Para fechar o ciclo, trocamos essa linha por `dividirLinhaCSV(linha)` e retiramos o BOM do início do arquivo com `texto.replace(/^\uFEFF/, "")`:

```js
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
```

O laço percorre cada caractere: uma vírgula **dentro** das aspas faz parte do texto; uma vírgula **fora** separa colunas. Quando encontra `""`, devolve um único `"`.

**Teste:** exporte um período, abra o CSV no bloco de notas e no Excel. Depois use esse mesmo arquivo em **Importar extrato**: as transações devem voltar com descrição, valor, tipo, categoria e data corretos. Teste também uma descrição com vírgula e aspas para conferir o escaping, e um mês sem transações para ver a mensagem de período vazio.

**Lição:** exportar é o caminho inverso de importar. Manter o mesmo formato nos dois lados (e escapar as células) transforma o CSV em uma ponte de ida e volta — sem servidor, sem bibliotecas e sem perda de dados para quem usa planilhas.

---

## GITHUB — subindo o projeto para a nuvem

**O que é:** **Git** = a "máquina do tempo" do projeto (registra versões dos arquivos, dá para voltar no tempo). **GitHub** = serviço grátis que guarda o repositório na nuvem (backup + compartilhamento com o professor).

**O que fizemos:**
1. `git init` → transformou a pasta em repositório (criou a pasta escondida `.git`).
2. `git config user.name` e `git config user.email` → identidade para assinar os commits.
3. `git add .` → "empacotou" os arquivos (staging).
4. `git commit -m "..."` → tirou a "fotografia" (versão salva).
5. `git branch -m main` → branch no padrão do GitHub.
6. `git remote add origin <url>` → conectou com o repositório no GitHub.
7. `git push -u origin main` → **enviou tudo para a nuvem.**

**Guardar uma etapa nova:** `git add .` → `git commit -m "mensagem"` → `git push`.

**Conceitos novos:** **commit** = versão registrada do projeto (com mensagem explicando o que mudou); **branch** = uma "linha" de desenvolvimento (usamos a `main`); **remote** = o endereço da cópia na nuvem; **push** = enviar para o GitHub; **repositório** = pasta do projeto + máquina do tempo embutida.

**Link do projeto:** https://github.com/taylorhdrescher/Controle-Financeiro — no botão "commits" dá para ver a linha do tempo do projeto.

---

## BUG CORRIGIDO — saldo não aparecia após F5

**Sintoma (você relatou):** após atualizar, o saldo sumia da tela; ao fazer uma transação nova, somava com o valor antigo.

**Diagnóstico (o processo de depuração):**
- A gaveta (localStorage) sempre funcionou (getItem e setItem OK).
- O que faltava era **pintar o número na tela ao abrir a página**: na reescrita anterior, a chamada inicial `exibirSaldo();` no final do `app.js` foi perdida.

**Correção:** adicionada a chamada que desenha o saldo ao abrir a página. Depois das refatorações, o `app.js` termina com `atualizarTela();`, que chama `exibirSaldo()` junto com as outras seções:

```js
atualizarTela();
```

**Lição:** código pode estar funcionando (guardando certo) mas não fazer o que esperamos (mostrar). Por isso testamos sempre — é assim que se depura em projetos reais.

---

# GLOSSÁRIO — Conceitos aprendidos

| Conceito | O que é | Onde usamos |
|---|---|---|
| Extensão de arquivo | Final do nome que identifica o tipo | `.html`, `.css`, `.js` |
| Tag em par | Elemento HTML que abre e fecha | `<h1>…</h1>` |
| Aninhamento | Caixas dentro de caixas | `<h1>` dentro de `<header>` |
| Variável | Caixa na memória que guarda valor | `var saldo` |
| Função | Bloco que executa quando chamado | `function exibirSaldo()` |
| Id | Endereço único de um elemento | `id="saldo"` |
| Evento | Sinal do navegador (clique etc.) | `addEventListener("submit")` |
| preventDefault | Impede o comportamento padrão | parar o recarregar do form |
| .value | Lê o que foi digitado no campo | `getElementById("valor").value` |
| Number() | Converte texto em número | `Number("250")` → `250` |
| toFixed(2) | Força 2 casas decimais | R$ 0,00 |
| Media query | Regra CSS condicionada ao tamanho da tela | responsividade |
| localStorage | Gaveta de memória do navegador | salvar entre F5 |
| Persistência | Guardar dados além do programa rodando | saldo não some |
| Array | Lista que guarda vários valores | `var transacoes = [...]` |
| Objeto | Agrupa informações sobre a mesma coisa | `{ descricao, valor }` |
| push() | Adiciona item ao final da lista | `transacoes.push(...)` |
| length | Tamanho de uma lista | `transacoes.length` |
| Laço for | Repete um bloco várias vezes | percorrer a lista |
| createElement | Cria um elemento no JS | criar `<li>` |
| appendChild | Anexa o elemento criado na página | colocar `<li>` na lista |
| JSON | Formato texto que representa dados | salvar a lista na gaveta |
| Validação | Checar o dado antes de usar | `if (valor <= 0)` |
| if | O "se" da programação | condição |
| alert() | Janelinha de aviso do navegador | "Digite um valor maior..." |
| return | Sai da função na hora | interromper envio inválido |
| Git / commit | Máquina do tempo / versão registrada | backup do projeto |
| GitHub / push | Nuvem / enviar para a nuvem | repositório online |
| select / option | Menu de escolha (dropdown) | categoria da despesa |
| Campo `tipo` | Natureza da transação (receita/despesa) | colorir e resumir |
| `===` | Compara valor e tipo ("é exatamente igual") | `tipo === "despesa"` |
| Operador ternário | Versão curta do if/else | `despesa ? "- " : "+ "` |
| className | Define a classe CSS de um elemento via JS | `.receita` / `.despesa` |
| Acumulador | Variável que soma a cada volta do laço | total de receitas |
| for...in | Percorre as chaves de um objeto | cada categoria |
| Objeto como dicionário | Usa o valor da variável como chave | `totais[categoria]` |
| Função auxiliar (DRY) | Reaproveita lógica, evita repetição | `formatarDinheiro` / `ehDespesa` |
| if / else | "se ... senão ..." | item com ou sem categoria |
| input file | Escolher arquivo do computador | importar CSV |
| FileReader | Lê arquivos no navegador (assíncrono) | `readAsText` + `onload` |
| split() | Quebra um texto em partes | quebrar CSV em linhas/células |
| trim() | Remove espaços das pontas | limpar células da planilha |
| isNaN() | Diz se o valor "não é número" | descartar linha inválida |
| continue | Pula para a próxima volta do laço | ignorar linha errada |
| Expressão regular | Padrão de busca em texto | `/\r?\n/` (quebras de linha) |
| Refatoração | Reorganizar sem mudar o resultado | `registrarTransacao` / `atualizarTela` |
| Simulação (mock) | Imitar algo real sem depender dele | bancos fictícios |
| Consentimento | Autorizar o uso dos dados (LGPD) | checkbox do Open Finance |
| `.checked` | Estado de um checkbox (true/false) | autorização marcada |
| `.disabled` | Desliga/liga um botão | botão enquanto conecta |
| setTimeout | Roda uma função depois de um tempo | simular "conectando..." |
| type="button" | Botão que não envia formulário | conectar ao banco |
| Site multi-página | Várias páginas .html ligadas por links | index → login → app |
| window.location.href | Manda o navegador para outra página | ir para app.html |
| Biblioteca (script compartilhado) | Arquivo só de funções usado em várias páginas | auth.js |
| Hash de senha | Código gerado a partir da senha | `hashSenha()` |
| Sessão | Marca de quem está logado | chave `cf_sessao` |
| exigirLogin | Protege a página: expulsa quem não tem sessão | 1ª linha do app.js |
| Prefixo por usuário | Chave do localStorage com o e-mail | `cf_<email>_saldo` |
| Variáveis CSS (:root) | Valores reutilizáveis no CSS | `--accent: #f97316` |
| @keyframes / animation | Animações em CSS | entrada e faixa rolante |
| mask-image | Recorte suave com degradê | fade do fundo/faixa |
| -webkit-text-stroke | Texto só com contorno (vazado) | destaque do hero |
| Meta por categoria | Limite de gasto guardado em um dicionário | `{ "Lazer": 200 }` |
| Chave dinâmica | Usa o valor de uma variável como chave | `metas[categoria] = valor` |
| Percentual | Proporção calculada sobre 100 | `gasto / limite * 100` |
| Math.min | Escolhe o menor entre dois números | limitar a barra a 100% |
| style.width | Define a largura de um elemento pelo JS | preenchimento da barra |
| Classe de estado | Classe que muda o visual conforme a situação | `.meta-alerta` / `.meta-estourada` |
| dataset | Dados guardados no próprio elemento HTML | `dataset.categoria` |
| this | Quem disparou o evento | botão Remover clicado |
| delete | Apaga uma chave de um objeto | `delete metas[categoria]` |
| Mojibake | Texto com acentos corrompidos por encoding errado | `SalÃ¡rio`, `â€”` |
| Data ISO | Texto de data no formato `AAAA-MM-DD` | `2026-10-25` |
| input type="date" | Campo de data nativo do navegador | data da transação |
| getMonth / getDate | Pegam mês (0–11) e dia locais | montar `hojeISO()` |
| padStart | Completa o texto com um caractere à esquerda | `"5".padStart(2, "0")` → `"05"` |
| toISOString | Converte para UTC (pode mudar o dia) | evitado nas datas locais |
| slice(0, 7) | Recorta os 7 primeiros caracteres | `"2026-10-25"` → `"2026-10"` |
| Migração de dados | Adaptar registros antigos a um formato novo | datas ausentes → hoje |
| filter() | Cria uma lista só com os itens aprovados | transações do mês |
| Object.keys | Lista as chaves de um objeto | meses existentes |
| sort / reverse | Ordena e inverte uma lista | meses mais recentes primeiro |
| localeCompare | Compara textos respeitando o idioma | ordenar datas ISO |
| color-scheme | Ajusta controles nativos ao tema | calendário escuro |
| Estado vazio | Mensagem quando a lista não tem itens | "Nenhuma despesa neste período" |
| Id estável | Texto único que identifica um registro | `t_lq3k2abc123` |
| Date.now / toString(36) | Gera um id curto com base no horário | `criarId()` |
| Busca por id | Percorre a lista até achar o registro certo | `encontrarIndiceTransacao` |
| Retorno -1 | Código para "não encontrei" | id inexistente |
| dataset.id | Guarda o id no próprio botão HTML | `data-id="..."` |
| Estado de edição | Variáveis que dizem se estamos criando ou atualizando | `transacaoEditandoId` |
| Reaproveitar formulário | Mesmo formulário serve para adicionar e editar | título e botão mudam |
| Desfazer saldo | Reverter o efeito antigo antes de aplicar o novo | editar valor de despesa |
| Recalcular saldo | Atualizar o total após editar ou excluir | soma/subtração |
| confirm() | Janela nativa de confirmação | excluir transação |
| splice() | Remove itens de um array | `splice(indice, 1)` |
| classList | Adiciona/remove classes CSS pelo JS | destaque do cartão em edição |
| hidden | Atributo que esconde um elemento | botão Cancelar edição |
| Aviso (toast) | Mensagem temporária sobre uma ação | "Despesa excluída" |
| Snapshot | Cópia guardada de um objeto para restaurar depois | `{ transacao, indice }` |
| splice(indice, 0, item) | Insere sem remover ninguém | desfazer exclusão |
| setTimeout | Agenda uma função para depois | fechar aviso em 6s |
| clearTimeout | Cancela um agendamento | desfazer antes do tempo |
| aria-live | Região anunciada por leitores de tela | `role="status"` |
| position: fixed | Fixa o elemento na janela | aviso no canto da tela |
| Escaping de CSV | Proteger células com vírgula, aspas ou quebra de linha | `""` dentro de aspas |
| BOM UTF-8 | Caractere invisível que ajuda o Excel a ler acentos | `"\uFEFF"` |
| Blob | Arquivo em memória criado pelo navegador | `new Blob([texto])` |
| URL.createObjectURL | Cria uma URL temporária para o Blob | link de download |
| URL.revokeObjectURL | Libera a URL temporária da memória | após o download |
| Atributo download | Faz o link salvar em vez de navegar | `relatorio-2026-10.csv` |
| click() programático | Simula um clique no link temporário | disparar o download |
| Parser de CSV | Leitura que respeita aspas e vírgulas internas | `dividirLinhaCSV` |

---

# ENCERRAMENTO — RESUMO E IDEIAS FUTURAS
- Fase 3 — Categorias e organização ✅ concluída.
  - [x] Microetapa 1: seletor de categorias no formulário.
  - [x] Microetapa 2: salvar a categoria em cada transação.
  - [x] Microetapa 3: mostrar a categoria no extrato.
- Fase 4 — Resumo e total por categoria ✅ concluída.
  - [x] Microetapa 1: tipo da transação e cores no extrato.
  - [x] Microetapa 2: seção Resumo (receitas e despesas).
  - [x] Microetapa 3: gastos por categoria.
- Fase 5 — Aperfeiçoamentos e diferenciais ✅ concluída.
  - [x] Microetapa 1: importação de extrato em CSV.
  - [x] Microetapa 2: Open Finance simulado.
- Fase 6 — Entrada do site (landing + cadastro/login) ✅ concluída.
  - [x] Microetapa 1: separar o app em app.html.
  - [x] Microetapa 2: biblioteca auth.js.
  - [x] Microetapa 3: cadastro.
  - [x] Microetapa 4: login.
  - [x] Microetapa 5: proteger o app + dados por usuário.
  - [x] Microetapa 6: landing no estilo valuationia (cores do projeto).
  - [x] Microetapa 7: aplicar o visual da landing ao app (app.html + style.css).
- Fase 7 — Metas de gasto por categoria ✅ concluída.
  - [x] Microetapa 1: guardar as metas por usuário no localStorage.
  - [x] Microetapa 2: formulário para definir/atualizar uma meta.
  - [x] Microetapa 3: barra de progresso, aviso de limite e remoção.
- Fase 8 — Datas nas transações e filtro por mês ✅ concluída.
  - [x] Microetapa 1: data local em formato ISO.
  - [x] Microetapa 2: migração de transações antigas sem data.
  - [x] Microetapa 3: campos de data nos formulários.
  - [x] Microetapa 4: filtro de período com "Todos os períodos".
  - [x] Microetapa 5: resumo, extrato, categorias e metas do período.
  - [x] Microetapa 6: CSV e Open Finance com data.
- Fase 9 — Editar e excluir transações ✅ concluída.
  - [x] Microetapa 1: ids estáveis e migração de transações antigas.
  - [x] Microetapa 2: botões Editar/Excluir no extrato.
  - [x] Microetapa 3: edição nos formulários, com cancelar e recálculo do saldo.
  - [x] Microetapa 4: exclusão com confirmação e restauração do saldo.
- Fase 10 — Desfazer exclusão ✅ concluída.
  - [x] Microetapa 1: guardar a última exclusão e mostrar o aviso.
  - [x] Microetapa 2: restaurar a transação no índice original e o saldo.
  - [x] Microetapa 3: temporizador de 6 segundos e substituição em exclusões consecutivas.
  - [x] Microetapa 4: filtro, estilos, acessibilidade e testes.
- Fase 11 — Exportar relatório em CSV ✅ concluída.
  - [x] Microetapa 1: botão de exportação e status.
  - [x] Microetapa 2: montando o CSV (escapar células e BOM).
  - [x] Microetapa 3: baixando o arquivo com Blob + ajuste no importador (BOM e aspas).
- **Projeto concluído**: todas as funcionalidades previstas estão implementadas.
- Ideias para o futuro (fora de escopo): editar o tipo da transação, metas diferentes para cada mês, transações recorrentes e gráficos de evolução mensal.

---

# RELATÓRIO DE IA — COMO O TRABALHO FOI FEITO

Este ebook mostra **o que** foi construído e **como aprender** cada parte. O documento `RELATORIO_IA.md` (também em `RELATORIO_IA.html` e `RELATORIO_IA.pdf`) registra **como a inteligência artificial participou**: o planejamento em microetapas, exemplos de instruções dadas à IA, o código e os textos gerados, os testes executados, os bugs diagnosticados, as decisões que continuaram humanas e as limitações conhecidas.

Em resumo: a IA funcionou como par de programação e revisora, sempre com o autor definindo o escopo, lendo cada mudança, testando e aprovando o resultado. O método de trabalho foi o mesmo deste tutorial — uma microetapa por vez, com explicação antes do código, teste depois e atualização da memória do projeto no `PROGRESSO.md`.