import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, createApiClient } from '../src/api/client.js';

test('cadastro preserva FormData e deixa o navegador definir o boundary multipart', async () => {
  let received;
  const api = createApiClient('http://localhost:8000/api', async (url, options) => {
    received = { url: String(url), ...options };
    return Response.json({ id: 7 }, { status: 201 });
  });
  const body = new FormData();
  body.append('arquivo', new File(['%PDF-1.4\n'], 'trabalho.pdf', { type: 'application/pdf' }));
  assert.deepEqual(await api.createTcc(body), { id: 7 });
  assert.equal(received.url, 'http://localhost:8000/api/tccs/');
  assert.equal(received.method, 'POST');
  assert.equal(received.body, body);
  assert.equal(received.headers['Content-Type'], undefined);
});

test('alteração de status envia somente o campo de status por PATCH', async () => {
  const api = createApiClient('http://localhost:8000/api/', async (url, options) => {
    assert.equal(String(url), 'http://localhost:8000/api/tccs/4/');
    assert.equal(options.method, 'PATCH');
    assert.equal(options.headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(options.body), { status: '2' });
    return Response.json({ id: 4, status: '2' });
  });
  assert.equal((await api.updateStatus(4, '2')).status, '2');
});

test('erros de validação do DRF conservam as mensagens de cada campo', async () => {
  const api = createApiClient('http://localhost:8000/api/', async () =>
    Response.json(
      {
        titulo: ['Este campo é obrigatório.'],
        aluno: ['Chave primária inválida.'],
      },
      { status: 400 },
    ),
  );
  await assert.rejects(api.createTcc(new FormData()), (error) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.status, 400);
    assert.equal(error.fields.titulo, 'Este campo é obrigatório.');
    assert.equal(error.fields.aluno, 'Chave primária inválida.');
    return true;
  });
});

test('falha de conexão é um erro e não uma listagem vazia', async () => {
  const api = createApiClient('http://localhost:8000/api/', async () => {
    throw new TypeError('Failed to fetch');
  });
  await assert.rejects(
    api.list('tccs'),
    (error) => error.status === 0 && /conectar/.test(error.message),
  );
});

test('cancelamento de consulta mantém AbortError', async () => {
  const api = createApiClient('http://localhost:8000/api/', async () => {
    throw new DOMException('Aborted', 'AbortError');
  });
  await assert.rejects(api.list('tccs'), { name: 'AbortError' });
});

test('respostas HTML não são interpretadas como registros', async () => {
  const api = createApiClient(
    'http://localhost:8000/api/',
    async () => new Response('<html>Erro</html>', { status: 500 }),
  );
  await assert.rejects(api.list('tccs'), /resposta inesperada/);
});

test('links de arquivos resolvem caminhos da API e rejeitam protocolos executáveis', () => {
  const api = createApiClient('http://localhost:8000/api/');
  assert.equal(api.fileUrl('/media/tccs/teste.pdf'), 'http://localhost:8000/media/tccs/teste.pdf');
  assert.equal(api.fileUrl('javascript:alert(1)'), null);
  assert.equal(api.fileUrl(null), null);
});

test('cadastro e edição de entidades usam JSON em POST e PATCH', async () => {
  const calls = [];
  const api = createApiClient('http://localhost:8000/api/', async (url, options) => {
    calls.push({ url: String(url), ...options });
    return Response.json({ id: 3 }, { status: 201 });
  });
  await api.create('professores', { nome: 'Ana', departamento: '2' });
  await api.update('professores', 3, { nome: 'Ana Maria' });
  assert.equal(calls[0].url, 'http://localhost:8000/api/professores/');
  assert.equal(calls[0].method, 'POST');
  assert.deepEqual(JSON.parse(calls[0].body), { nome: 'Ana', departamento: '2' });
  assert.equal(calls[1].url, 'http://localhost:8000/api/professores/3/');
  assert.equal(calls[1].method, 'PATCH');
  assert.equal(calls[1].headers['Content-Type'], 'application/json');
});
