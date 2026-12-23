export class NexoRequestError extends Error {
  constructor(message, { status = 0, retryable = false } = {}) {
    super(message);
    this.name = "NexoRequestError";
    this.status = status;
    this.retryable = retryable;
  }
}

export async function readNexoJson(response, fallbackMessage = "Não consegui concluir agora. Tente novamente em instantes.") {
  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (["AbortError", "TimeoutError"].includes(error?.name)) throw error;
    throw new NexoRequestError(fallbackMessage, { status: response.status, retryable: response.status >= 500 || response.ok });
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new NexoRequestError(fallbackMessage, { status: response.status, retryable: true });
  }
  if (!response.ok) {
    const messages = {
      400: "Confira sua mensagem e tente novamente.",
      401: "A chave não confere ou a sessão expirou. Desbloqueie o Nexo Core novamente.",
      403: "Desbloqueie o Nexo Core para continuar.",
      429: "Muitas tentativas em pouco tempo. Aguarde alguns minutos para continuar.",
    };
    throw new NexoRequestError(messages[response.status] || fallbackMessage, {
      status: response.status,
      retryable: response.status >= 500,
    });
  }
  return data;
}

export function friendlyNexoError(error) {
  if (error instanceof NexoRequestError) return error.message;
  if (error?.name === "TimeoutError") return "A resposta demorou mais que o esperado. Tente novamente ou fale com a equipe.";
  return "Não consegui me conectar agora. Confira sua conexão e tente novamente.";
}

export async function requestNexoReply(endpoint, payload, { signal, headers = {}, fetcher = fetch } = {}) {
  const request = async (body) => {
    const response = await fetcher(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal,
    });
    const data = await readNexoJson(response);
    if (typeof data.reply !== "string" || !data.reply.trim()) {
      throw new NexoRequestError("O Nexo não conseguiu preparar a resposta. Tente novamente.", { retryable: true });
    }
    return {
      ...data,
      options: Array.isArray(data.options) ? data.options.filter((option) => typeof option === "string").slice(0, 3) : [],
    };
  };

  return request(payload);
}
