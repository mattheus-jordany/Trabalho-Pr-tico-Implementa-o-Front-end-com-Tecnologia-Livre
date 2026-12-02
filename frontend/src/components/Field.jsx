export function Field({ name, label, error, hint, required = false, className = '', children }) {
  return (
    <div class={`field ${className}`}>
      <label for={name}>
        {label}
        {required && (
          <span class="required" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {hint && <small id={`${name}-hint`}>{hint}</small>}
      {error && (
        <p class="field-error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

export function fieldAttributes(name, errors) {
  return {
    id: name,
    name,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  };
}
