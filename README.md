# Meu Controle Financeiro

[![CI](https://github.com/taylorhdrescher/Controle-Financeiro/actions/workflows/ci.yml/badge.svg)](https://github.com/taylorhdrescher/Controle-Financeiro/actions/workflows/ci.yml)
![HTML](https://img.shields.io/badge/HTML-5-e34f26)
![CSS](https://img.shields.io/badge/CSS-3-1572b6)
![JavaScript](https://img.shields.io/badge/JavaScript-puro-f7df1e)
![Testes](https://img.shields.io/badge/testes-22-brightgreen)

**[▶ Abrir o app](https://taylorhdrescher.github.io/Controle-Financeiro/)** (crie uma conta de teste: os dados ficam só no seu navegador)

Painel de finanças pessoais que responde à pergunta que todo mundo faz no meio do mês: **"quanto vai sobrar?"**. Registra entradas e saídas, contas fixas e compras parceladas, e mostra para onde foi o dinheiro, quanto ainda dá para gastar em cada categoria e a previsão do saldo no fim do mês. Tudo no navegador, sem servidor.

Começou como projeto de faculdade, construído do zero em microetapas, e depois foi reformulado com painel novo, gráficos e regras de negócio testadas.

![Painel com saldo, previsão do fim do mês e gráficos](docs/telas/painel.jpg)

| Página inicial | Login |
| --- | --- |
| ![Página inicial](docs/telas/inicio.png) | ![Tela de login](docs/telas/login.jpg) |

## O que o painel faz

- **Previsão do fim do mês**: saldo de hoje + o que já está agendado (parcelas e contas fixas) + o ritmo de gastos do dia a dia. Aparece em número e como linha tracejada no gráfico.
- **Contas fixas**: marque "Todo mês" e aluguel, salário ou academia se repetem sozinhos. Dá para excluir só um mês ou parar de repetir.
- **Compras parceladas**: "R$ 2.400 em 10x" vira 10 lançamentos, um por mês, sem perder centavos na divisão.
- **Orçamento por categoria**: barra de progresso, aviso aos 80% e alerta quando estoura.
- **Resumo inteligente**: maior gasto do mês, categoria que mais subiu em relação ao mês anterior, quanto você guardou e quanto vai em assinaturas.
- **Gráficos interativos** em SVG puro: rosca por categoria (clique para filtrar as transações), barras dos últimos 6 meses e linha do saldo.
- **Categoria sugerida automaticamente** pela descrição ("iFood" vira Alimentação, "Uber" vira Transporte), também na importação.
- **Importar extrato CSV** arrastando o arquivo: aceita o formato do app e o de bancos (separador `;`, data `DD/MM/AAAA`, valor negativo como saída, `1.500,50`).
- Busca, filtros por tipo e categoria, transações agrupadas por dia, "Desfazer" depois de excluir ou importar.
- Tema escuro e claro, atalhos de teclado (`N` nova transação, `/` buscar, `←` `→` trocar de mês) e layout de app no celular.

## Funcionalidades (lista completa)

- [x] Saldo atual (receitas somam, despesas subtraem)
- [x] Cadastro de receitas e despesas (descrição + valor + data)
- [x] Extrato com o histórico das transações, data e ordem do mais recente
- [x] Editar e excluir transações, com confirmação antes de remover
- [x] Desfazer exclusões e importações por alguns segundos
- [x] Dados salvos no navegador (localStorage): não se perdem ao atualizar
- [x] Validação: impede transações sem valor e sem data válida
- [x] Categorias de saída (moradia, alimentação, transporte, saúde, educação, lazer, assinaturas, compras, outros) e de entrada (salário, freela, investimentos, outros)
- [x] Resumo com total de receitas, despesas e saldo do período
- [x] Navegação mês a mês, inclusive meses futuros com o que já está agendado
- [x] Gastos por categoria no período selecionado
- [x] Orçamento mensal por categoria (barra de progresso, aviso aos 80% e alerta de limite excedido)
- [x] Importação de extrato em CSV com data
- [x] Open Finance simulado com data automática
- [x] Landing page responsiva
- [x] Cadastro e login simulados, com dados separados por usuário (senha de 8+ caracteres e confirmação)
- [x] Migração automática de transações antigas (data e id)
- [x] Exportar relatório em CSV do mês, protegido contra fórmulas maliciosas no Excel

## Tecnologias

- **HTML**: estrutura das páginas
- **CSS**: visual responsivo, tema escuro e claro, animações que respeitam "reduzir movimento"
- **JavaScript (módulos ES)**: lógica e interação, sem framework
- **SVG**: gráficos desenhados à mão, sem biblioteca
- **node --test**: testes automatizados das regras de negócio
- **localStorage**: persistência dos dados no navegador
- **Web Crypto (PBKDF2)**: proteção das senhas

Sem frameworks, sem servidor e sem etapa de build.

### Como o código está organizado

A regra mais importante do projeto: **a lógica de dinheiro não conhece a tela**. Tudo o que é cálculo (saldo, parcelas, contas fixas, previsão, orçamento, CSV) fica em `js/financas.js`, que só recebe dados e devolve resultados. Por isso dá para testar cada regra com `node --test` sem abrir o navegador, e o CI roda esses testes a cada push.

Outros cuidados:

- **Dinheiro em centavos** nas contas, para não acumular erro de ponto flutuante (em JavaScript, `0.1 + 0.2` não dá `0.3`).
- **Saldo sempre calculado** a partir das transações (a versão antiga guardava o saldo separado, e ele podia ficar diferente).
- **Datas como texto `AAAA-MM-DD`** no fuso de quem usa, com ajuste para meses curtos: uma conta do dia 31 cai em 28/02.

## Como rodar

Os módulos JavaScript precisam ser servidos por um servidor local (abrir o arquivo direto com dois cliques não funciona):

```bash
npm start      # sobe em http://localhost:5500
npm test       # roda os testes das regras de negócio
```

Ou use o **Live Server** do VS Code. Depois, crie uma conta (simulada) e entre no app. Para testar a importação, arraste o arquivo `exemplo-extrato.csv`.

## Segurança (e os limites de um app sem servidor)

O que o projeto faz para proteger os dados:

- **Senhas nunca são guardadas.** O app guarda só uma "impressão digital" da senha, calculada com **PBKDF2-SHA256** (210 mil repetições, sal aleatório por usuário), pela Web Crypto do próprio navegador. Contas criadas na versão antiga são convertidas automaticamente no primeiro login.
- **Mensagem única para login errado** ("Email ou senha inválidos"), sem revelar se o e-mail existe.
- **Nada de `innerHTML` com dados do usuário**: o texto digitado entra na página com `textContent`, o que impede que uma descrição maliciosa vire código (XSS).
- **Validação** de e-mail, senha (8+ caracteres e confirmação), valores e datas.

O que fica de fora, de propósito: como tudo roda no navegador, o login é **simulado**. Quem tem acesso ao computador consegue ler o `localStorage`. Num sistema real, login e dados ficam num servidor, como nos meus projetos [Racha](https://github.com/taylorhdrescher/racha) e [Navalha](https://github.com/taylorhdrescher/navalha).

## Estrutura do projeto

```
Controle-Financeiro/
├── index.html          → landing (página de entrada)
├── entrar.css          → visual da landing + login + cadastro
├── landing.js          → menu lateral, scroll suave e animações da landing
├── cadastro.html/.js   → criação de conta
├── login.html/.js      → login
├── auth.js             → autenticação simulada e proteção de senhas (PBKDF2)
├── app.html            → o painel
├── style.css           → visual do painel (tema escuro e claro)
├── js/
│   ├── financas.js     → regras de negócio (sem tela): saldo, parcelas, contas fixas, previsão, CSV
│   ├── dados.js        → leitura e gravação por usuário no localStorage, migração de dados antigos
│   ├── graficos.js     → gráficos em SVG (rosca, barras, linha)
│   └── app.js          → liga tudo na tela
├── test/
│   └── financas.test.js → testes das regras de negócio (node --test)
├── exemplo-extrato.csv → arquivo de exemplo para testar a importação
└── docs/
    ├── TUTORIAL.md/.pdf, ebook.html   → o aprendizado, microetapa por microetapa
    ├── RELATORIO_IA.md/.html/.pdf     → como a IA participou do projeto
    ├── PROGRESSO.md                   → diário do desenvolvimento
    └── telas/                         → imagens deste README
```

## Aprendizado

Este projeto foi construído com o método de **microetapas**: pequenas etapas testáveis, uma por vez, com explicação didática de cada conceito. Todo o material está em [`docs/TUTORIAL.md`](docs/TUTORIAL.md) e [`docs/TUTORIAL.pdf`](docs/TUTORIAL.pdf), do arquivo em branco ao localStorage, autenticação simulada, metas mensais, filtro por data e exportação CSV.

O uso de inteligência artificial como apoio está documentado em [`docs/RELATORIO_IA.md`](docs/RELATORIO_IA.md): as tarefas delegadas, os exemplos de instruções, os testes executados, os bugs diagnosticados e as decisões que permaneceram humanas.

## Melhorias depois da entrega

Depois da apresentação na faculdade, o projeto recebeu:

- Troca do hash de senha caseiro (32 bits, fácil de quebrar) por **PBKDF2** com sal, com migração automática das contas antigas.
- Valores no padrão brasileiro com ponto de milhar (**R$ 1.253,35**), via `Intl.NumberFormat`.
- Valores do extrato sem quebra de linha.
- Importação de CSV que entende valores como `1.500,50` e `R$ 2.000` e avisa quantas linhas foram ignoradas e por quê.
- O app não grava mais dados "sem dono" quando alguém abre a página sem estar logado.
- Correção de layout no celular: a tela ficava mais larga que o aparelho por causa do campo de arquivo.
- Documentação organizada na pasta `docs/`, com imagens das telas.
- CI no GitHub Actions rodando os testes e conferindo a sintaxe de todo o JavaScript.
- **Reformulação do painel**: visual novo com gráficos, previsão do fim do mês, contas fixas, compras parceladas, orçamento com alertas, resumo inteligente, categoria automática, tema claro, atalhos e layout de app no celular. A lógica foi separada da tela e ganhou 22 testes.

## Autor

Desenvolvido por Taylor Drescher como projeto de faculdade.
