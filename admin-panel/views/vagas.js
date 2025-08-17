<!DOCTYPE html>
<html>
<head>
  <title>Vagas | ALICE Admin</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
</head>
<body class="p-4">
  <h2 class="mb-4">📋 Lista de Vagas Publicadas</h2>

  <table class="table table-hover">
    <thead class="table-dark">
      <tr>
        <th>Descrição</th>
        <th>Cidade</th>
        <th>Bairro</th>
        <th>Data</th>
        <th>Valor</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      <% vagas.forEach(v => { %>
        <tr>
          <td><%= v.descricao %></td>
          <td><%= v.cidade %></td>
          <td><%= v.bairro %></td>
          <td><%= v.data_servico.toLocaleDateString('pt-BR') %></td>
          <td><%= v.valor %></td>
          <td><%= v.status === 'aberta' ? '🟢 Aberta' : '🔴 Fechada' %></td>
        </tr>
      <% }) %>
    </tbody>
  </table>

  <a href="/admin" class="btn btn-secondary mt-4">⬅ Voltar</a>
</body>
</html>
