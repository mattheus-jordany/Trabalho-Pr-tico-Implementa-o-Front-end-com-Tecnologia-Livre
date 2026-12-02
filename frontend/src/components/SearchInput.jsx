import { Icon } from './Icon.jsx';

export function SearchInput({ value, onInput, placeholder = 'Buscar registros', id = 'busca' }) {
  return (
    <div class="search-input">
      <Icon name="search" />
      <label class="sr-only" for={id}>
        {placeholder}
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onInput={(event) => onInput(event.currentTarget.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
