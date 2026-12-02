# Contrato da API

Verificado no código do [backend fornecido](https://github.com/ufla-prog-web/projeto-gestao-tccs), em `core/models.py`, `core/serializers.py`, `core/views.py` e `core/urls.py`.

Este documento registra o comportamento existente. O frontend usa Preact, conforme a escolha informada pelo grupo. A divisão está em `CONTINUACAO.md`.

## Execução e conexão

- Endereço local padrão: `http://127.0.0.1:8000/api/`.
- O backend usa Django 6.0.3, Django REST Framework e SQLite.
- O projeto fornecido já permite CORS e serve `/media/` no ambiente de desenvolvimento.
- O README dispensa login e controle de permissões.
- O contrato foi conferido no código e os fluxos principais foram exercitados com o Django real em desenvolvimento.

## Listagens

Os serializers retornam os campos do modelo. Relacionamentos são IDs, não objetos com nomes; o frontend precisa consultar as entidades relacionadas para exibir seus nomes.

| Recurso | Endpoint | Campos | Busca disponível no servidor |
| --- | --- | --- | --- |
| Unidades acadêmicas | `unidades-academicas/` | `id`, `nome`, `sigla` | Não configurada |
| Departamentos | `departamentos/` | `id`, `nome`, `sigla`, `unidade_academica` | Não configurada |
| Cursos | `cursos/` | `id`, `nome`, `sigla`, `codigo` | Não configurada |
| Alunos | `alunos/` | `id`, `nome`, `matricula`, `curso` | `?search=texto`, por nome e matrícula |
| Professores | `professores/` | `id`, `nome`, `departamento` | `?search=texto`, por nome |
| TCCs | `tccs/` | Campos descritos abaixo | `?search=texto`, por título e resumo |

Não há paginação configurada no backend fornecido. As listagens retornam arrays. Para cursos, departamentos e unidades acadêmicas, a busca deve ser feita no frontend, ou exigir uma mudança explícita no backend.

## Cadastro de TCC

Endpoint: `POST /api/tccs/`.

Usar `FormData` quando houver arquivo. O navegador deve definir o cabeçalho `Content-Type` com o boundary de multipart; não defini-lo manualmente.

| Campo | Obrigatoriedade no backend | Formato |
| --- | --- | --- |
| `titulo` | Obrigatório | Texto, até 255 caracteres |
| `resumo` | Obrigatório | Texto |
| `palavras_chave` | Obrigatório | Texto, até 255 caracteres |
| `tipo` | Obrigatório | Uma das opções abaixo |
| `idioma` | Obrigatório | `PT` ou `EN` |
| `aluno` | Obrigatório | ID de aluno |
| `orientador` | Obrigatório | ID de professor |
| `coorientador` | Opcional | ID de professor; pode ser omitido |
| `presidente` | Obrigatório | ID de professor |
| `primeiro_membro` | Obrigatório | ID de professor |
| `segundo_membro` | Obrigatório | ID de professor |
| `semestre_letivo_defesa` | Opcional | Opção aceita pelo modelo |
| `status` | Opcional; padrão `0` | Código de status |
| `arquivo` | Opcional no modelo | Arquivo; o trabalho exige oferecer upload de PDF |

Tipos aceitos: `MONOGRAFIA`, `RELATORIO_ESTAGIO`, `RELATORIO_TECNICO` e `ARTIGO`.

Semestres aceitos: primeiro e segundo semestres de 2020 a 2025 e apenas `2026/1`. O backend atual não aceita `2026/2`, embora seja uma data plausível. Não gerar opções além das declaradas no modelo sem alterar o contrato.

O modelo não exige membros distintos na banca nem estabelece transições de status. Essas regras não devem ser inventadas pelo frontend. A validação de PDF no frontend melhora o uso, mas o backend fornecido não valida extensão ou conteúdo do arquivo.

## Status e arquivos

Usar `PATCH /api/tccs/{id}/` com apenas o campo `status` evita reenviar todos os campos do cadastro.

| Código | Rótulo |
| --- | --- |
| `0` | Em Elaboração |
| `1` | Enviado |
| `2` | Aprovado |
| `3` | Reprovado |

As respostas de TCC incluem `status_display`, `tipo_display` e `idioma_display`, somente para leitura.

O campo `arquivo` da resposta fornece a URL para acesso ao documento; pode ser nulo. A interface deve tratar a ausência de arquivo e oferecer visualização ou download quando houver URL.

## Dashboard

Endpoint: `GET /api/tccs/estatisticas/`.

Retorna `total_geral` e os objetos de contagens `por_status`, `por_tipo`, `por_idioma`, `por_semestre`, `por_orientador`, `por_coorientador`, `por_curso`, `por_departamento` e `por_unidade_academica`.

Cada objeto associa rótulos a números. O frontend deve tratar objetos vazios. Os rótulos de status, tipo e idioma já vêm traduzidos pela API.

## Cuidados de desenvolvimento

- `load.py` apaga os registros das entidades antes de inserir os dados de exemplo. Executá-lo apenas em um banco de desenvolvimento que possa ser reinicializado.
- Erros HTTP 400 devem ser mostrados junto aos campos correspondentes sempre que a API retornar erros de validação.
- Falhas de conexão precisam ser diferenciadas de listagens vazias.
- Não substituir falhas da API por dados fictícios apresentados como reais.
