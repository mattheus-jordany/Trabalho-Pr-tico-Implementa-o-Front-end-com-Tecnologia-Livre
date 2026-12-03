import { useState } from 'preact/hooks';
import { useResource } from '../hooks/useResource.js';
import { normalizeText } from '../lib/tcc.js';
import { EntityForm } from './EntityForm.jsx';
import { Icon } from './Icon.jsx';
import { PageHeader } from './PageHeader.jsx';
import { SearchInput } from './SearchInput.jsx';
import { EmptyState, ResourceState } from './ResourceState.jsx';

export function EntityList({
  title,
  description,
  load,
  columns,
  searchText,
  searchPlaceholder,
  entity,
}) {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const resource = useResource(load);
  const results =
    resource.data?.filter((row) => normalizeText(searchText(row)).includes(normalizeText(query))) ||
    [];

  function saved(_record, wasEditing) {
    setEditing(null);
    setNotice(wasEditing ? 'Registro atualizado com sucesso.' : 'Registro cadastrado com sucesso.');
    resource.retry();
  }

  const allColumns = entity
    ? [
        ...columns,
        {
          key: 'acoes',
          label: 'Ações',
          render: (row) => (
            <button
              type="button"
              class="text-button"
              onClick={() => {
                setNotice('');
                setEditing(row);
              }}
            >
              Editar
            </button>
          ),
        },
      ]
    : columns;

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        action={
          entity && (
            <button
              type="button"
              class="button"
              onClick={() => {
                setNotice('');
                setEditing('new');
              }}
            >
              <Icon name="plus" /> Cadastrar {entity.singular}
            </button>
          )
        }
      />
      {notice && (
        <div class="notice success" role="status">
          <p>{notice}</p>
        </div>
      )}
      {editing && (
        <EntityForm
          key={editing === 'new' ? 'new' : editing.id}
          entity={entity}
          record={editing === 'new' ? null : editing}
          onSaved={saved}
          onCancel={() => setEditing(null)}
        />
      )}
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
                      {allColumns.map((column) => (
                        <th key={column.key} scope="col">
                          {column.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((row) => (
                      <tr key={row.id}>
                        {allColumns.map((column) => (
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
