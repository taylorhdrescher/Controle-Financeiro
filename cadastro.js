document.getElementById("form-cadastro").addEventListener("submit", function (evento) {
  evento.preventDefault();

  var nome = document.getElementById("nome").value.trim();
  var email = document.getElementById("email").value.trim().toLowerCase();
  var senha = document.getElementById("senha").value;
  var confirmacao = document.getElementById("confirmar-senha").value;

  if (nome === "" || email === "") {
    mensagemAuth("Preencha o nome e o email.");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    mensagemAuth("Digite um email válido, como nome@email.com.");
    return;
  }

  if (senha.length < 8) {
    mensagemAuth("A senha precisa ter pelo menos 8 caracteres.");
    return;
  }

  if (senha !== confirmacao) {
    mensagemAuth("As senhas não coincidem.");
    return;
  }

  if (existeEmail(email)) {
    mensagemAuth("Este email já está cadastrado.");
    return;
  }

  var usuarios = carregarUsuarios();
  usuarios.push({ nome: nome, email: email, senha: hashSenha(senha) });
  salvarUsuarios(usuarios);

  mensagemAuth("Conta criada! Redirecionando para o login...");
  window.location.href = "login.html";
});
