document.getElementById("form-login").addEventListener("submit", function (evento) {
  evento.preventDefault();

  var email = document.getElementById("email").value.trim().toLowerCase();
  var senha = document.getElementById("senha").value;

  if (email === "" || senha === "") {
    mensagemAuth("Preencha o email e a senha.");
    return;
  }

  var usuarios = carregarUsuarios();
  var encontrado = null;

  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].email === email) {
      encontrado = usuarios[i];
    }
  }

  if (!encontrado) {
    mensagemAuth("Email ou senha inválidos.");
    return;
  }

  if (!criptografiaDisponivel()) {
    mensagemAuth("Seu navegador não permite conferir a senha. Abra o site por http://localhost ou https.");
    return;
  }

  var botao = evento.submitter;
  if (botao) botao.disabled = true;

  conferirSenha(encontrado, senha).then(function (confere) {
    if (!confere) {
      if (botao) botao.disabled = false;
      mensagemAuth("Email ou senha inválidos.");
      return;
    }

    // Conta criada no formato antigo? Aproveita o login para proteger a senha.
    var conversao = Promise.resolve();
    if (typeof encontrado.senha === "string") {
      conversao = protegerSenha(senha).then(function (senhaProtegida) {
        encontrado.senha = senhaProtegida;
        atualizarUsuario(encontrado);
      });
    }

    conversao.then(function () {
      definirSessao(email);
      mensagemAuth("Login realizado! Abrindo o app...");
      window.location.href = "app.html";
    });
  });
});
