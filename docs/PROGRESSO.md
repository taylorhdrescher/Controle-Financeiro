# PROGRESSO — Controle Financeiro

> Este arquivo é a memória do projeto. Ao abrir uma nova sessão, leia-o para recuperar o contexto.

## Descrição do projeto
Site responsivo de controle financeiro pessoal (receitas, despesas e resumo de saldo), construído do zero como projeto de faculdade, com acompanhamento didático passo a passo. Estilo visual dark + laranja: o **app** inspirado no Meu Planner Financeiro e a **landing/entrada** inspirada no valuationia.com.br (com as cores do projeto). Agora com cadastro e login (autenticação simulada), datas nas transações, filtro por mês, metas mensais por categoria, edição/exclusão de lançamentos, desfazer exclusão e exportação de relatório em CSV.

## GitHub
- Repositório: https://github.com/taylorhdrescher/Controle-Financeiro
- Identidade git configurada: Taylor Hamilton Drescher <253765804+taylorhdrescher@users.noreply.github.com>
- Branch: main
- Primeiro commit: dc6ca06 (projeto inicial) + b6eac6f (README.md)

## Decisões já tomadas
- Formato: **site responsivo** (funciona em PC e celular).
- Tecnologias: HTML, CSS, JavaScript puro e localStorage. (Sem frameworks, sem servidor — mais simples para aprender.)
- Visual: **dark + laranja** (#111827 fundo, #1f2937 cartões, #f97316 destaque, texto #f9fafb), referência: meuplannerfinanceiro.com.br.
- Open Finance real: descartado para projeto acadêmico (exige registro no Banco Central, certificados e LGPD). Implementado como **simulado** + importação de extrato em CSV.
- Autenticação **simulada** (cadastro/login): contas guardadas no localStorage do navegador. NÃO é seguro de verdade (um app real faria o login em um servidor, com senha criptografada, HTTPS e LGPD). Serve para aprender o fluxo.
- Arquitetura multi-página: cada tela é um arquivo .html (`index.html` landing → `cadastro.html`/`login.html` → `app.html`). O localStorage é compartilhado entre elas (mesma origem), então a sessão "atravessa" as telas.
- Cada usuário tem seus próprios dados: as chaves do localStorage são prefixadas com o e-mail (`cf_<email>_saldo`, `cf_<email>_transacoes`, `cf_<email>_metas`).
- Metas mensais por categoria: o limite fica salvo em `cf_<email>_metas` e o progresso usa o **gasto do período selecionado** (mês atual por padrão; "Todos os períodos" usa o acumulado). O limite é recorrente; metas diferentes para cada mês ficam para uma fase futura.
- Datas nas transações em formato ISO `AAAA-MM-DD`, escolhidas em `<input type="date">`. A data é tratada como texto local, sem `toISOString()`, para não sofrer deslocamento de fuso horário.
- Filtro de período com `<select>`: inicia no mês atual e inclui "Todos os períodos" e os meses existentes, ordenados do mais recente para o mais antigo.
- Transações antigas sem data são migradas automaticamente para **hoje** uma única vez e salvas. O CSV usa uma 5ª coluna opcional com data ISO; se faltar ou for inválida, usa hoje.
- O **Saldo atual** continua sendo o total geral; o **Resumo do período**, o extrato, os gastos por categoria e as metas respeitam o filtro.
- Cada transação ganhou um **id estável** (`t_...`), porque o extrato é filtrado e ordenado: usar a posição no array seria frágil depois de excluir ou reorganizar itens. Transações antigas recebem id na migração.
- Editar reutiliza os formulários de receita/despesa: o botão vira "Salvar alterações", aparece "Cancelar edição" e o cartão fica destacado. O `id` é preservado; saldo e resumo são recalculados.
- Excluir pede confirmação com `confirm`, restaura o valor no saldo e usa `splice` para retirar a transação.
- Depois de excluir, aparece um aviso fixo por **6 segundos** com o botão "Desfazer". O aviso guarda uma cópia da transação e o índice original; desfazer usa `splice(indice, 0, transacao)` e reaplica o valor no saldo.
- Só a **última exclusão** pode ser desfeita: uma nova exclusão substitui o aviso anterior. Cancelar a confirmação de outra exclusão mantém o aviso atual.
- Ao desfazer, o filtro acompanha o mês da transação restaurada (exceto em "Todos os períodos"). O desfazer vale enquanto o aviso está na tela; recarregar a página encerra a possibilidade.
- Editar não troca receita por despesa (cada formulário mantém seu tipo). Metas e categorias continuam usando o período filtrado.
- A exportação gera um CSV com as transações do **período filtrado**, no mesmo formato da importação (`descricao,valor,tipo,categoria,data`), com BOM UTF-8 para abrir com acentos no Excel. O arquivo é baixado via `Blob` + link temporário com `download`, sem envio a servidor.
- Para garantir a ida e volta, `importarCSV` agora remove o BOM e usa `dividirLinhaCSV`, que respeita aspas duplas e `""` — descrições com vírgula ou aspas sobrevivem à reimportação.

## Tecnologias escolhidas e por quê
- **HTML**: define a estrutura da página (textos, campos, botões).
- **CSS**: cuida do visual e da responsividade (media queries).
- **JavaScript**: a lógica — ler formulários, somar, guardar e mostrar dados.
- **localStorage**: "gaveta" de memória do navegador para os dados sobreviverem ao F5 (persistência), sem servidor.

## Estrutura dos arquivos
```
controle-financeiro/
├── index.html    → landing (página de entrada) — estilo inspirado no valuationia
├── entrar.css    → visual da landing + login + cadastro (dark + laranja)
├── landing.js    → menu lateral, scroll suave e animações da landing
├── cadastro.html → formulário de criação de conta
├── cadastro.js   → lógica do cadastro (valida, evita e-mail repetido, salva)
├── login.html    → formulário de login
├── login.js      → lógica do login (confere e-mail/senha e cria a sessão)
├── auth.js       → "biblioteca" de autenticação (usuários, sessão, hash)
├── app.html      → o aplicativo em si (saldo, filtro por mês, extrato editável, aviso de desfazer, resumo, metas, importar/exportar CSV, Open Finance)
├── app.js        → lógica do app (protegida por exigirLogin; datas, filtro, metas mensais, edição, exclusão, desfazer e exportação)
├── style.css     → visual do app (tema dark + laranja responsivo)
├── exemplo-extrato.csv → arquivo de exemplo para testar a importação CSV
├── README.md     → capa do repositório no GitHub
├── PROGRESSO.md  → memória do projeto (estado, decisões, fases)
├── TUTORIAL.md   → EBOOK: tudo que foi ensinado, microetapa por microetapa
├── TUTORIAL.pdf  → EBOOK em PDF (gerado a partir do ebook.html)
├── ebook.html    → versão formatada do tutorial (imprimível)
├── RELATORIO_IA.md → relatório de como a IA participou do projeto
├── RELATORIO_IA.html → versão formatada/imprimível do relatório de IA
└── RELATORIO_IA.pdf → versão em PDF do relatório de IA
```

## Plano geral (fases)
1. Fase 1 — Estrutura e interface básica ✅ concluída (4 microetapas)
2. Fase 2 — Cadastro de transações ✅ concluída (6 microetapas)
3. Fase 3 — Categorias e organização ✅ concluída (3 microetapas)
4. Fase 4 — Resumo e total por categoria ✅ concluída (3 microetapas)
5. Fase 5 — Aperfeiçoamentos e diferenciais ✅ concluída (2 microetapas: importação CSV e Open Finance simulado)
6. Fase 6 — Entrada do site: landing + cadastro/login ✅ concluída (landing estilo valuationia + auth simulada)
7. Fase 7 — Metas de gasto por categoria ✅ concluída (3 microetapas)
8. Fase 8 — Datas nas transações e filtro por mês ✅ concluída (6 microetapas)
9. Fase 9 — Editar e excluir transações ✅ concluída (4 microetapas)
10. Fase 10 — Desfazer exclusão ✅ concluída (4 microetapas)
11. Fase 11 — Exportar relatório em CSV ✅ concluída (3 microetapas)

## Fase atual
Fase 11 — Exportar relatório concluída (CSV do período filtrado, no mesmo formato da importação, com aspas escapadas, BOM UTF-8 e download via Blob), seguida de ajustes finais de apresentação e do relatório de IA. **Projeto concluído**: todas as funcionalidades previstas no README estão implementadas. Ideias futuras (fora de escopo): editar o tipo da transação, metas diferentes por mês, transações recorrentes e gráficos de evolução mensal.

## Microetapas concluídas
- Fase 1 — Estrutura e interface básica
  - [x] Microetapa 1 — Criar a estrutura de arquivos
  - [x] Microetapa 2 — Montar a base do HTML (título, cabeçalho e área principal)
  - [x] Microetapa 3 — Aplicar estilo CSS responsivo básico
  - [x] Microetapa 4 — Exibir o saldo inicial na tela
- Fase 2 — Cadastro de transações
  - [x] Microetapa 1: Criar o formulário para adicionar uma receita
  - [x] Microetapa 1b: Aplicar o visual dark + laranja (Meu Planner Financeiro)
  - [x] Microetapa 2: Botão Adicionar soma o valor digitado ao saldo
  - [x] Microetapa 3: Formulário de despesas (saldo diminui)
  - [x] Microetapa 3b: Salvar o saldo no localStorage (não perde ao atualizar)
  - [x] Microetapa 4: Listar as transações na tela (extrato + array + JSON salvos)
- Fase 3 — Categorias e organização
  - [x] Microetapa 1: Criar o seletor de categorias no formulário de despesa (HTML + CSS)
  - [x] Microetapa 2: Salvar a categoria em cada transação (no objeto) e no localStorage
  - [x] Microetapa 3: Mostrar a categoria no extrato
- Fase 4 — Resumo e total por categoria
  - [x] Microetapa 1: Marcar o tipo (receita/despesa) na transação e colorir o extrato (verde/vermelho)
  - [x] Microetapa 2: Seção Resumo com total de receitas e de despesas
  - [x] Microetapa 3: Gastos por categoria (somar os valores de cada categoria)
- Fase 5 — Aperfeiçoamentos e diferenciais
  - [x] Microetapa 1: Importação de extrato em CSV (ler arquivo, validar e lançar transações)
  - [x] Microetapa 2: Open Finance simulado (conectar a um banco fictício, consentimento e sincronizar)
- Fase 6 — Entrada do site (landing + cadastro/login)
  - [x] Microetapa 1: Separar o app em `app.html` (a tela que já existia virou o "depois do login")
  - [x] Microetapa 2: Criar a biblioteca `auth.js` (listas de usuários, sessão, `hashSenha`, `exigirLogin`)
  - [x] Microetapa 3: Página de cadastro (`cadastro.html` + `cadastro.js`) com validação e e-mail único
  - [x] Microetapa 4: Página de login (`login.html` + `login.js`) que confere e-mail/senha e cria a sessão
  - [x] Microetapa 5: Proteger o app (`exigirLogin`) e dados por usuário (prefixo `cf_<email>_`) + saudação e botão Sair
  - [x] Microetapa 6: Landing (`index.html` + `entrar.css`) no estilo valuationia, com as cores do projeto
  - [x] Microetapa 7: Aplicar o mesmo visual ao app (`app.html` + `style.css`) — fontes, cantos retos, grade de fundo, rótulos em fonte mono
- Fase 7 — Metas de gasto por categoria
  - [x] Microetapa 1: Guardar as metas por usuário no localStorage (`cf_<email>_metas`)
  - [x] Microetapa 2: Formulário para definir/atualizar o limite de uma categoria
  - [x] Microetapa 3: Exibir progresso (barra, restante/excedido, cores por faixa) e botão Remover
  - [x] Correção de passagem: acentos corrompidos no `app.js` e despesas sem categoria caindo em "Outros" (antes aparecia "undefined")
  - [x] Ajuste na landing (na época): card de recursos e plano Grátis passaram a mencionar metas; o PRO ficou com "metas mensais e alertas avançados (em breve)". Texto revisado no fechamento do projeto para deixar claro que é roadmap conceitual
- Fase 8 — Datas nas transações e filtro por mês
  - [x] Microetapa 1: helpers de data local (`hojeISO`, `dataValida`, `formatarData`, `mesAtual`, `formatarMes`)
  - [x] Microetapa 2: migração automática de transações antigas sem data para hoje, salvando uma única vez
  - [x] Microetapa 3: campos `<input type="date">` nos formulários e data no objeto da transação
  - [x] Microetapa 4: barra de filtro com "Todos os períodos" + meses existentes, iniciando no mês atual
  - [x] Microetapa 5: resumo, extrato, gastos por categoria e metas passam a usar o período filtrado; "Saldo atual" continua geral
  - [x] Microetapa 6: CSV com 5ª coluna de data ISO e Open Finance importando com a data de hoje
  - [x] Estilos de filtro, `color-scheme: dark` no date picker, estados vazios e ajuste mobile
  - [x] Ajuste na landing (na época): datas/filtro e metas mensais no Grátis; PRO passou a falar em metas diferentes por mês (em breve). Hoje esses itens aparecem como roadmap fora do escopo
- Fase 9 — Editar e excluir transações
  - [x] Microetapa 1: id estável por transação (`criarId`), busca por id e migração de registros antigos
  - [x] Microetapa 2: botões Editar/Excluir no extrato com `dataset.id` e event listeners
  - [x] Microetapa 3: modo de edição nos formulários, preenchimento dos campos, cancelamento e recálculo do saldo
  - [x] Microetapa 4: exclusão com `confirm`, `splice`, restauração do saldo e limpeza da edição ativa
  - [x] Estilos de ações, destaque do cartão em edição, ajuste mobile e `[hidden]`
  - [x] Ajuste na landing: "Editar e excluir lançamentos" no plano Grátis
- Fase 10 — Desfazer exclusão
  - [x] Microetapa 1: estado da última exclusão, aviso fixo com "Desfazer" e textos de receita/despesa
  - [x] Microetapa 2: restauração da transação no índice original, recálculo do saldo e persistência
  - [x] Microetapa 3: temporizador de 6 segundos, `clearTimeout` e substituição do aviso em exclusões consecutivas
  - [x] Microetapa 4: filtro acompanhando o mês restaurado, estilos, mobile, `aria-live` e testes de integração
  - [x] Ajuste na landing: "Desfazer exclusão" nos recursos
- Fase 11 — Exportar relatório em CSV
  - [x] Microetapa 1: botão "Exportar CSV" e status no app, respeitando o período filtrado
  - [x] Microetapa 2: montagem das linhas no formato da importação, com `escaparCSV` (vírgulas, aspas e quebras de linha) e BOM UTF-8
  - [x] Microetapa 3: download com `Blob`, `URL.createObjectURL`, link temporário com `download`, mensagem de confirmação e tratamento do período vazio
  - [x] Correção de passagem: `dividirLinhaCSV` e remoção do BOM na importação, garantindo ida e volta sem perder descrições com vírgula/aspas
  - [x] Ajuste na landing e no README: exportação de CSV sai da lista "em breve" e passa a constar como recurso pronto
- Ajustes finais de apresentação (após a Fase 11)
  - [x] Auditoria de código e documentação, com correções priorizadas
  - [x] Login mais rigoroso: e-mail válido, senha de 8+ caracteres, confirmação, mensagens inline com `aria-live` e `required`
  - [x] `exigirLogin` valida se a conta existe; `JSON.parse` protegido contra localStorage corrompido
  - [x] Validação de descrição/valor em formulários e CSV (decimal com vírgula, `isFinite`, BOM)
  - [x] Acessibilidade: foco visível, input de arquivo alcançável por teclado, `aria-expanded` no menu, `Esc`/`resize` fechando o sidebar, `role="status"` nos status
  - [x] Landing ajustada: planos PRO/Equipe deixam claro que são roadmap conceitual; privacidade explica o carregamento de fontes por CDN
  - [x] Exemplo de CSV atualizado para novembro de 2026 e textos históricos de "em breve" esclarecidos
  - [x] Relatório de IA criado em Markdown, HTML e PDF

## Conceitos já ensinados
- Arquivo, extensão (.html, .css, .js) e função de cada arquivo.
- Tags HTML em pares (abre/fecha) e aninhamento (caixas dentro de caixas).
- HTML define o lugar, CSS enfeita, JS comanda.
- Variáveis, funções, chamada de função.
- Documento → getElementById → textContent (JS conversa com o HTML).
- Formatos: toFixed(2) e replace(".", ",") para R$.
- Media query para responsividade.
- Eventos (submit), addEventListener, preventDefault, .value, Number().
- Persistência: localStorage (getItem/setItem), gaveta só guarda texto.
- Array, objeto, push, length, laço for; createElement/appendChild; JSON (stringify/parse).
- select/option (menu dropdown) para categorias.
- Array (lista), objeto {chave: valor}, push(), length, laço for.
- Criar elementos na tela: createElement + appendChild.
- JSON: stringify (texto) e parse (lista) — ponte com a gaveta.
- Validação de entrada: if, alert(), return.
- Git/GitHub: init, config, add, commit, branch main, remote, push.
- Campo `tipo` no objeto da transação (receita/despesa) para colorir valores.
- CSS: classes (.receita/.despesa) e cores verde (#22c55e) / vermelho (#ef4444).
- Operador ternário `condição ? a : b` (versão curta do if/else).
- Função auxiliar (formatarDinheiro) para evitar repetição de código (DRY).
- Objeto usado como "dicionário" (totais[categoria]) e laço `for...in`.
- Acumulador (somar valores em um laço) para montar o resumo e os totais por categoria.
- `<input type="file">` e `.files[0]` (escolher arquivo do computador).
- FileReader: readAsText (UTF-8), onload e .result (ler arquivo no navegador).
- Tratamento de texto: split, trim, continue, isNaN, toLowerCase.
- Refatoração (DRY): funções registrarTransacao e atualizarTela para não repetir código.
- Simulação: representar algo do mundo real (banco) sem depender dele.
- setTimeout: agendar código para rodar depois (assíncrono) — sensação de "conectando...".
- `.checked` (checkbox) e `.disabled` (desabilitar botão enquanto conecta).
- Objeto cujos valores são listas (dicionário de bancos → movimentações).
- Autenticação simulada: cadastro/login sem servidor (tudo no localStorage).
- Reutilização de código: uma "biblioteca" (auth.js) com funções compartilhadas entre páginas.
- Sessão: marca no localStorage (`cf_sessao`) quem está logado; `exigirLogin()` expulsa quem não está.
- Hash simples de senha (`hashSenha`) e por que NÃO substitui segurança real.
- Dados por usuário: chave prefixada com o e-mail (`cf_<email>_...`) separa os dados de cada conta.
- Navegação entre páginas (`window.location.href`) e `localStorage` compartilhado entre elas.
- Página de roteamento de entrada: landing (index.html) → cadastro/login → app.html.
- CSS moderno: variáveis (`:root`), grid de fundo com `mask-image`, animações (`@keyframes`, `animation-delay`), `-webkit-text-stroke`, fontes do Google (Plus Jakarta Sans / JetBrains Mono).
- Meta por categoria: dicionário `{ categoria: limite }` salvo no localStorage.
- Cálculo de percentual (`gasto / limite * 100`) e `Math.min` para limitar a barra a 100%.
- Barra de progresso com `width` inline e classes de estado (`.meta-alerta`, `.meta-estourada`).
- `dataset` para guardar a categoria no botão e `this` dentro do listener para saber qual meta remover.
- `delete objeto[chave]` para apagar uma meta.
- Fallback com `|| "Outros"` para transações antigas/importadas sem categoria.
- Correção de encoding: texto UTF-8 lido como Windows-1252 gera "mojibake" (`Ã§`, `â€”`).
- Data local e formato ISO (`AAAA-MM-DD`): texto que ordena sozinho e conversa com `<input type="date">`.
- `getFullYear`, `getMonth` (+1), `getDate` e `padStart` para montar a data sem UTC.
- `dataValida` com expressão regular + `new Date(ano, mes - 1, dia)` para rejeitar datas impossíveis (ex.: 31/02).
- `formatarData` (ISO → `DD/MM/AAAA`) e `formatarMes` (ISO → "Outubro de 2026").
- Migração de dados: preencher campos ausentes em registros antigos e salvar uma única vez.
- `<input type="date">` e `color-scheme: dark` para o seletor nativo combinar com o tema.
- `slice(0, 7)` para extrair o mês (`AAAA-MM`) de uma data ISO.
- `Object.keys`, `sort`, `reverse` e `filter` para montar o filtro e separar transações do período.
- `localeCompare` para ordenar datas em texto e `filter` para criar uma lista sem alterar a original.
- `Math`/comparação de strings para período; título dinâmico ("Metas do mês" vs. "Metas (acumulado)").
- Estados vazios para listas sem transações/despesas no período.
- Id estável (`t_...`) para identificar transações mesmo depois de filtrar, ordenar ou excluir.
- `Date.now().toString(36)` + `Math.random().toString(36).slice(...)` para gerar ids curtos.
- Migração de ids em registros antigos, sem alterar transações que já têm id.
- Busca por id com laço e retorno de índice; comparação `id === id`.
- `dataset.id` transporta o id para o botão e `this` identifica qual item foi clicado.
- Estado de edição (`transacaoEditandoId` e `transacaoEditandoTipo`) para saber se o submit adiciona ou atualiza.
- Reaproveitar os mesmos formulários para criar e editar, trocando título, texto do botão e exibindo "Cancelar edição".
- Desfazer o saldo antigo e aplicar o novo ao editar; recalcular o saldo ao excluir.
- `confirm()` para pedir confirmação antes de uma ação destrutiva.
- `splice(indice, 1)` para remover um item do array.
- Guardar o valor original e restaurar no saldo quando uma transação é excluída.
- `classList.add/remove` para destacar o cartão em edição.
- Atributo `hidden` para mostrar/ocultar o botão de cancelar.
- Aviso temporário (toast) fixo na tela com `position: fixed`, `role="status"` e `aria-live="polite"`.
- Guardar um "snapshot" da exclusão (`{ transacao, indice }`) para poder restaurar depois.
- `splice(indice, 0, item)` para reinserir na posição original.
- Temporizador com `setTimeout` + `clearTimeout` para fechar o aviso após 6 segundos.
- Só a última exclusão fica pendente: novo aviso limpa o anterior.
- Restaurar o saldo invertendo a operação feita na exclusão.
- Teste determinístico de temporizador: substituir `window.setTimeout` e chamar o callback capturado.
- Exportação como "espelho" da importação: mesmo cabeçalho e colunas para o arquivo poder voltar ao app.
- `String()`, `replace(/"/g, '""')` e aspas duplas para proteger células com vírgula, aspas ou quebra de linha.
- BOM UTF-8 (`\uFEFF`) no início do CSV para o Excel reconhecer acentos.
- `Blob`, `URL.createObjectURL` e `URL.revokeObjectURL` para baixar um arquivo gerado no navegador.
- Link temporário com atributo `download` e `click()` programático para salvar o arquivo sem servidor.
- Parser de CSV sensível a aspas (`dividirLinhaCSV`): só quebra em vírgulas fora de aspas e converte `""` em `"`.
- `aria-live`/`role="status"` para mensagens dinâmicas, `focus-visible` para navegação por teclado e `aria-expanded` para menus.
- Proteção contra formula injection em CSV (prefixo `'` em células que começam com `=`, `+`, `-` ou `@`).
- Validação de e-mail com expressão regular e proteção de `JSON.parse` com `try/catch`.

## Problemas pendentes
Nenhum.

## Histórico de bugs corrigidos
- Bug: saldo salvo não aparecia após F5. Causa: faltava a chamada inicial que desenhava o saldo no `app.js`. Correção: adicionada a chamada final (hoje `atualizarTela();`, que inclui `exibirSaldo()`).
- Bug: transação sem valor era adicionada ao extrato. Causa: `Number("")` vira 0 e não havia checagem. Correção: validação `if (valor <= 0)` com `alert` e `return` nos dois formulários.
- Bug: "Gastos por categoria" mostrava `undefined` quando uma despesa não tinha categoria (CSV/legado). Correção: fallback `transacao.categoria || "Outros"` no cálculo dos totais.
- Bug: vários textos do `app.js` apareciam com acentos corrompidos (`SalÃ¡rio`, `â€”`). Causa: arquivo salvo com UTF-8 interpretado como Windows-1252. Correção: strings reescritas em UTF-8 correto.

## Próxima microetapa
Nenhuma — projeto concluído. Se quiser evoluir depois: editar o tipo da transação, metas diferentes para cada mês, transações recorrentes ou gráficos de evolução mensal.

## Observações
- Todo o conteúdo didático (explicações de cada microetapa, bugs corrigidos e GitHub) está salvo de forma permanente em **TUTORIAL.md** e regenerado em **TUTORIAL.pdf**.
- Para retomar: abrir o opencode na pasta `controle-financeiro` e dizer "Leia o PROGRESSO.md e o TUTORIAL.md e continue de onde paramos".
- Rotina Git: após cada etapa, `git add .` → `git commit -m "mensagem"` → `git push`.