var CHAVE_USUARIOS = "cf_usuarios";
var CHAVE_SESSAO = "cf_sessao";

function carregarUsuarios() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_USUARIOS)) || [];
  } catch (erro) {
    return [];
  }
}

function salvarUsuarios(usuarios) {
  localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(usuarios));
}

function hashSenha(senha) {
  var hash = 0;

  for (var i = 0; i < senha.length; i++) {
    hash = (hash * 31 + senha.charCodeAt(i)) | 0;
  }

  return "h" + Math.abs(hash);
}

function existeEmail(email) {
  var usuarios = carregarUsuarios();

  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].email === email) {
      return true;
    }
  }

  return false;
}

function sessaoEmail() {
  return localStorage.getItem(CHAVE_SESSAO);
}

function usuarioAtual() {
  var email = sessaoEmail();
  var usuarios = carregarUsuarios();

  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].email === email) {
      return usuarios[i];
    }
  }

  return null;
}

function definirSessao(email) {
  localStorage.setItem(CHAVE_SESSAO, email);
}

function sair() {
  localStorage.removeItem(CHAVE_SESSAO);
  window.location.href = "index.html";
}

function mensagemAuth(texto) {
  var elemento = document.getElementById("mensagem-auth");

  if (elemento) {
    elemento.textContent = texto;
  }
}

function exigirLogin() {
  if (!sessaoEmail() || !usuarioAtual()) {
    window.location.href = "login.html";
  }
}
