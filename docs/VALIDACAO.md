# Validação

## Conferências desta entrega parcial

O backend Django fornecido foi executado localmente com banco SQLite novo e os dados de exemplo do professor. Os testes de navegador usaram o Chrome em modo headless com a interface e a API reais, nas larguras de 1440 e 390 pixels. Foram inspecionadas capturas da lista, dos detalhes e do formulário.

- `manage.py check`: sem problemas apontados.
- Migrações: aplicadas com sucesso.
- `npm test`: 11 testes passaram.
- `npm run build`: build de produção gerado.
- Busca e limpeza de filtros: verificadas sobre os 100 TCCs de exemplo.
- Filtro por status: conferido na tabela.
- Cadastro vazio: mostrou erros junto aos campos obrigatórios.
- Arquivo de texto renomeado para PDF: rejeitado.
- Cadastro com PDF: realizado pela interface, salvo no Django e aberto pela URL retornada.
- Arquivo recebido: conteúdo comparado com o arquivo enviado.
- Alteração de status: feita pela interface e confirmada em nova consulta ao Django.
- Alunos: listagem e busca por texto sem acentos verificadas.
- Telas pendentes: exibem o estado provisório, sem simular dados.
- Navegação em celular: abertura do menu e troca de tela verificadas.
- Lista e formulário em celular: sem rolagem horizontal da página; a tabela tem sua própria área de rolagem.
- Registro inexistente: mensagem de não encontrado verificada.
- Execução desses fluxos: sem exceções JavaScript no navegador.

Os registros e arquivos criados especificamente pelos testes de cadastro foram removidos após a conferência. Os dados de exemplo foram mantidos no banco local, ignorado pelo Git.

## Roteiro manual para o grupo

1. Inicie backend e frontend conforme o README.
2. Na lista de TCCs, procure um título, um aluno e um orientador; combine uma busca com um filtro de status e limpe os filtros.
3. Abra um trabalho existente sem arquivo e confira a mensagem de documento ausente.
4. Abra o cadastro e tente enviar sem preencher os campos.
5. Preencha todos os obrigatórios, deixe os opcionais vazios e envie um PDF válido.
6. Abra o PDF na tela de detalhes e compare autoria e banca com o cadastro.
7. Altere o status, recarregue a página e confirme a persistência.
8. Pare temporariamente o backend, recarregue uma listagem e confira a mensagem de falha; reinicie e use “Tentar novamente”.
9. Repita a navegação e o cadastro em uma janela estreita.
10. Quando concluir as páginas pendentes, faça buscas nelas e compare o dashboard com `/api/tccs/estatisticas/`.
11. Antes de entregar, execute os testes, a conferência de formatação e o build.

## Limites da verificação

O roteiro automatizado de integração usado para esta conferência está em `tmp/`, fora do código versionado, pois depende das ferramentas locais de QA. Os 11 testes mantidos em `frontend/tests/` verificam o cliente HTTP e as regras de formulário sem exigir o backend. A conclusão das cinco telas pendentes precisa de nova validação pelo grupo.
