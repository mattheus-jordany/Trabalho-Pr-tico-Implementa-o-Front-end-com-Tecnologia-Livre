import { api } from '../api/index.js';
import { EntityList } from '../components/EntityList.jsx';
import { indexById, nameById, selectOptions } from '../lib/tcc.js';

async function loadAlunos(signal) {
  const [alunos, cursos] = await Promise.all([
    api.list('alunos', { signal }),
    api.list('cursos', { signal }),
  ]);
  const coursesById = indexById(cursos);
  return alunos.map((aluno) => ({ ...aluno, cursoNome: nameById(coursesById, aluno.curso) }));
}

async function loadOptions(signal) {
  const cursos = await api.list('cursos', { signal });
  return { curso: selectOptions(cursos) };
}

const entity = {
  resource: 'alunos',
  singular: 'aluno',
  loadOptions,
  fields: [
    { name: 'nome', label: 'Nome do aluno', maxLength: 255 },
    { name: 'matricula', label: 'Matrícula', maxLength: 50 },
    { name: 'curso', label: 'Curso', select: true },
  ],
};

const columns = [
  {
    key: 'nome',
    label: 'Nome',
    render: (aluno) => <strong class="person-name">{aluno.nome}</strong>,
  },
  { key: 'matricula', label: 'Matrícula' },
  { key: 'cursoNome', label: 'Curso' },
];

export function AlunosPage() {
  return (
    <EntityList
      title="Alunos"
      description="Consulte os alunos e seus vínculos com os cursos."
      load={loadAlunos}
      entity={entity}
      columns={columns}
      searchText={(aluno) => `${aluno.nome} ${aluno.matricula} ${aluno.cursoNome}`}
      searchPlaceholder="Buscar por nome, matrícula ou curso"
    />
  );
}
