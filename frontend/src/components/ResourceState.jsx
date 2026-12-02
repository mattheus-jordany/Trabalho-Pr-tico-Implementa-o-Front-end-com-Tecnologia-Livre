import { Icon } from './Icon.jsx';

export function ResourceState({ loading, error, retry }) {
  if (loading)
    return (
      <div class="state-panel" role="status">
        <span class="spinner" />
        <h2>Carregando informações</h2>
        <p>Consultando os registros do acervo.</p>
      </div>
    );
  if (error)
    return (
      <div class="state-panel" role="alert">
        <Icon name="info" size={30} />
        <h2>{error.status === 404 ? 'Registro não encontrado' : 'Não foi possível carregar'}</h2>
        <p>{error.message}</p>
        <button class="button secondary" onClick={retry}>
          Tentar novamente
        </button>
      </div>
    );
  return null;
}

export function EmptyState({
  title = 'Nenhum resultado encontrado',
  description = 'Tente outros termos ou remova os filtros.',
  action,
}) {
  return (
    <div class="state-panel">
      <Icon name="search" size={30} />
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  );
}
