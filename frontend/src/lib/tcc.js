export const STATUS_OPTIONS = [
  { value: '0', label: 'Em Elaboração', className: 'draft' },
  { value: '1', label: 'Enviado', className: 'sent' },
  { value: '2', label: 'Aprovado', className: 'approved' },
  { value: '3', label: 'Reprovado', className: 'rejected' },
];

export const TYPE_OPTIONS = [
  { value: 'MONOGRAFIA', label: 'Monografia' },
  { value: 'RELATORIO_ESTAGIO', label: 'Relatório de Estágio' },
  { value: 'RELATORIO_TECNICO', label: 'Relatório Técnico' },
  { value: 'ARTIGO', label: 'Artigo' },
];

export const LANGUAGE_OPTIONS = [
  { value: 'PT', label: 'Português' },
  { value: 'EN', label: 'Inglês' },
];

export const SEMESTER_OPTIONS = [
  ...Array.from({ length: 6 }, (_, index) => 2020 + index).flatMap((year) => [
    `${year}/1`,
    `${year}/2`,
  ]),
  '2026/1',
]
  .reverse()
  .map((value) => ({ value, label: value }));

export const INITIAL_TCC = {
  titulo: '',
  resumo: '',
  palavras_chave: '',
  tipo: '',
  idioma: 'PT',
  aluno: '',
  orientador: '',
  coorientador: '',
  presidente: '',
  primeiro_membro: '',
  segundo_membro: '',
  semestre_letivo_defesa: '',
  status: '0',
};

export const FIELD_LABELS = {
  titulo: 'Título',
  resumo: 'Resumo',
  palavras_chave: 'Palavras-chave',
  tipo: 'Tipo de trabalho',
  idioma: 'Idioma',
  aluno: 'Aluno',
  orientador: 'Orientador',
  coorientador: 'Coorientador',
  presidente: 'Presidente da banca',
  primeiro_membro: 'Primeiro membro',
  segundo_membro: 'Segundo membro',
  semestre_letivo_defesa: 'Semestre da defesa',
  status: 'Status',
  arquivo: 'PDF do trabalho',
};

export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

export function indexById(items) {
  return new Map(items.map((item) => [String(item.id), item]));
}

export function nameById(items, id) {
  return items.get(String(id))?.nome || 'Registro indisponível';
}

export function selectOptions(items) {
  return [...items]
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
    .map((item) => ({ value: String(item.id), label: item.nome }));
}

export function optionLabel(options, value) {
  return options.find((option) => option.value === value)?.label || 'Não informado';
}

export function validateTcc(values) {
  const errors = {};
  const required = [
    'titulo',
    'resumo',
    'palavras_chave',
    'tipo',
    'idioma',
    'aluno',
    'orientador',
    'presidente',
    'primeiro_membro',
    'segundo_membro',
    'status',
  ];
  for (const field of required) {
    if (!String(values[field] ?? '').trim()) errors[field] = 'Preencha este campo.';
  }
  for (const field of ['titulo', 'palavras_chave']) {
    if (values[field]?.trim().length > 255) errors[field] = 'Use até 255 caracteres.';
  }
  for (const [field, options] of [
    ['tipo', TYPE_OPTIONS],
    ['idioma', LANGUAGE_OPTIONS],
    ['status', STATUS_OPTIONS],
    ['semestre_letivo_defesa', SEMESTER_OPTIONS],
  ]) {
    if (values[field] && !options.some((option) => option.value === values[field])) {
      errors[field] = 'Selecione uma opção disponível.';
    }
  }
  return errors;
}

export async function validatePdf(file) {
  if (!file) return null;
  if (!/\.pdf$/i.test(file.name)) return 'Selecione um arquivo com extensão .pdf.';
  if (!file.size) return 'O arquivo está vazio. Selecione outro PDF.';
  if (file.type && !['application/pdf', 'application/x-pdf'].includes(file.type)) {
    return 'O tipo do arquivo não corresponde a um PDF.';
  }
  const header = await file.slice(0, 1024).text();
  return /%PDF-\d\.\d/.test(header) ? null : 'O arquivo não parece ser um PDF válido.';
}

export function toTccFormData(values, file) {
  const data = new FormData();
  for (const field of Object.keys(INITIAL_TCC)) {
    const value = String(values[field] ?? '').trim();
    if (value) data.append(field, value);
  }
  if (file) data.append('arquivo', file);
  return data;
}
