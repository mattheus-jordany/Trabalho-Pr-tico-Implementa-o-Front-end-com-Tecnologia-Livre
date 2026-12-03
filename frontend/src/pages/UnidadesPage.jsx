import { api } from '../api/index.js';
import { EntityList } from '../components/EntityList.jsx';

const loadUnidades = (signal) => api.list('unidades-academicas', { signal });

const columns = [
  {
    key: 'nome',
    label: 'Nome',
    render: (unidade) => <strong class="person-name">{unidade.nome}</strong>,
  },
  { key: 'sigla', label: 'Sigla' },
];

const entity = {
  resource: 'unidades-academicas',
  singular: 'unidade acadêmica',
  fields: [
    { name: 'nome', label: 'Nome da unidade', maxLength: 255 },
    { name: 'sigla', label: 'Sigla', maxLength: 10 },
  ],
};

export function UnidadesPage() {
  return (
    <EntityList
      title="Unidades acadêmicas"
      description="As unidades que compõem a comunidade acadêmica."
      load={loadUnidades}
      entity={entity}
      columns={columns}
      searchText={(unidade) => `${unidade.nome} ${unidade.sigla}`}
      searchPlaceholder="Buscar por nome ou sigla"
    />
  );
}
