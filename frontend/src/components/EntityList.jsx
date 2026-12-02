import { useState } from 'preact/hooks';
import { useResource } from '../hooks/useResource.js';
import { normalizeText } from '../lib/tcc.js';
import { PageHeader } from './PageHeader.jsx';
import { SearchInput } from './SearchInput.jsx';
import { EmptyState, ResourceState } from './ResourceState.jsx';

export function EntityList({ title, description, load, columns, searchText, searchPlaceholder }) {
  const [query, setQuery] = useState('');
  const resource = useResource(load);
  const results =
    resource.data?.filter((row) => normalizeText(searchText(row)).includes(normalizeText(query))) ||
    [];

  return (
    <>
      <PageHeader title={title} description={description} />
      <section class="panel list-panel" aria-label={title}>
        <div class="panel-heading">
          <div>
            <h2>{title} no acervo</h2>
            <p>Consulte os registros acadêmicos.</p>
          </div>
        </div>
        <div class="toolbar">
          <SearchInput value={query} onInput={setQuery} placeholder={searchPlaceholder} />
        </div>
        <ResourceState {...resource} />
        {resource.data &&
          (!results.length ? (
            <EmptyState
              title={resource.data.length ? undefined : 'Nenhum registro cadastrado'}
              description={
                resource.data.length
                  ? undefined
                  : 'Os registros aparecerão aqui quando estiverem disponíveis.'
              }
            />
          ) : (
            <>
              <div class="table-scroll">
                <table>
                  <caption class="sr-only">{title}</caption>
                  <thead>
                    <tr>
                      {columns.map((column) => (
                        <th key={column.key} scope="col">
                          {column.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((row) => (
                      <tr key={row.id}>
                        {columns.map((column) => (
                          <td key={column.key}>
                            {column.render ? column.render(row) : row[column.key]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div class="list-footer" role="status">
                {results.length} {results.length === 1 ? 'registro exibido' : 'registros exibidos'}
              </div>
            </>
          ))}
      </section>
    </>
  );
}
