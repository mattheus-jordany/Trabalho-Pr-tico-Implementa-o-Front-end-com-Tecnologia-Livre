import { useRef, useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { api, loadReferences } from '../api/index.js';
import { useResource } from '../hooks/useResource.js';
import { PageHeader } from '../components/PageHeader.jsx';
import { ResourceState } from '../components/ResourceState.jsx';
import { Field, fieldAttributes } from '../components/Field.jsx';
import { Icon } from '../components/Icon.jsx';
import {
  FIELD_LABELS,
  INITIAL_TCC,
  LANGUAGE_OPTIONS,
  SEMESTER_OPTIONS,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
  toTccFormData,
  validatePdf,
  validateTcc,
} from '../lib/tcc.js';

export function TccFormPage() {
  const resource = useResource(loadReferences);
  return (
    <>
      <a class="back-link" href="/">
        Voltar para os trabalhos
      </a>
      <PageHeader
        eyebrow="NOVO REGISTRO"
        title="Cadastrar trabalho"
        description="Reúna as informações do TCC, sua orientação e o documento acadêmico."
      />
      <ResourceState {...resource} />
      {resource.data && <TccForm references={resource.data} />}
    </>
  );
}

function TccForm({ references }) {
  const { route } = useLocation();
  const [values, setValues] = useState({ ...INITIAL_TCC });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const summaryRef = useRef(null);
  const missingReferences = !references.alunos.length || !references.professores.length;
  const peopleOptions = (people) =>
    [...people]
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      .map((person) => ({
        value: String(person.id),
        label: person.matricula ? `${person.nome} · ${person.matricula}` : person.nome,
      }));
  const students = peopleOptions(references.alunos);
  const professors = peopleOptions(references.professores);

  function update(event) {
    const { name, value } = event.currentTarget;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  function showErrors(nextErrors, nextMessage) {
    setErrors(nextErrors);
    setMessage(nextMessage);
    requestAnimationFrame(() => summaryRef.current?.focus());
  }

  async function submit(event) {
    event.preventDefault();
    if (saving || missingReferences) return;
    setSaving(true);
    setMessage('');
    try {
      const nextErrors = validateTcc(values);
      const fileError = await validatePdf(file);
      if (fileError) nextErrors.arquivo = fileError;
      if (Object.keys(nextErrors).length) {
        showErrors(nextErrors, 'Revise os campos abaixo antes de cadastrar o trabalho.');
        return;
      }
      const tcc = await api.createTcc(toTccFormData(values, file));
      route(`/tccs/${tcc.id}`);
    } catch (error) {
      showErrors(error.fields || {}, error.message || 'Não foi possível cadastrar o trabalho.');
    } finally {
      setSaving(false);
    }
  }

  function selectField(
    name,
    options,
    { optional = false, placeholder = 'Selecione uma opção' } = {},
  ) {
    return (
      <Field name={name} label={FIELD_LABELS[name]} error={errors[name]} required={!optional}>
        <select
          {...fieldAttributes(name, errors)}
          value={values[name]}
          onChange={update}
          required={!optional}
        >
          <option value="">{optional ? 'Não informado' : placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>
    );
  }

  return (
    <form onSubmit={submit} noValidate class="tcc-form">
      {missingReferences && (
        <div class="notice" role="alert">
          <Icon name="info" />
          <p>
            O cadastro precisa de alunos e professores disponíveis no sistema antes de continuar.
          </p>
        </div>
      )}
      {message && (
        <div class="error-summary" role="alert" ref={summaryRef} tabIndex={-1}>
          <strong>{message}</strong>
          <ul>
            {Object.entries(errors)
              .filter(([name, error]) => FIELD_LABELS[name] && error)
              .map(([name, error]) => (
                <li key={name}>
                  <a href={`#${name}`}>
                    {FIELD_LABELS[name]}: {error}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      )}
      <fieldset disabled={saving || missingReferences} class="form-fieldset">
        <section class="panel form-section">
          <div class="section-heading">
            <span class="section-icon">
              <Icon name="file" />
            </span>
            <div>
              <h2>Informações do trabalho</h2>
              <p>Os campos com asterisco são obrigatórios.</p>
            </div>
          </div>
          <div class="form-grid">
            <Field
              name="titulo"
              label="Título do trabalho"
              error={errors.titulo}
              required
              className="span-2"
            >
              <input
                {...fieldAttributes('titulo', errors)}
                value={values.titulo}
                onInput={update}
                maxLength={255}
                required
                placeholder="Informe o título completo do trabalho"
              />
            </Field>
            <Field name="resumo" label="Resumo" error={errors.resumo} required className="span-2">
              <textarea
                {...fieldAttributes('resumo', errors)}
                value={values.resumo}
                onInput={update}
                rows={6}
                required
                placeholder="Apresente os objetivos, o desenvolvimento e os resultados do trabalho."
              />
            </Field>
            <Field
              name="palavras_chave"
              label="Palavras-chave"
              error={errors.palavras_chave}
              required
              className="span-2"
            >
              <input
                {...fieldAttributes('palavras_chave', errors)}
                value={values.palavras_chave}
                onInput={update}
                maxLength={255}
                required
                placeholder="Ex.: tecnologia, educação, acessibilidade"
              />
            </Field>
            {selectField('tipo', TYPE_OPTIONS)}
            {selectField('idioma', LANGUAGE_OPTIONS)}
          </div>
        </section>
        <section class="panel form-section">
          <div class="section-heading">
            <span class="section-icon">
              <Icon name="people" />
            </span>
            <div>
              <h2>Autoria e orientação</h2>
              <p>Vincule o aluno e os professores responsáveis.</p>
            </div>
          </div>
          <div class="form-grid">
            {selectField('aluno', students)}
            {selectField('orientador', professors)}
            {selectField('coorientador', professors, { optional: true })}
          </div>
        </section>
        <section class="panel form-section">
          <div class="section-heading">
            <span class="section-icon">
              <Icon name="building" />
            </span>
            <div>
              <h2>Banca e acompanhamento</h2>
              <p>Selecione os membros da banca e a situação atual do TCC.</p>
            </div>
          </div>
          <div class="form-grid">
            {selectField('presidente', professors)}
            {selectField('primeiro_membro', professors)}
            {selectField('segundo_membro', professors)}
            {selectField('semestre_letivo_defesa', SEMESTER_OPTIONS, { optional: true })}
            {selectField('status', STATUS_OPTIONS)}
          </div>
        </section>
        <section class="panel form-section">
          <div class="section-heading">
            <span class="section-icon">
              <Icon name="upload" />
            </span>
            <div>
              <h2>Documento do trabalho</h2>
              <p>Anexe o PDF para consulta no acervo. O envio é opcional.</p>
            </div>
          </div>
          <Field
            name="arquivo"
            label="Selecionar arquivo PDF"
            error={errors.arquivo}
            hint={
              file
                ? `${file.name} · ${(file.size / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} KB`
                : 'Formato aceito: PDF.'
            }
          >
            <div class="upload-box">
              <Icon name="upload" size={28} />
              <input
                {...fieldAttributes('arquivo', errors)}
                type="file"
                accept=".pdf,application/pdf"
                aria-describedby={`arquivo-hint${errors.arquivo ? ' arquivo-error' : ''}`}
                onChange={(event) => {
                  setFile(event.currentTarget.files?.[0] || null);
                  setErrors((previous) => ({ ...previous, arquivo: undefined }));
                }}
              />
            </div>
          </Field>
        </section>
      </fieldset>
      <div class="form-actions">
        <span class="muted">Confira as informações antes de salvar.</span>
        <div>
          <a
            class={`button secondary ${saving ? 'disabled-link' : ''}`}
            href="/"
            aria-disabled={saving}
            tabIndex={saving ? -1 : undefined}
            onClick={(event) => {
              if (saving) event.preventDefault();
            }}
          >
            Cancelar
          </a>
          <button type="submit" class="button" disabled={saving || missingReferences}>
            {saving ? (
              <>
                <span class="spinner small" /> Salvando trabalho…
              </>
            ) : (
              <>
                <Icon name="check" /> Cadastrar trabalho
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
