import { useState } from 'preact/hooks';
import { api, loadReferences } from '../api/index.js';
import { useResource } from '../hooks/useResource.js';
import { PageHeader } from '../components/PageHeader.jsx';
import { ResourceState } from '../components/ResourceState.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { Icon } from '../components/Icon.jsx';
import {
  indexById,
  nameById,
  optionLabel,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
  LANGUAGE_OPTIONS,
} from '../lib/tcc.js';

export function TccDetailPage({ id }) {
  const resource = useResource(
    async (signal) => {
      const [tcc, references] = await Promise.all([
        api.getTcc(id, { signal }),
        loadReferences(signal),
      ]);
      return { tcc, ...references };
    },
    [id],
  );

  return (
    <>
      <a class="back-link" href="/">
        Voltar para os trabalhos
      </a>
      <ResourceState {...resource} />
      {resource.data && (
        <TccDetail
          key={id}
          data={resource.data}
          onUpdate={(tcc) => resource.setData({ ...resource.data, tcc })}
        />
      )}
    </>
  );
}

function TccDetail({ data, onUpdate }) {
  const { tcc } = data;
  const [status, setStatus] = useState(String(tcc.status));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const alunos = indexById(data.alunos);
  const professores = indexById(data.professores);
  const cursos = indexById(data.cursos);
  const fileUrl = api.fileUrl(tcc.arquivo);

  async function saveStatus(event) {
    event.preventDefault();
    if (saving || status === String(tcc.status)) return;
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await api.updateStatus(tcc.id, status);
      onUpdate(updated);
      setFeedback({ type: 'success', text: 'Status atualizado com sucesso.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.fields?.status || error.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="TRABALHO DE CONCLUSÃO DE CURSO"
        title={tcc.titulo}
        description={`${tcc.tipo_display || optionLabel(TYPE_OPTIONS, tcc.tipo)} · ${tcc.semestre_letivo_defesa || 'Semestre não informado'}`}
        action={<StatusBadge status={tcc.status} />}
      />
      <div class="detail-grid">
        <div class="detail-main">
          <section class="panel detail-section">
            <h2>Sobre o trabalho</h2>
            <h3>Resumo</h3>
            <p class="long-text">{tcc.resumo}</p>
            <h3>Palavras-chave</h3>
            <p>{tcc.palavras_chave}</p>
            <dl class="definition-grid">
              <div>
                <dt>Idioma</dt>
                <dd>{tcc.idioma_display || optionLabel(LANGUAGE_OPTIONS, tcc.idioma)}</dd>
              </div>
              <div>
                <dt>Tipo de trabalho</dt>
                <dd>{tcc.tipo_display || optionLabel(TYPE_OPTIONS, tcc.tipo)}</dd>
              </div>
            </dl>
          </section>
          <section class="panel detail-section">
            <h2>Autoria e orientação</h2>
            <dl class="definition-grid">
              <div>
                <dt>Aluno</dt>
                <dd>{nameById(alunos, tcc.aluno)}</dd>
              </div>
              <div>
                <dt>Curso</dt>
                <dd>{nameById(cursos, alunos.get(String(tcc.aluno))?.curso)}</dd>
              </div>
              <div>
                <dt>Orientador</dt>
                <dd>{nameById(professores, tcc.orientador)}</dd>
              </div>
              <div>
                <dt>Coorientador</dt>
                <dd>
                  {tcc.coorientador ? nameById(professores, tcc.coorientador) : 'Não informado'}
                </dd>
              </div>
            </dl>
          </section>
          <section class="panel detail-section">
            <h2>Banca examinadora</h2>
            <dl class="definition-grid">
              <div>
                <dt>Presidente</dt>
                <dd>{nameById(professores, tcc.presidente)}</dd>
              </div>
              <div>
                <dt>Primeiro membro</dt>
                <dd>{nameById(professores, tcc.primeiro_membro)}</dd>
              </div>
              <div>
                <dt>Segundo membro</dt>
                <dd>{nameById(professores, tcc.segundo_membro)}</dd>
              </div>
              <div>
                <dt>Semestre da defesa</dt>
                <dd>{tcc.semestre_letivo_defesa || 'Não informado'}</dd>
              </div>
            </dl>
          </section>
        </div>
        <aside class="detail-aside">
          <section class="panel detail-section">
            <span class="section-icon">
              <Icon name="clock" />
            </span>
            <h2>Acompanhar status</h2>
            <p class="muted">Atualize a situação deste trabalho no acervo.</p>
            <form onSubmit={saveStatus}>
              <label for="novo-status">Status do trabalho</label>
              <select
                id="novo-status"
                value={status}
                disabled={saving}
                onChange={(event) => {
                  setStatus(event.currentTarget.value);
                  setFeedback(null);
                }}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button class="button full-width" disabled={saving || status === String(tcc.status)}>
                {saving ? 'Salvando…' : 'Salvar status'}
              </button>
            </form>
            {feedback && (
              <p
                class={`feedback ${feedback.type}`}
                role={feedback.type === 'error' ? 'alert' : 'status'}
              >
                {feedback.text}
              </p>
            )}
          </section>
          <section class="panel detail-section">
            <span class="section-icon">
              <Icon name="file" />
            </span>
            <h2>Documento do trabalho</h2>
            <p class="muted">
              {fileUrl
                ? 'Consulte o documento anexado a este registro.'
                : 'Este trabalho ainda não possui um documento anexado.'}
            </p>
            {fileUrl && (
              <a
                class="button secondary full-width"
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir documento PDF
              </a>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
