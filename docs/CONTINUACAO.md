# Continuação para o outro integrante

## Divisão

A parte pronta concentra a estrutura, comunicação HTTP, validações, relacionamento de registros, formulário multipart, PDF, detalhes e alteração de status. As tarefas restantes reaproveitam componentes e consultas existentes.

Não é necessário reescrever o cadastro, o cliente HTTP ou o CSS para concluir a parte restante. As rotas já estão registradas em `frontend/src/App.jsx`.

| Ordem sugerida | Tarefa | Arquivo em `frontend/src/pages/` | Referência |
| --- | --- | --- | --- |
| 1 | Listagem e busca de cursos | `CursosPage.jsx` | `AlunosPage.jsx` |
| 2 | Listagem e busca de unidades | `UnidadesPage.jsx` | `AlunosPage.jsx` |
| 3 | Listagem e busca de professores | `ProfessoresPage.jsx` | Relacionamento usado em `AlunosPage.jsx` |
| 4 | Listagem e busca de departamentos | `DepartamentosPage.jsx` | Relacionamento usado em `AlunosPage.jsx` |
| 5 | Dashboard | `DashboardPage.jsx` | `useResource`, `ResourceState` e `BarChart` |
| 6 | Conferência e apresentação | `VALIDACAO.md` | Aplicação em execução |

## Padrão de listagem já implementado

Abra `AlunosPage.jsx`. Ele tem três partes pequenas:

1. Uma função `loadAlunos(signal)` busca os alunos e os cursos.
2. O array `columns` define as colunas da tabela.
3. O componente retorna `EntityList`, passando a função de carga, as colunas e os textos da busca.

`EntityList` já cuida de busca sem acentos, tabela, quantidade de resultados, carregamento, erro, botão de tentar novamente e estado vazio. A função passada em `load` deve ser declarada fora do componente e retornar um array de registros. Passe o `signal` para `api.list` como no exemplo.

Para cada página pendente, substitua o uso de `PendingPage` por `EntityList`. Mantenha o nome exportado do componente para não alterar as rotas.

### Cursos

- Consulte `api.list('cursos', { signal })`.
- Colunas: `nome`, `sigla`, `codigo`.
- A busca deve considerar os três campos.
- Não há relacionamento para resolver nessa tela.

### Unidades acadêmicas

- Consulte `api.list('unidades-academicas', { signal })`.
- Colunas: `nome`, `sigla`.
- A busca deve considerar os dois campos.

### Professores

- Busque `professores` e `departamentos` em paralelo com `Promise.all`.
- Crie um mapa de departamentos com `indexById`, importado de `../lib/tcc.js`.
- Para cada professor, acrescente uma propriedade `departamentoNome` usando `nameById(mapa, professor.departamento)`.
- Colunas: nome e nome do departamento.
- Busque pelos dois nomes. O exemplo de aluno e curso resolve exatamente o mesmo tipo de relacionamento.

### Departamentos

- Busque `departamentos` e `unidades-academicas` em paralelo.
- Resolva `departamento.unidade_academica` para o nome da unidade e acrescente `unidadeNome` ao registro da tela.
- Colunas: nome, sigla e unidade acadêmica.
- A busca deve considerar os três valores exibidos.

### Como saber se uma listagem ficou pronta

- Os dados exibidos vêm da API.
- As colunas usam rótulos compreensíveis, sem apresentar IDs no lugar dos nomes.
- A busca localiza pelo nome e por sigla, código ou matrícula quando aplicável.
- Uma busca inexistente mostra a mensagem de nenhum resultado.
- A tela continua utilizável em uma largura de 390 pixels.

## Dashboard

O cliente já oferece `api.getStatistics({ signal })`. O retorno contém `total_geral` e objetos como `por_status`, `por_tipo`, `por_curso` e `por_orientador`.

No arquivo `DashboardPage.jsx`:

1. Substitua a tela provisória por um componente que use `useResource`.
2. A função de carga deve chamar `api.getStatistics({ signal })`.
3. Use `PageHeader` para o título e `ResourceState` para carregamento e falhas.
4. Renderize os dados somente quando `resource.data` existir.
5. Mostre `resource.data.total_geral` em um painel.
6. Use `BarChart` para pelo menos a distribuição por status e outra distribuição relevante, por exemplo curso ou orientador.

O gráfico já recebe o objeto exatamente no formato retornado pela API:

```jsx
<BarChart title="Trabalhos por status" data={resource.data.por_status} />
```

Ele apresenta rótulos, valores e barras proporcionais e trata objetos vazios. Use `class="stats-grid"` no contêiner dos gráficos para aproveitar o layout responsivo existente. Não precisa instalar uma biblioteca de gráficos.

Critérios para terminar:

- O total exibido corresponde a `total_geral`.
- Os gráficos usam contagens reais, sem valores fixos.
- O dashboard trata carregamento, erro e ausência de dados.
- Ao sair da tela e voltar depois de alterar um status, os dados são consultados novamente.

## Convenções

- Componentes em PascalCase; funções e variáveis em camelCase.
- Texto da interface em português.
- Requisições passam pelo cliente em `api/`.
- Relacionamentos são IDs na API e nomes na interface.
- Comentários apenas quando explicarem uma decisão que o código não deixa clara.
- Use `npm run format` depois de editar e execute `npm test` e `npm run build`.
- Atualize a lista de pendências no README conforme finalizar cada tela.

## Preparar a apresentação

Os dois integrantes precisam compreender o projeto. Uma divisão simples é demonstrar primeiro o cadastro, o PDF e a mudança de status, e depois as listagens e o dashboard. Expliquem como `useResource` carrega dados, como os IDs viram nomes e por que o upload usa `FormData`.

A parte deixada para continuação é trabalho real do projeto: conclua as telas, confira o comportamento e registre as próprias alterações no Git.
