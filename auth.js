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

// ---------------------------------------------------------------
// Senhas
//
// Nunca guardamos a senha em si: guardamos uma "impressão digital"
// dela, calculada com o PBKDF2 (padrão do navegador, via Web Crypto).
// - O "sal" é um valor aleatório por usuário: duas pessoas com a mesma
//   senha ficam com impressões digitais diferentes.
// - As 210 mil repetições deixam o cálculo lento de propósito, o que
//   torna inviável testar milhões de senhas por segundo.
// ---------------------------------------------------------------
var ITERACOES_SENHA = 210000;

function bytesParaHex(bytes) {
  var hex = "";

  for (var i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }

  return hex;
}

function hexParaBytes(hex) {
  var bytes = new Uint8Array(hex.length / 2);

  for (var i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }

  return bytes;
}

function derivarSenha(senha, salHex, iteracoes) {
  var codificador = new TextEncoder();

  return crypto.subtle
    .importKey("raw", codificador.encode(senha), "PBKDF2", false, ["deriveBits"])
    .then(function (chave) {
      return crypto.subtle.deriveBits(
        { name: "PBKDF2", hash: "SHA-256", salt: hexParaBytes(salHex), iterations: iteracoes },
        chave,
        256
      );
    })
    .then(function (bits) {
      return bytesParaHex(new Uint8Array(bits));
    });
}

// Gera o registro que vai para o localStorage no lugar da senha.
function protegerSenha(senha) {
  var sal = new Uint8Array(16);
  crypto.getRandomValues(sal);
  var salHex = bytesParaHex(sal);

  return derivarSenha(senha, salHex, ITERACOES_SENHA).then(function (hash) {
    return { algoritmo: "pbkdf2-sha256", iteracoes: ITERACOES_SENHA, sal: salHex, hash: hash };
  });
}

// Formato antigo (versões anteriores do projeto). Fica só para quem já
// tinha conta conseguir entrar; no primeiro login, a senha é convertida.
function hashSenhaAntigo(senha) {
  var hash = 0;

  for (var i = 0; i < senha.length; i++) {
    hash = (hash * 31 + senha.charCodeAt(i)) | 0;
  }

  return "h" + Math.abs(hash);
}

// Responde (com uma Promise) se a senha digitada confere com a salva.
function conferirSenha(usuario, senha) {
  if (typeof usuario.senha === "string") {
    return Promise.resolve(usuario.senha === hashSenhaAntigo(senha));
  }

  var salva = usuario.senha;

  return derivarSenha(senha, salva.sal, salva.iteracoes).then(function (hash) {
    return hash === salva.hash;
  });
}

function criptografiaDisponivel() {
  return Boolean(window.crypto && window.crypto.subtle);
}

function atualizarUsuario(usuarioAtualizado) {
  var usuarios = carregarUsuarios();

  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].email === usuarioAtualizado.email) {
      usuarios[i] = usuarioAtualizado;
    }
  }

  salvarUsuarios(usuarios);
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
