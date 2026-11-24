# RELATÓRIO DE IA — Como o trabalho foi feito

**Projeto:** Meu Controle Financeiro — site responsivo de controle financeiro pessoal
**Autor:** Taylor Drescher
**Finalidade:** projeto acadêmico de faculdade
**Data:** novembro de 2026
**Ferramenta de IA utilizada:** assistente de programação opencode (modelo `big-pickle`), operando neste repositório

---

## 1. Objetivo deste relatório

Registrar de forma transparente **como a inteligência artificial participou da construção do projeto**, quais tarefas foram delegadas a ela, que tipo de orientação foi fornecida, como o resultado foi conferido e quais decisões continuaram sendo humanas. Este documento complementa o `README.md`, o `PROGRESSO.md` e o `TUTORIAL.md`.

---

## 2. Visão geral da colaboração

A IA atuou como uma **par de programação e revisora**: ela escreveu código, textos didáticos e testes, explicou conceitos e apontou problemas; o autor definiu o escopo, escolheu as funcionalidades, acompanhou cada etapa, executou os testes e decidiu o que entraria na versão final.

A colaboração seguiu o mesmo método do próprio projeto: **microetapas**. Em vez de pedir "crie o site inteiro", o trabalho foi conduzido em incrementos pequenos e verificáveis — estrutura → estilo → saldo → transações → categorias → resumo → CSV → login → metas → datas → edição/exclusão → desfazer → exportação → acabamento.

### Princípios adotados

- **Humano decide, IA executa e explica:** o autor escolheu o tema, o público (iniciantes), o visual (dark + laranja), a arquitetura (multi-página, sem frameworks) e o limite de escopo.
- **Uma microetapa por vez:** cada pedido produzia uma mudança pequena, seguida de explicação e teste manual.
- **Explicação antes de código):** sempre que um conceito novo aparecia (localStorage, JSON, Blob, BOM, grupos de datas), a IA explicava em português simples antes de mostrar o código.
- **Memória persistente:** o `PROGRESSO.md` funcionou como "memória" da IA entre sessões; a cada retomada, ela lia esse arquivo para continuar exatamente do ponto parado.

---

## 3. Etapas conduzidas com apoio da IA

| Etapa | O que foi pedido à IA | Resultado entregue |
|---|---|---|
| Planejamento | Definir tecnologias e arquitetura para um projeto acadêmico simples | HTML + CSS + JS puro + localStorage; páginas separadas (`index`, `cadastro`, `login`, `app`) |
| Fase 1 | Criar estrutura, título, cabeçalho, CSS responsivo e exibir saldo | `app.html`, `style.css`, primeira versão do `app.js` |
| Fase 2 | Formulários de receita/despesa, validação, persistência e extrato | Array `transacoes`, JSON no localStorage, funções `registrarTransacao`/`atualizarTela` |
| Fase 3–4 | Categorias, tipo da transação, resumo e gastos por categoria | `ehDespesa`, `calcularTotaisCategoria`, cores verde/vermelho |
| Fase 5 | Importação de CSV e Open Finance simulado | `importarCSV`, `FileReader`, bancos fictícios com consentimento |
| Fase 6 | Landing, cadastro, login, sessão e dados por usuário | `auth.js`, `cadastro.*`, `login.*`, `index.html`, `entrar.css`, `landing.js` |
| Fase 7 | Metas de gasto por categoria | `cf_<email>_metas`, barras de progresso e estados de alerta |
| Fase 8 | Datas no formato ISO e filtro por mês | `hojeISO`, `dataValida`, `formatarMes`, `transacoesDoPeriodo`, migração de registros antigos |
| Fase 9 | Editar e excluir transações | ids estáveis, modo de edição nos formulários, `splice`, confirmação |
| Fase 10 | Desfazer exclusão | aviso temporário de 6 s, snapshot `{ transacao, indice }`, `setTimeout`/`clearTimeout` |
| Fase 11 | Exportar relatório CSV | `escaparCSV`, `dividirLinhaCSV`, BOM UTF-8, `Blob` + link de download |
| Acabamento | Auditar e polir para apresentação | correções de acessibilidade, validação de cadastro, textos da landing, foco visível, ícones, contraste |

---

## 4. Exemplos de instruções fornecidas à IA

As solicitações foram feitas em linguagem natural, em português, no estilo abaixo:

- "Crie a estrutura de arquivos e monte a base do HTML."
- "Aplique o visual dark + laranja e explique o que cada cor faz."
- "Faça o saldo aparecer depois de atualizar a página e salve no localStorage."
- "As datas estão dando erro de fuso horário; use texto no formato AAAA-MM-DD."
- "A transação excluída precisa voltar para a mesma posição por 6 segundos."
- "Exporte um CSV no mesmo formato da importação e garanta que dê para importar de volta."
- "Leia todos os documentos da pasta e siga o projeto de onde paramos."
- "Deixe tudo zero bala, comite tudo e faça um relatório de IA de como foi feito o trabalho."

Cada instrução foi respondida com: (1) explicação do conceito, (2) código, (3) onde colar no arquivo, (4) teste sugerido e (5) atualização da documentação.

---

## 5. O que a IA fez concretamente

### 5.1 Código

- Gerou integralmente os arquivos do projeto, respeitando o estilo já existente (variáveis `var`, funções nomeadas, `getElementById`, sem frameworks).
- Refatorou repetições em funções auxiliares (`formatarDinheiro`, `ehDespesa`, `registrarTransacao`, `atualizarTela`, `lerJSON`, `linhaCSV`).
- Implementou migrações de dados antigos: transações sem data recebem a data de hoje; transações sem id recebem um id estável.
- Criou validações: valor maior que zero, data válida, descrição obrigatória, senha com no mínimo 8 caracteres, confirmação de senha, e-mail com formato válido e único.
- Ajustou a importação e exportação de CSV para serem simétricas, inclusive com descrições contendo vírgulas e aspas.
- Corrigiu a mensagem de exclusão para não contradizer o botão **Desfazer**.
- Evitou duplicação de movimentações ao sincronizar o mesmo banco simulado duas vezes na mesma sessão.

