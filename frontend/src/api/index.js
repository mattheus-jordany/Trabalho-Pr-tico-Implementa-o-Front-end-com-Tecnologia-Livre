import { createApiClient } from './client.js';

export const api = createApiClient(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/');

export async function loadReferences(signal) {
  const [alunos, professores, cursos] = await Promise.all([
    api.list('alunos', { signal }),
    api.list('professores', { signal }),
    api.list('cursos', { signal }),
  ]);
  return { alunos, professores, cursos };
}
