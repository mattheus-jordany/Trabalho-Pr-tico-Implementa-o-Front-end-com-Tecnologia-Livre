export class ApiError extends Error {
  constructor(message, status = 0, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

function errorMessage(value) {
  if (Array.isArray(value)) return value.map(errorMessage).join(' ');
  if (value && typeof value === 'object') return Object.values(value).map(errorMessage).join(' ');
  return String(value ?? '');
}

export function createApiClient(baseUrl, fetcher = globalThis.fetch) {
  const base = new URL(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);

  async function request(path, { body, headers, ...options } = {}) {
    const multipart = body instanceof FormData;
    let response;
    try {
      response = await fetcher(new URL(path, base), {
        ...options,
        headers: {
          Accept: 'application/json',
          ...(body && !multipart ? { 'Content-Type': 'application/json' } : {}),
          ...headers,
        },
        ...(body ? { body: multipart ? body : JSON.stringify(body) } : {}),
      });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw new ApiError('Não foi possível conectar à API. Confira se o backend está em execução.');
    }

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      throw new ApiError(
        'A API retornou uma resposta inesperada. Tente novamente.',
        response.status,
      );
    }

    if (!response.ok) {
      const fields =
        data && typeof data === 'object'
          ? Object.fromEntries(
              Object.entries(data).map(([key, value]) => [key, errorMessage(value)]),
            )
          : {};
      const message =
        fields.detail ||
        fields.non_field_errors ||
        (response.status === 400
          ? 'Revise os campos indicados e tente novamente.'
          : response.status === 404
            ? 'O registro solicitado não foi encontrado.'
            : 'Não foi possível concluir a operação. Tente novamente.');
      throw new ApiError(message, response.status, fields);
    }
    return data;
  }

  return {
    async list(resource, options) {
      const data = await request(`${resource}/`, options);
      if (!Array.isArray(data)) throw new ApiError('O formato da listagem recebida não é válido.');
      return data;
    },
    create: (resource, body) => request(`${resource}/`, { method: 'POST', body }),
    update: (resource, id, body) =>
      request(`${resource}/${encodeURIComponent(id)}/`, { method: 'PATCH', body }),
    getTcc: (id, options) => request(`tccs/${encodeURIComponent(id)}/`, options),
    createTcc: (body) => request('tccs/', { method: 'POST', body }),
    updateStatus: (id, status) =>
      request(`tccs/${encodeURIComponent(id)}/`, {
        method: 'PATCH',
        body: { status },
      }),
    getStatistics: (options) => request('tccs/estatisticas/', options),
    fileUrl(path) {
      if (!path) return null;
      try {
        const url = new URL(path, base.origin);
        return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
      } catch {
        return null;
      }
    },
  };
}
