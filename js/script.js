/* =====================================================
   BIBLIOTECA ONLINE
   1. Catálogo: busca e filtro por categoria
   2. Formulário: validação do empréstimo
   3. Botão "Voltar ao topo"
   4. Início: liga cada parte na página certa
   ===================================================== */


/* ---------- 1. CATÁLOGO ---------- */

// Guarda a categoria escolhida nos botões. Começa mostrando todas.
let categoriaAtual = "todas";

// Deixa o texto em minúsculas e sem acentos.
// Assim "JOSÉ", "José" e "jose" são tratados como iguais.
function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")                  // separa a letra do acento: "é" vira "e" + "´"
    .replace(/[̀-ͯ]/g, "")   // apaga os acentos
    .trim();                           // tira espaços do começo e do fim
}

// Mostra só os livros que combinam com a busca E com a categoria.
function filtrarLivros() {
  const textoBusca = normalizarTexto(document.getElementById("busca").value);
  const livros = document.querySelectorAll("#lista-livros .livro");
  let quantidadeVisivel = 0;

  livros.forEach(function (livro) {
    const titulo = normalizarTexto(livro.querySelector(".livro-titulo").textContent);
    const autor = normalizarTexto(livro.querySelector(".livro-autor").textContent);

    const combinaBusca = titulo.includes(textoBusca) || autor.includes(textoBusca);
    const combinaCategoria =
      categoriaAtual === "todas" || livro.dataset.categoria === categoriaAtual;

    const deveAparecer = combinaBusca && combinaCategoria;

    // toggle com segundo valor: true coloca a classe, false tira
    livro.classList.toggle("escondido", !deveAparecer);

    if (deveAparecer) {
      quantidadeVisivel++;
    }
  });

  // A mensagem só aparece quando nenhum livro está visível
  document
    .getElementById("sem-resultado")
    .classList.toggle("escondido", quantidadeVisivel > 0);
}

// Roda quando um botão de categoria é clicado.
function selecionarCategoria(botaoClicado) {
  categoriaAtual = botaoClicado.dataset.filtro;

  // Marca o botão clicado e desmarca os outros
  document.querySelectorAll(".filtro").forEach(function (botao) {
    botao.setAttribute("aria-pressed", botao === botaoClicado);
  });

  filtrarLivros();
}

function iniciarCatalogo() {
  // O evento "input" dispara a cada letra digitada
  document.getElementById("busca").addEventListener("input", filtrarLivros);

  document.querySelectorAll(".filtro").forEach(function (botao) {
    botao.addEventListener("click", function () {
      selecionarCategoria(botao);
    });
  });
}


/* ---------- 2. FORMULÁRIO ---------- */

// Escreve o erro no span embaixo do campo. Ex.: o campo "nome" usa o span "erro-nome".
function mostrarErro(campo, mensagem) {
  document.getElementById("erro-" + campo.id).textContent = mensagem;
  campo.classList.remove("campo-valido");
  campo.classList.add("campo-invalido");   // borda vermelha
  campo.setAttribute("aria-invalid", "true");
}

// Apaga o erro e tira a cor da borda: o campo volta ao normal.
function limparErro(campo) {
  document.getElementById("erro-" + campo.id).textContent = "";
  campo.classList.remove("campo-invalido", "campo-valido");
  campo.removeAttribute("aria-invalid");
}

// Apaga o erro e deixa a borda verde.
function marcarCampoValido(campo) {
  limparErro(campo);
  campo.classList.add("campo-valido");
}

// Confere o formato do e-mail: texto + @ + texto + ponto + texto, sem espaços.
function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Confere se a matrícula tem só números, do começo (^) ao fim ($).
function matriculaValida(matricula) {
  return /^\d+$/.test(matricula);
}

// Devolve a data de hoje no formato AAAA-MM-DD, o mesmo do input type="date".
// Não usamos toISOString() porque ela usa o horário mundial (UTC):
// à noite, no Brasil, ela já devolveria o dia de amanhã.
function obterDataDeHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0"); // janeiro é 0, por isso + 1
  const dia = String(hoje.getDate()).padStart(2, "0");
  return ano + "-" + mes + "-" + dia;
}

// No formato AAAA-MM-DD, comparar os textos dá o mesmo resultado que comparar as datas.
function dataNoPassado(data) {
  return data < obterDataDeHoje();
}

