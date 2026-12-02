import { useState } from 'preact/hooks';
import { api, loadReferences } from '../api/index.js';
import { useResource } from '../hooks/useResource.js';
import { PageHeader } from '../components/PageHeader.jsx';
import { EmptyState, ResourceState } from '../components/ResourceState.jsx';
import { SearchInput } from '../components/SearchInput.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { Icon } from '../components/Icon.jsx';
import {
  indexById,
  nameById,
  normalizeText,
  optionLabel,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
} from '../lib/tcc.js';

export function TccListPage() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const resource = useResource(async (signal) => {
    const [tccs, references] = await Promise.all([
      api.list('tccs', { signal }),
      loadReferences(signal),
    ]);
    return { tccs, ...references };
  });
  const data = resource.data;
  const alunos = indexById(data?.alunos || []);
  const professores = indexById(data?.professores || []);
  const search = normalizeText(query);
  const results =
    data?.tccs.filter(
      (tcc) =>
        (!status || String(tcc.status) === status) &&
        normalizeText(
          [
            tcc.titulo,
            tcc.resumo,
            tcc.palavras_chave,
            nameById(alunos, tcc.aluno),
            nameById(professores, tcc.orientador),
          ].join(' '),
        ).includes(search),
    ) || [];
  const clearFilters = () => {
    setQuery('');
    setStatus('');
  };

  return (
    <>
      <PageHeader
        title="Trabalhos de conclusão"
        description="Um espaço para organizar a produção acadêmica e acompanhar cada trabalho."
        action={
          <a class="button" href="/tccs/novo">
            <Icon name="plus" /> Cadastrar TCC
          </a>
        }
      />
      <section class="collection-intro">
        <span class="intro-icon">
          <Icon name="book" size={25} />
        </span>
        <div>
          <h2>Conhecimento em construção</h2>
          <p>Consulte os trabalhos, seus autores e o andamento das avaliações.</p>
        </div>
        <span class="intro-label">ACERVO DE TCCs</span>
      </section>
      <section class="panel list-panel" aria-label="Lista de trabalhos">
        <div class="panel-heading">
          <div>
            <h2>Acervo de trabalhos</h2>
            <p>
              {data
                ? `${data.tccs.length} ${data.tccs.length === 1 ? 'trabalho cadastrado' : 'trabalhos cadastrados'}`
                : 'Trabalhos de conclusão de curso'}
            </p>
          </div>
          <Icon name="file" size={23} />
        </div>
        <div class="toolbar">
          <SearchInput
            value={query}
            onInput={setQuery}
            placeholder="Buscar por título, aluno ou orientador"
          />
          <div class="filter-control">
            <label class="sr-only" for="filtro-status">
              Filtrar por status
            </label>
            <select
              id="filtro-status"
              value={status}
              onChange={(event) => setStatus(event.currentTarget.value)}
            >
              <option value="">Todos os status</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <ResourceState {...resource} />
        {data &&
          (data.tccs.length === 0 ? (
            <EmptyState
              title="O acervo começa com o primeiro trabalho"
              description="Cadastre um TCC para organizar sua produção acadêmica."
              action={
                <a class="button secondary" href="/tccs/novo">
                  Cadastrar primeiro TCC
                </a>
              }
            />
          ) : !results.length ? (
            <EmptyState
              action={
                <button class="button secondary" onClick={clearFilters}>
                  Limpar filtros
                </button>
              }
            />
          ) : (
            <>
              <div class="table-scroll">
                <table class="tcc-table">
                  <caption class="sr-only">Trabalhos de conclusão de curso</caption>
                  <thead>
                    <tr>
                      <th scope="col">Trabalho</th>
                      <th scope="col">Aluno e orientação</th>
                      <th scope="col">Status</th>
                      <th scope="col">
                        <span class="sr-only">Ações</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((tcc) => (
                      <tr key={tcc.id}>
                        <td>
                          <a class="work-title" href={`/tccs/${tcc.id}`}>
                            {tcc.titulo}
                          </a>
                          <div class="work-meta">
                            <span>{tcc.tipo_display || optionLabel(TYPE_OPTIONS, tcc.tipo)}</span>
                            <span>{tcc.semestre_letivo_defesa || 'Semestre não informado'}</span>
                            {tcc.arquivo && (
                              <span class="file-indicator">
                                <Icon name="file" size={14} />
                                PDF
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span class="person-name">{nameById(alunos, tcc.aluno)}</span>
                          <small class="advisor">{nameById(professores, tcc.orientador)}</small>
                        </td>
                        <td>
                          <StatusBadge status={tcc.status} />
                        </td>
                        <td>
                          <a
                            class="text-link"
                            href={`/tccs/${tcc.id}`}
                            aria-label={`Ver detalhes: ${tcc.titulo}`}
                          >
                            Detalhes
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div class="list-footer" role="status">
                {results.length} {results.length === 1 ? 'trabalho exibido' : 'trabalhos exibidos'}
                {(query || status) && (
                  <button class="text-button" onClick={clearFilters}>
                    Limpar filtros
                  </button>
                )}
              </div>
            </>
          ))}
      </section>
    </>
  );
}
