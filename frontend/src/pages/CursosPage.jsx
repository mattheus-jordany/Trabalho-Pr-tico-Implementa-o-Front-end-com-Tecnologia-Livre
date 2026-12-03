import { api } from '../api/index.js';
import { EntityList } from '../components/EntityList.jsx';

const loadCursos = (signal) => api.list('cursos', { signal });

const columns = [
  {
    key: 'nome',
    label: 'Nome',
    render: (curso) => <strong class="person-name">{curso.nome}</strong>,
  },
  { key: 'sigla', label: 'Sigla' },
  { key: 'codigo', label: 'Código' },
];

const entity = {
  resource: 'cursos',
  singular: 'curso',
  fields: [
    { name: 'nome', label: 'Nome do curso', maxLength: 255 },
    { name: 'sigla', label: 'Sigla', maxLength: 10 },
    { name: 'codigo', label: 'Código', maxLength: 50 },
  ],
};

export function CursosPage() {
  return (
    <EntityList
      title="Cursos"
      description="Os cursos que integram o acervo acadêmico."
      load={loadCursos}
      entity={entity}
      columns={columns}
      searchText={(curso) => `${curso.nome} ${curso.sigla} ${curso.codigo}`}
      searchPlaceholder="Buscar por nome, sigla ou código"
    />
  );
}