### 5.2 Documentação e ensino

- Escreveu o `TUTORIAL.md` (ebook completo, 11 fases) e a versão imprimível `ebook.html`, com objetivo → código → explicação → teste → lição em cada microetapa.
- Gerou `TUTORIAL.pdf` a partir do `ebook.html` usando o navegador em modo impressão (Chrome headless, `--print-to-pdf`).
- Manteve `PROGRESSO.md` como memória do projeto: decisões, fases, conceitos ensinados, bugs corrigidos e próxima microetapa.
- Atualizou `README.md` e a landing para refletirem apenas funcionalidades realmente implementadas.

### 5.3 Testes e verificação

A IA executou e sugeriu as seguintes verificações:

- `node --check` em todos os arquivos `.js` (sintaxe válida).
- Teste de integração com um DOM simulado em Node: cadastro de sessão, gravação de transações, exportação e reimportação do CSV.
- Verificação de BOM UTF-8 (bytes `EF BB BF`), escaping de aspas (`""`), ordenação por data e mensagem de status.
- Teste de período vazio (nenhuma transação para exportar).
- Conferência automática de que todos os `getElementById` do `app.js` possuem um `id` correspondente no `app.html` (43 ids, nenhum faltando).
- Auditoria final de HTML/CSS/JS e documentação, com correções priorizadas.

---

## 6. Problemas que a IA ajudou a diagnosticar

| Problema | Causa | Correção |
|---|---|---|
| Saldo não aparecia após F5 | Faltava chamar a função que desenha o saldo na carga | `atualizarTela()` no fim do `app.js` |
| Transação sem valor entrava no extrato | `Number("")` retorna 0 | Validação `valor <= 0` com aviso |
| "Gastos por categoria" mostrava `undefined` | Registros antigos/CSV sem categoria | Fallback `transacao.categoria || "Outros"` |
| Acentos corrompidos (`SalÃ¡rio`, `â€”`) | UTF-8 lido como Windows-1252 | Strings reescritas em UTF-8 e BOM tratado no CSV |
| Data mudava de dia | Uso de `toISOString()` (UTC) | Datas como texto local com `getFullYear/getMonth/getDate` |
| Índice errado ao editar/excluir | Extrato filtrado e ordenado | Id estável por transação |
| CSV exportado com vírgula quebrava na importação | `split(",")` simples | `dividirLinhaCSV` com aspas e `""` |
| Confirmação dizia que não dava para desfazer | Texto da Fase 9 ficou desatualizado na Fase 10 | Mensagem corrigida para "pode desfazer nos próximos 6 segundos" |
| Menu mobile travava ao ampliar a janela | Overlay não era fechado no `resize` | Fechar com `Esc` e em telas > 760 px |

---

## 7. Decisões que continuaram humanas

- O tema, o nome do projeto, o público iniciante e o tom didático.
- A escolha de **não** usar frameworks, servidor, banco de dados ou Open Finance real (o real exigiria registro no Banco Central, certificados e LGPD).
- A decisão de manter autenticação e banco como **simulações** explicitamente avisadas na interface.
- O limite de escopo: recursos como metas diferentes por mês, transações recorrentes, gráficos e assistente IA ficaram como roadmap conceitual, fora da entrega.
- A aprovação de cada fase e a decisão de encerrar o projeto na Fase 11.

---

## 8. Limitações conhecidas (deixadas explícitas)

- **Login é simulado:** usuários e senhas ficam no `localStorage`, com hash simples. Não é seguro para dados reais.
- **Dados são locais:** limpar os dados do navegador apaga as transações; não há backup em nuvem.
- **Open Finance é fictício:** nenhuma conexão bancária real é feita.
- **Metas são recorrentes:** o mesmo limite vale para todos os meses; metas distintas por mês ficaram para o roadmap.
- **Sem servidor:** o site funciona abrindo os arquivos localmente ou em hospedagem estática.

---

## 9. Como verificar o resultado (roteiro para o professor)

1. Abra `index.html` no navegador (ou com Live Server no VS Code).
2. Clique em **Começar grátis**, crie uma conta com senha de 8+ caracteres e confirmação.
3. Entre no app; adicione uma receita e uma despesa com datas de novembro de 2026.
4. Use o filtro de período e observe resumo, extrato, categorias e metas mudando juntos.
5. No extrato, teste **Editar**, **Excluir** e **Desfazer** (aviso de 6 segundos).
6. Use **Exportar CSV**, abra o arquivo gerado e importe esse mesmo arquivo em **Importar extrato**.
7. Teste **Open Finance (simulado)** com consentimento; ao tentar sincronizar o mesmo banco de novo, o app avisa que já foi feito nesta sessão.
8. Consulte `TUTORIAL.pdf` para ver toda a explicação didática passo a passo e este `RELATORIO_IA.pdf` para a colaboração com IA.

---

## 10. Consideração final

A IA foi usada como **ferramenta de aceleração e ensino**, não como substituto do entendimento. Todo o código foi lido, testado e aprovado pelo autor antes de entrar no repositório. O resultado é um projeto pequeno, porém completo, coerente e documentado — adequado para demonstrar, em uma apresentação acadêmica, tanto a implementação quanto o processo de aprendizado auxiliado por inteligência artificial.
