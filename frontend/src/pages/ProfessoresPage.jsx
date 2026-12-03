import { api } from '../api/index.js';
import { EntityList } from '../components/EntityList.jsx';
import { indexById, nameById, selectOptions } from '../lib/tcc.js';

async function loadProfessores(signal) {
  const [professores, departamentos] = await Promise.all([
    api.list('professores', { signal }),
    api.list('departamentos', { signal }),
  ]);
  const departamentosById = indexById(departamentos);
  return professores.map((professor) => ({
    ...professor,
    departamentoNome: nameById(departamentosById, professor.departamento),
  }));
}

async function loadOptions(signal) {
  const departamentos = await api.list('departamentos', { signal });
  return { departamento: selectOptions(departamentos) };
}

const entity = {
  resource: 'professores',
  singular: 'professor',
  loadOptions,
  fields: [
    { name: 'nome', label: 'Nome do professor', maxLength: 255 },
    { name: 'departamento', label: 'Departamento', select: true },
  ],
};

const columns = [
  {
    key: 'nome',
    label: 'Nome',
    render: (professor) => <strong class="person-name">{professor.nome}</strong>,
  },
  { key: 'departamentoNome', label: 'Departamento' },
];

export function ProfessoresPage() {
  return (
    <EntityList
      title="Professores"
      description="Orientação e participação na produção acadêmica."
      load={loadProfessores}
      entity={entity}
      columns={columns}
      searchText={(professor) => `${professor.nome} ${professor.departamentoNome}`}
      searchPlaceholder="Buscar por nome ou departamento"
    />
  );
}
