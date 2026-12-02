import { PageHeader } from './PageHeader.jsx';
import { Icon } from './Icon.jsx';

export function PendingPage({ title, description }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <section class="panel state-panel">
        <Icon name="clock" size={32} />
        <h2>Esta área está em desenvolvimento</h2>
        <p>Em breve, você poderá consultar essas informações aqui.</p>
        <a href="/" class="button secondary">
          Consultar trabalhos
        </a>
      </section>
    </>
  );
}
