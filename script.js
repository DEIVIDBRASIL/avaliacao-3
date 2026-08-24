const form = document.getElementById('produtoForm');
const tbodyProdutos = document.getElementById('tbodyProdutos');
const mensagem = document.getElementById('mensagem');

const formatarMoeda = (valor) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor);

async function buscarProdutos() {
  try {
    const resposta = await fetch('/produtos');

    if (!resposta.ok) {
      throw new Error('Não foi possível carregar os produtos.');
    }

    const produtos = await resposta.json();
    tbodyProdutos.innerHTML = '';

    produtos.forEach((produto) => {
      const linha = document.createElement('tr');
      linha.innerHTML = `
        <td>${produto.id}</td>
        <td>${produto.nome}</td>
        <td>${formatarMoeda(produto.preco)}</td>
        <td>${produto.quantidade}</td>
      `;
      tbodyProdutos.appendChild(linha);
    });
  } catch (erro) {
    mostrarMensagem(erro.message, 'error');
  }
}

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = `mensagem ${tipo}`;
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const nome = document.getElementById('nome').value.trim();
  const preco = Number(document.getElementById('preco').value);
  const quantidade = Number(document.getElementById('quantidade').value);

  if (!nome) {
    mostrarMensagem('O nome do produto não pode ficar vazio.', 'error');
    return;
  }

  try {
    const resposta = await fetch('/produtos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ nome, preco, quantidade }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Erro ao cadastrar produto.');
    }

    mostrarMensagem('Produto cadastrado com sucesso!', 'success');
    form.reset();
    await buscarProdutos();
  } catch (erro) {
    mostrarMensagem(erro.message, 'error');
  }
});

buscarProdutos();
