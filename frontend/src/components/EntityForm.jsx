import { useRef, useState } from 'preact/hooks';
import { api } from '../api/index.js';
import { useResource } from '../hooks/useResource.js';
import { Field, fieldAttributes } from './Field.jsx';
import { ResourceState } from './ResourceState.jsx';

const noOptions = async () => ({});

/**
 * Formulário genérico de cadastro e edição.
 * entity.fields: [{ name, label, required, maxLength, placeholder }]; campos com `select: true`
 * recebem as opções de entity.loadOptions(signal), que retorna { [campo]: [{ value, label }] }.
 */
export function EntityForm({ entity, record, onSaved, onCancel }) {
  const options = useResource(entity.loadOptions || noOptions);
  const [values, setValues] = useState(() =>
    Object.fromEntries(entity.fields.map((f) => [f.name, String(record?.[f.name] ?? '')])),
  );
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const summaryRef = useRef(null);
  const editing = Boolean(record);

  function update(event) {
    const { name, value } = event.currentTarget;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  function fail(nextErrors, nextMessage) {
    setErrors(nextErrors);
    setMessage(nextMessage);
    requestAnimationFrame(() => summaryRef.current?.focus());
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const body = {};
    const nextErrors = {};
    for (const field of entity.fields) {
      const value = values[field.name].trim();
      if (!value) nextErrors[field.name] = 'Preencha este campo.';
      else if (field.maxLength && value.length > field.maxLength)
        nextErrors[field.name] = `Use até ${field.maxLength} caracteres.`;
      body[field.name] = value;
    }
    if (Object.keys(nextErrors).length) {
      fail(nextErrors, 'Revise os campos abaixo antes de salvar.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const saved = editing
        ? await api.update(entity.resource, record.id, body)
        : await api.create(entity.resource, body);
      onSaved(saved, editing);
    } catch (error) {
      fail(error.fields || {}, error.message || 'Não foi possível salvar o registro.');
    } finally {
      setSaving(false);
    }
  }

  const labelOf = (name) => entity.fields.find((f) => f.name === name)?.label;

  return (
    <section class="panel form-section entity-form" aria-label={entity.singular}>
      <div class="section-heading">
        <div>
          <h2>
            {editing ? 'Editar' : 'Cadastrar'} {entity.singular}
          </h2>
          <p>Os campos com asterisco são obrigatórios.</p>
        </div>
      </div>
      <ResourceState {...options} />
      {options.data && (
        <form onSubmit={submit} noValidate>
          {message && (
            <div class="error-summary" role="alert" ref={summaryRef} tabIndex={-1}>
              <strong>{message}</strong>
              <ul>
                {Object.entries(errors)
                  .filter(([name, error]) => labelOf(name) && error)
                  .map(([name, error]) => (
                    <li key={name}>
                      <a href={`#${name}`}>
                        {labelOf(name)}: {error}
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          )}
          <fieldset disabled={saving} class="form-fieldset">
            <div class="form-grid">
              {entity.fields.map((field) => (
                <Field
                  key={field.name}
                  name={field.name}
                  label={field.label}
                  error={errors[field.name]}
                  required
                >
                  {field.select ? (
                    <select
                      {...fieldAttributes(field.name, errors)}
                      value={values[field.name]}
                      onChange={update}
                      required
                    >
                      <option value="">Selecione uma opção</option>
                      {(options.data[field.name] || []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      {...fieldAttributes(field.name, errors)}
                      value={values[field.name]}
                      onInput={update}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      required
                    />
                  )}
                </Field>
              ))}
            </div>
          </fieldset>
          <div class="form-actions">
            <span class="muted">Confira as informações antes de salvar.</span>
            <div>
              <button type="button" class="button secondary" onClick={onCancel} disabled={saving}>
                Cancelar
              </button>
              <button type="submit" class="button" disabled={saving}>
                {saving ? 'Salvando…' : 'Salvar'}
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
