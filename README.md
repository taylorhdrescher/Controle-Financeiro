# Meu Controle Financeiro

Site responsivo de controle financeiro pessoal: registre, edite e exclua receitas e despesas com data (com opção de desfazer a exclusão), acompanhe o saldo, filtre por mês, veja os gastos por categoria e defina metas mensais — tudo salvo no próprio navegador.

Projeto de faculdade desenvolvido do zero, em microetapas guiadas, como parte do aprendizado de programação.

## Funcionalidades

- [x] Saldo atual (receitas somam, despesas subtraem)
- [x] Cadastro de receitas e despesas (descrição + valor + data)
- [x] Extrato com o histórico das transações, data e ordem do mais recente
- [x] Editar e excluir transações, com confirmação antes de remover
- [x] Desfazer a última exclusão por 6 segundos, restaurando saldo e posição
- [x] Dados salvos no navegador (localStorage) — não se perdem ao atualizar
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

- **HTML** — estrutura das páginas
- **CSS** — visual responsivo (tema dark + laranja)
- **JavaScript** — lógica e interação
- **localStorage** — persistência dos dados no navegador

Sem frameworks, sem servidor: simples e ideal para aprender.

## Como usar

1. Baixe ou clone este repositório.
2. Abra a pasta e dê dois cliques em `index.html`.
3. Crie uma conta (simulada), entre no app e adicione suas receitas e despesas com data. Use o filtro de período para ver o resumo, o extrato e as metas de cada mês; no extrato, use **Editar** ou **Excluir** para corrigir lançamentos e, após excluir, clique em **Desfazer** no aviso que aparece por 6 segundos. O botão **Exportar CSV** baixa um relatório do período selecionado, que pode ser importado de volta. Os dados ficam salvos no navegador.

Dica: abra com o **Live Server** no VS Code para recarregar automaticamente a cada salvamento.

## Estrutura do projeto

```
controle-financeiro/
├── index.html      → landing (página de entrada)
├── entrar.css      → visual da landing + login + cadastro
├── landing.js      → menu lateral, scroll suave e animações da landing
├── cadastro.html   → formulário de criação de conta
├── cadastro.js     → lógica do cadastro
├── login.html      → formulário de login
├── login.js        → lógica do login
├── auth.js         → biblioteca de autenticação simulada
├── app.html        → o aplicativo (saldo, filtro por mês, extrato editável, aviso de desfazer, resumo, metas, importar/exportar CSV, Open Finance)
├── style.css       → visual do app
├── app.js          → lógica do app (datas, filtro, metas mensais, edição, exclusão, desfazer e exportação)
├── exemplo-extrato.csv → arquivo de exemplo para testar a importação CSV
├── PROGRESSO.md    → memória do desenvolvimento
├── TUTORIAL.md     → ebook do aprendizado, microetapa por microetapa
├── TUTORIAL.pdf    → versão em PDF do tutorial
├── ebook.html      → versão formatada do tutorial (imprimível)
├── RELATORIO_IA.md → relatório de como a IA participou do projeto
├── RELATORIO_IA.html → versão formatada/imprimível do relatório de IA
└── RELATORIO_IA.pdf → versão em PDF do relatório de IA
```

## Aprendizado

Este projeto foi construído com o método de **microetapas**: pequenas etapas testáveis, uma por vez, com explicação didática de cada conceito. Todo o material está em `TUTORIAL.md` e `TUTORIAL.pdf` (do arquivo em branco ao localStorage, autenticação simulada, metas mensais, filtro por data e exportação CSV).

O uso de inteligência artificial como apoio ao desenvolvimento está documentado em `RELATORIO_IA.md`, `RELATORIO_IA.html` e `RELATORIO_IA.pdf`: lá estão as tarefas delegadas, os exemplos de instruções, os testes executados, os bugs diagnosticados e as decisões que permaneceram humanas.

## Autor

Desenvolvido por Taylor Drescher como projeto de faculdade.
