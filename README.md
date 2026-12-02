# Acervo — Gestão de TCCs

Frontend acadêmico em **Preact 11 + Vite + JavaScript**, integrado ao backend Django REST Framework fornecido pelo professor.

Esta é uma entrega parcial deliberada: o fluxo principal está implementado e as telas mais simples ficaram para o outro integrante. A divisão é uma estimativa próxima de dois terços do esforço de desenvolvimento, não uma medição de nota ou quantidade de telas.

## O que funciona

- Listagem e busca de TCCs por título, resumo, palavras-chave, aluno ou orientador, com busca sem distinção de acentos.
- Filtro por status e exibição dos nomes dos relacionamentos.
- Detalhes do trabalho, autoria, orientação e banca.
- Cadastro de TCC usando `FormData`, com todos os campos obrigatórios da API.
- Upload opcional de PDF com verificação de extensão, tipo e assinatura inicial.
- Acesso ao documento enviado pela URL retornada pela API.
- Alteração de status por `PATCH`, com confirmação ou erro na tela.
- Listagem e busca de alunos, pronta como exemplo para o restante do grupo.
- Layout responsivo, navegação, estados de carregamento, listas vazias, falhas e registros inexistentes.

## O que falta

Professores, cursos, departamentos, unidades acadêmicas e dashboard têm rotas e telas provisórias. Os dados dessas telas ainda não são exibidos. O componente de gráfico e o método de consulta às estatísticas já estão disponíveis.

**Para continuar, leia [docs/CONTINUACAO.md](docs/CONTINUACAO.md).** O roteiro indica os arquivos exatos, exemplos reutilizáveis e critérios para finalizar cada tarefa.

## Executar

Requisitos: Node.js `20.19+` da linha 20 ou `22.12+`, npm e Python `3.12+` compatível com Django 6. Recomenda-se Node.js 22.12 ou superior e Python 3.13.

Abra dois terminais na pasta deste projeto.

### Backend — terminal 1

No PowerShell, para preparar um ambiente Python local:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
.\.venv\Scripts\python.exe backend\manage.py migrate
```

Para preencher um banco de desenvolvimento com os exemplos do professor:

```powershell
.\.venv\Scripts\python.exe backend\load.py
```

**`load.py` apaga os registros existentes antes de inserir exemplos. Execute apenas na preparação de um banco de desenvolvimento descartável. Não o execute para iniciar o sistema no dia a dia.**

Para iniciar:

```powershell
.\.venv\Scripts\python.exe backend\manage.py runserver 127.0.0.1:8000
```

### Frontend — terminal 2

```powershell
cd frontend
npm install
npm run dev
```

Abra `http://127.0.0.1:5173/`. O frontend consulta `http://127.0.0.1:8000/api/` por padrão.

Para usar outro endereço, copie `frontend/.env.example` para `frontend/.env`, altere `VITE_API_URL` e reinicie o Vite. A URL deve incluir o protocolo e o caminho `/api/`. Em outra máquina, `127.0.0.1` sempre aponta para a própria máquina.

### Verificar o frontend

Na pasta `frontend`:

```powershell
npm test
npm run build
npm run format:check
```

`npm run format` aplica a formatação. `npm run preview` serve o build compilado para conferência; o backend precisa continuar em execução.

## Organização

```text
backend/                  Backend do professor, com licença original
docs/
  CONTRATO_API.md         Campos e comportamento verificados na API
  CONTINUACAO.md          Tarefas deixadas para o outro integrante
  VALIDACAO.md            Conferências realizadas e roteiro manual
frontend/
  src/
    api/                  Requisições HTTP e serviços
    components/           Componentes visuais reutilizáveis
    hooks/                Carregamento e cancelamento de consultas
    lib/                  Opções, validação e transformação de dados
    pages/                Telas e pontos de continuação
    App.jsx               Rotas
    styles.css            Estilos compartilhados e responsividade
  tests/                  Testes de contrato HTTP e validação
```

A interface usa Preact diretamente, sem dependência de React, biblioteca de componentes, estado global ou biblioteca de gráficos. A busca é local sobre as listas retornadas pelo backend atual, que não possui paginação. Essa escolha simplifica as telas restantes; uma API paginada exigiria adaptar as consultas.

## Limites conhecidos

- O backend aceita apenas os semestres declarados no modelo, até `2026/1`.
- O upload de PDF é opcional no modelo e na interface. A validação do frontend é uma verificação inicial de uso, não uma validação completa do conteúdo no servidor.
- Não foram criadas regras adicionais para a composição da banca ou para transições de status.
- As cinco telas pendentes precisam ser concluídas antes da entrega final do trabalho.

## Origem e entrega

Backend: [ufla-prog-web/projeto-gestao-tccs](https://github.com/ufla-prog-web/projeto-gestao-tccs), commit `d4d81fb3475873b6cb202866a2af6338a5a8456c`. Os arquivos de código do backend foram preservados.

Repositório do grupo: [Trabalho Prático — Implementação Front-end com Tecnologia Livre](https://github.com/mattheus-jordany/Trabalho-Pr-tico-Implementa-o-Front-end-com-Tecnologia-Livre).

O `.gitignore` mantém banco, PDFs enviados, dependências, caches e ferramentas temporárias fora do Git. Ao clonar, prepare os ambientes e o banco conforme as instruções acima. Preserve a licença em `backend/LICENSE`.

A publicação do código no GitHub não substitui o envio do link no Campus Virtual.