// Confere um campo e devolve a mensagem de erro, ou "" se estiver tudo certo.
function buscarErroDoCampo(campo) {
  const valor = campo.value.trim();

  if (campo.id === "nome" && valor === "") {
    return "Digite seu nome completo.";
  }

  if (campo.id === "matricula") {
    if (valor === "") return "Digite sua matrícula.";
    if (!matriculaValida(valor)) return "Use só números na matrícula.";
  }

  if (campo.id === "email") {
    if (valor === "") return "Digite seu e-mail.";
    if (!emailValido(valor)) return "Use o formato nome@exemplo.com.";
  }

  if (campo.id === "livro" && valor === "") {
    return "Escolha um livro da lista.";
  }

  if (campo.id === "data") {
    if (valor === "") return "Escolha a data de retirada.";
    if (dataNoPassado(valor)) return "Escolha a data de hoje ou uma data futura.";
  }

  return "";
}

// Confere todos os campos. Devolve true se o formulário inteiro estiver certo.
function validarFormulario(formulario) {
  const campos = formulario.querySelectorAll("input, select");
  let primeiroCampoComErro = null;

  campos.forEach(function (campo) {
    const mensagem = buscarErroDoCampo(campo);

    if (mensagem === "") {
      marcarCampoValido(campo);
    } else {
      mostrarErro(campo, mensagem);
      if (primeiroCampoComErro === null) {
        primeiroCampoComErro = campo;
      }
    }
  });

  // Leva o cursor até o primeiro campo que precisa de correção
  if (primeiroCampoComErro !== null) {
    primeiroCampoComErro.focus();
    return false;
  }

  return true;
}

// Mostra a mensagem de sucesso na própria página.
function mostrarSucesso(livro, data) {
  const mensagem = document.getElementById("mensagem-sucesso");
  const dataBrasileira = data.split("-").reverse().join("/"); // 2026-12-31 vira 31/12/2026

  mensagem.textContent =
    "Empréstimo pedido! Retire “" + livro + "” no dia " + dataBrasileira + ".";
  mensagem.classList.remove("escondido");
}

function esconderSucesso() {
  document.getElementById("mensagem-sucesso").classList.add("escondido");
}

// Roda quando o usuário envia o formulário.
function enviarFormulario(evento) {
  evento.preventDefault(); // impede a página de recarregar
  const formulario = evento.target;

  esconderSucesso();

  if (validarFormulario(formulario)) {
    // O site é estático: nada é enviado para um servidor, só mostramos a confirmação
    mostrarSucesso(formulario.livro.value, formulario.data.value);
    formulario.reset(); // limpa os campos
    formulario.querySelectorAll("input, select").forEach(limparErro); // tira as bordas verdes
  }
}

function iniciarFormulario() {
  const formulario = document.getElementById("form-emprestimo");
  formulario.addEventListener("submit", enviarFormulario);

  // A cada mudança, o erro do campo some. Se ele já estiver certo, a borda fica verde
  formulario.querySelectorAll("input, select").forEach(function (campo) {
    campo.addEventListener("input", function () {
      limparErro(campo);
      if (buscarErroDoCampo(campo) === "") {
        marcarCampoValido(campo);
      }
    });
  });
}


/* ---------- 3. BOTÃO "VOLTAR AO TOPO" ---------- */

// O botão só aparece depois de rolar 300px para baixo.
function atualizarBotaoTopo() {
  document
    .getElementById("botao-topo")
    .classList.toggle("escondido", window.scrollY < 300);
}

function voltarAoTopo() {
  window.scrollTo(0, 0); // a rolagem suave vem do scroll-behavior no CSS
}

function iniciarBotaoTopo() {
  document.getElementById("botao-topo").addEventListener("click", voltarAoTopo);
  window.addEventListener("scroll", atualizarBotaoTopo);
}


/* ---------- 4. INÍCIO ---------- */

// O mesmo arquivo é usado em todas as páginas. Por isso conferimos
// se o elemento existe antes de ligar cada parte, e assim não há erro no console.
iniciarBotaoTopo();

if (document.getElementById("lista-livros")) {
  iniciarCatalogo();
}

if (document.getElementById("form-emprestimo")) {
  iniciarFormulario();
}
