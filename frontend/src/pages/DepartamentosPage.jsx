import { api } from '../api/index.js';
import { EntityList } from '../components/EntityList.jsx';
import { indexById, nameById, selectOptions } from '../lib/tcc.js';

async function loadDepartamentos(signal) {
  const [departamentos, unidades] = await Promise.all([
    api.list('departamentos', { signal }),
    api.list('unidades-academicas', { signal }),
  ]);
  const unidadesById = indexById(unidades);
  return departamentos.map((departamento) => ({
    ...departamento,
    unidadeNome: nameById(unidadesById, departamento.unidade_academica),
  }));
}

async function loadOptions(signal) {
  const unidades = await api.list('unidades-academicas', { signal });
  return { unidade_academica: selectOptions(unidades) };
}

const entity = {
  resource: 'departamentos',
  singular: 'departamento',
  loadOptions,
  fields: [
    { name: 'nome', label: 'Nome do departamento', maxLength: 255 },
    { name: 'sigla', label: 'Sigla', maxLength: 10 },
    { name: 'unidade_academica', label: 'Unidade acadêmica', select: true },
  ],
};

const columns = [
  {
    key: 'nome',
    label: 'Nome',
    render: (departamento) => <strong class="person-name">{departamento.nome}</strong>,
  },
  { key: 'sigla', label: 'Sigla' },
  { key: 'unidadeNome', label: 'Unidade acadêmica' },
];

export function DepartamentosPage() {
  return (
    <EntityList
      title="Departamentos"
      description="Consulte a organização dos departamentos acadêmicos."
      load={loadDepartamentos}
      entity={entity}
      columns={columns}
      searchText={(departamento) =>
        `${departamento.nome} ${departamento.sigla} ${departamento.unidadeNome}`
      }
      searchPlaceholder="Buscar por nome, sigla ou unidade"
    />
  );
}
