export function PageHeader({ eyebrow = 'GESTÃO ACADÊMICA', title, description, action }) {
  return (
    <header class="page-header">
      <div>
        <p class="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p class="page-description">{description}</p>}
      </div>
      {action && <div class="page-action">{action}</div>}
    </header>
  );
}
