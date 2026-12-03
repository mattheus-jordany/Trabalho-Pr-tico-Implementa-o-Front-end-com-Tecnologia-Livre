import { api } from '../api/index.js';
import { useResource } from '../hooks/useResource.js';
import { BarChart } from '../components/BarChart.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { EmptyState, ResourceState } from '../components/ResourceState.jsx';

const loadStatistics = (signal) => api.getStatistics({ signal });

const CHARTS = [
  ['por_status', 'Trabalhos por status'],
  ['por_tipo', 'Trabalhos por tipo'],
  ['por_idioma', 'Trabalhos por idioma'],
  ['por_semestre', 'Trabalhos por semestre de defesa'],
  ['por_curso', 'Trabalhos por curso'],
  ['por_departamento', 'Trabalhos por departamento'],
  ['por_unidade_academica', 'Trabalhos por unidade acadêmica'],
  ['por_orientador', 'Trabalhos por orientador'],
  ['por_coorientador', 'Trabalhos por coorientador'],
];

export function DashboardPage() {
  const resource = useResource(loadStatistics);
  const stats = resource.data;

  return (
    <>
      <PageHeader
        title="Estatísticas"
        description="Uma visão da produção acadêmica e do andamento dos trabalhos."
      />
      <ResourceState {...resource} />
      {stats &&
        (!stats.total_geral ? (
          <EmptyState
            title="Nenhum trabalho cadastrado"
            description="As estatísticas aparecerão quando houver trabalhos no acervo."
          />
        ) : (
          <>
            <section class="panel chart-panel" aria-label="Total de trabalhos">
              <h2>Total de trabalhos</h2>
              <p class="stat-total">{stats.total_geral}</p>
            </section>
            <div class="stats-grid">
              {CHARTS.map(([key, title]) => (
                <BarChart key={key} title={title} data={stats[key]} />
              ))}
            </div>
          </>
        ))}
    </>
  );
}
