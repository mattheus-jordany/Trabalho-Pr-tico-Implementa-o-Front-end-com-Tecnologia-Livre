import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_TCC,
  normalizeText,
  toTccFormData,
  validatePdf,
  validateTcc,
} from '../src/lib/tcc.js';

const validTcc = {
  ...INITIAL_TCC,
  titulo: ' Acessibilidade na Web ',
  resumo: 'Resumo do trabalho.',
  palavras_chave: 'web, acessibilidade',
  tipo: 'MONOGRAFIA',
  aluno: '1',
  orientador: '2',
  presidente: '2',
  primeiro_membro: '3',
  segundo_membro: '4',
};

test('validação permite os opcionais vazios e não inventa restrições à banca', () => {
  assert.deepEqual(validateTcc(validTcc), {});
  const errors = validateTcc({ ...validTcc, titulo: '   ', semestre_letivo_defesa: '2026/2' });
  assert.ok(errors.titulo);
  assert.ok(errors.semestre_letivo_defesa);
});

test('FormData remove espaços externos e omite relacionamentos opcionais vazios', () => {
  const data = toTccFormData(validTcc, null);
  assert.equal(data.get('titulo'), 'Acessibilidade na Web');
  assert.equal(data.get('coorientador'), null);
  assert.equal(data.get('semestre_letivo_defesa'), null);
  assert.equal(data.get('status'), '0');
  assert.equal(data.get('arquivo'), null);
});

test('PDF exige extensão e assinatura de arquivo, inclusive quando MIME está vazio', async () => {
  assert.equal(await validatePdf(null), null);
  assert.equal(await validatePdf(new File(['%PDF-1.7\nconteúdo'], 'trabalho.PDF')), null);
  assert.ok(await validatePdf(new File(['texto'], 'falso.pdf', { type: 'application/pdf' })));
  assert.ok(await validatePdf(new File(['%PDF-1.7'], 'trabalho.txt')));
  assert.ok(await validatePdf(new File([], 'vazio.pdf')));
});

test('busca trata acentos e diferenças entre maiúsculas e minúsculas', () => {
  assert.equal(normalizeText('  ELABORAÇÃO '), 'elaboracao');
  assert.ok(normalizeText('Ciência da Computação').includes(normalizeText('ciencia')));
});

test('selectOptions ordena por nome e converte o id em texto', async () => {
  const { selectOptions } = await import('../src/lib/tcc.js');
  assert.deepEqual(
    selectOptions([
      { id: 2, nome: 'Zoologia' },
      { id: 1, nome: 'Álgebra' },
    ]),
    [
      { value: '1', label: 'Álgebra' },
      { value: '2', label: 'Zoologia' },
    ],
  );
});
