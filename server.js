const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const dbPath = path.join(__dirname, 'bancoDeDadosFalso.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function lerProdutos() {
  try {
    const dados = fs.readFileSync(dbPath, 'utf-8');
    const produtos = JSON.parse(dados);
    return Array.isArray(produtos) ? produtos : [];
  } catch (error) {
    return [];
  }
}

function salvarProdutos(produtos) {
  fs.writeFileSync(dbPath, JSON.stringify(produtos, null, 2));
}

app.get('/produtos', (req, res) => {
  const produtos = lerProdutos();
  res.json(produtos);
});

app.post('/produtos', (req, res) => {
  const { nome, preco, quantidade } = req.body;

  if (!nome || typeof nome !== 'string' || nome.trim() === '') {
    return res.status(400).json({ erro: 'O nome do produto é obrigatório.' });
  }

  const precoNumero = Number(preco);
  if (Number.isNaN(precoNumero) || precoNumero <= 0) {
    return res.status(400).json({ erro: 'O preço deve ser maior que zero.' });
  }

  const quantidadeNumero = Number(quantidade);
  if (Number.isNaN(quantidadeNumero) || quantidadeNumero < 0) {
    return res.status(400).json({ erro: 'A quantidade não pode ser negativa.' });
  }

  const produtos = lerProdutos();
  const ultimoId = produtos.length > 0 ? produtos[produtos.length - 1].id : 0;

  const novoProduto = {
    id: ultimoId + 1,
    nome: nome.trim(),
    preco: Number(precoNumero.toFixed(2)),
    quantidade: Number(quantidadeNumero),
  };

  produtos.push(novoProduto);
  salvarProdutos(produtos);

  res.status(201).json({ mensagem: 'Produto cadastrado com sucesso!', produto: novoProduto });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
