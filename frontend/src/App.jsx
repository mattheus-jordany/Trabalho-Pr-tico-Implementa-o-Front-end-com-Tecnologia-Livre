import { LocationProvider, Router, Route } from 'preact-iso';
import { Layout } from './components/Layout.jsx';
import { EmptyState } from './components/ResourceState.jsx';
import { TccListPage } from './pages/TccListPage.jsx';
import { TccFormPage } from './pages/TccFormPage.jsx';
import { TccDetailPage } from './pages/TccDetailPage.jsx';
import { AlunosPage } from './pages/AlunosPage.jsx';
import { ProfessoresPage } from './pages/ProfessoresPage.jsx';
import { CursosPage } from './pages/CursosPage.jsx';
import { DepartamentosPage } from './pages/DepartamentosPage.jsx';
import { UnidadesPage } from './pages/UnidadesPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';

function NotFoundPage() {
  return (
    <EmptyState
      title="Página não encontrada"
      description="O endereço informado não corresponde a uma página do acervo."
      action={
        <a class="button" href="/">
          Voltar ao início
        </a>
      }
    />
  );
}

export function App() {
  return (
    <LocationProvider>
      <Layout>
        <Router>
          <Route path="/" component={TccListPage} />
          <Route path="/tccs/novo" component={TccFormPage} />
          <Route path="/tccs/:id" component={TccDetailPage} />
          <Route path="/alunos" component={AlunosPage} />
          <Route path="/professores" component={ProfessoresPage} />
          <Route path="/cursos" component={CursosPage} />
          <Route path="/departamentos" component={DepartamentosPage} />
          <Route path="/unidades-academicas" component={UnidadesPage} />
          <Route path="/dashboard" component={DashboardPage} />
          <Route default component={NotFoundPage} />
        </Router>
      </Layout>
    </LocationProvider>
  );
}
