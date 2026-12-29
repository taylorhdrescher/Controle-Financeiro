// Guarda e carrega os dados de cada usuário no localStorage.
//
// Cada pessoa tem as próprias chaves (cf_<email>_...), então duas contas
// no mesmo navegador não veem os dados uma da outra.

import {
  normalizarTransacao,
  gerarLancamentosRecorrentes,
  mesDe,
  somarMeses,
  hojeISO,
} from "./financas.js";

function lerJSON(chave, padrao) {
  try {
    const valor = JSON.parse(localStorage.getItem(chave));
    return valor ?? padrao;
  } catch {
    return padrao;
  }
}

export function criarArmazem(email, hoje = hojeISO()) {
  const prefixo = `cf_${email}_`;
  const chave = (nome) => prefixo + nome;

  const estado = {
    transacoes: [],
    recorrencias: [],
    orcamentos: {},
  };

  function salvar() {
    try {
      localStorage.setItem(chave("transacoes"), JSON.stringify(estado.transacoes));
      localStorage.setItem(chave("recorrencias"), JSON.stringify(estado.recorrencias));
      localStorage.setItem(chave("metas"), JSON.stringify(estado.orcamentos));
      return true;
    } catch {
      // Navegador cheio ou em modo restrito: o app continua funcionando
      // nesta aba, só não consegue guardar.
      return false;
    }
  }

  function carregar() {
    const brutas = lerJSON(chave("transacoes"), []);
    estado.transacoes = (Array.isArray(brutas) ? brutas : [])
      .map((t) => normalizarTransacao(t, hoje))
      .filter(Boolean);
    const recorrencias = lerJSON(chave("recorrencias"), []);
    estado.recorrencias = Array.isArray(recorrencias) ? recorrencias : [];
    const orcamentos = lerJSON(chave("metas"), {});
    estado.orcamentos = orcamentos && typeof orcamentos === "object" && !Array.isArray(orcamentos) ? orcamentos : {};

    // Versões antigas guardavam o saldo separado e ele podia ficar
    // diferente da soma das transações. Agora o saldo é sempre calculado.
    localStorage.removeItem(chave("saldo"));

    gerarRecorrentes();
    salvar();
  }

  // Cria os lançamentos das contas fixas que ainda faltam.
  function gerarRecorrentes() {
    // Gera até o mês que vem: as contas do próximo mês já aparecem como
    // agendadas e entram na previsão.
    const novos = gerarLancamentosRecorrentes(estado.recorrencias, estado.transacoes, somarMeses(mesDe(hoje), 1));
    estado.transacoes.push(...novos);
    return novos.length;
  }

  return { estado, carregar, salvar, gerarRecorrentes };
}
