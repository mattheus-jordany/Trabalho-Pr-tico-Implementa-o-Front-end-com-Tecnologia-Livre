import { STATUS_OPTIONS } from '../lib/tcc.js';

export function StatusBadge({ status }) {
  const option = STATUS_OPTIONS.find((item) => item.value === String(status));
  return (
    <span class={`status-badge ${option?.className || ''}`}>
      <span class="status-dot" />
      {option?.label || 'Status desconhecido'}
    </span>
  );
}
