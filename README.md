# Meu Controle Financeiro

[![CI](https://github.com/taylorhdrescher/Controle-Financeiro/actions/workflows/ci.yml/badge.svg)](https://github.com/taylorhdrescher/Controle-Financeiro/actions/workflows/ci.yml)
![HTML](https://img.shields.io/badge/HTML-5-e34f26)
![CSS](https://img.shields.io/badge/CSS-3-1572b6)
![JavaScript](https://img.shields.io/badge/JavaScript-puro-f7df1e)

Site responsivo de controle financeiro pessoal: registre, edite e exclua receitas e despesas com data (com opção de desfazer a exclusão), acompanhe o saldo, filtre por mês, veja os gastos por categoria e defina metas mensais, tudo salvo no próprio navegador.

Projeto de faculdade desenvolvido do zero, em microetapas guiadas, como parte do aprendizado de programação.

![Página inicial](docs/telas/inicio.png)

| App | Login |
| --- | --- |
| ![Saldo, resumo e extrato](docs/telas/app.png) | ![Tela de login](docs/telas/login.jpg) |

## Funcionalidades

- [x] Saldo atual (receitas somam, despesas subtraem)
- [x] Cadastro de receitas e despesas (descrição + valor + data)
- [x] Extrato com o histórico das transações, data e ordem do mais recente
- [x] Editar e excluir transações, com confirmação antes de remover
- [x] Desfazer a última exclusão por 6 segundos, restaurando saldo e posição
- [x] Dados salvos no navegador (localStorage): não se perdem ao atualizar
- [x] Validação: impede transações sem valor e sem data válida
- [x] Categorias (moradia, alimentação, transporte, lazer, saúde, outros)
- [x] Resumo com total de receitas, despesas e saldo do período
- [x] Filtro por mês, com opção "Todos os períodos"
- [x] Gastos por categoria no período selecionado
- [x] Metas mensais por categoria (barra de progresso e aviso de limite excedido)
- [x] Importação de extrato em CSV com data
- [x] Open Finance simulado com data automática
- [x] Landing page responsiva
- [x] Cadastro e login simulados, com dados separados por usuário (senha de 8+ caracteres e confirmação)
- [x] Migração automática de transações antigas (data e id)
- [x] Exportar relatório em CSV do período selecionado

## Tecnologias

- **HTML**: estrutura das páginas
- **CSS**: visual responsivo (tema dark + laranja)
- **JavaScript**: lógica e interação
- **localStorage**: persistência dos dados no navegador
- **Web Crypto (PBKDF2)**: proteção das senhas

Sem frameworks, sem servidor: simples e ideal para aprender.

## Como usar

1. Baixe ou clone este repositório.
2. Abra a pasta e dê dois cliques em `index.html` (ou use o **Live Server** do VS Code, que recarrega a cada salvamento).
3. Crie uma conta (simulada), entre no app e adicione suas receitas e despesas com data.

No app, use o filtro de período para ver o resumo, o extrato e as metas de cada mês. No extrato, **Editar** e **Excluir** corrigem lançamentos; depois de excluir, **Desfazer** aparece por 6 segundos. **Exportar CSV** baixa o relatório do período, que pode ser importado de volta. Para testar a importação, use o arquivo `exemplo-extrato.csv`.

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
├── app.html            → o aplicativo (saldo, filtro, extrato, metas, CSV, Open Finance)
├── app.js              → lógica do app
├── style.css           → visual do app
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
- CI no GitHub Actions conferindo a sintaxe de todos os arquivos JavaScript.

## Autor

Desenvolvido por Taylor Drescher como projeto de faculdade.
