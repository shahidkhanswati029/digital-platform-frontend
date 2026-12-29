export const SERVER_UNAVAILABLE_MESSAGE =
  "The server is not responding. Please wait a moment and try again.";

export const REQUEST_TIMEOUT_MESSAGE =
  "The request took too long. Please check your connection and try again.";

export class ApiRequestError extends Error {
  status?: number;
  code?: string;
  unavailable: boolean;

  constructor(
    message: string,
    options: { status?: number; code?: string; unavailable?: boolean } = {}
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.status = options.status;
    this.code = options.code;
    this.unavailable = Boolean(options.unavailable);
  }
}

export function isApiRequestError(error: unknown): error is ApiRequestError {
  return error instanceof ApiRequestError;
}

export function isUnauthorizedError(error: unknown) {
  return isApiRequestError(error) && (error.status === 401 || error.status === 403);
}

export function userFacingError(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (isApiRequestError(error)) return error.message;
  if (error instanceof Error) {
    const message = error.message || "";
    if (/failed to fetch|networkerror|load failed|fetch failed|econnrefused/i.test(message)) {
      return SERVER_UNAVAILABLE_MESSAGE;
    }
    if (/unexpected token|is not valid json|unexpected end of json/i.test(message)) {
      return SERVER_UNAVAILABLE_MESSAGE;
    }
    if (/aborted|timeout|timed out/i.test(message)) {
      return REQUEST_TIMEOUT_MESSAGE;
    }
    return message || fallback;
  }
  return fallback;
}

type JsonBody = {
  success?: boolean;
  error?: { message?: string; code?: string };
};

function unavailableForStatus(status: number) {
  return status === 0 || status === 502 || status === 503 || status === 504 || status >= 500;
}

export async function readApiJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  let json: (T & JsonBody) | null = null;

  if (text) {
    try {
      json = JSON.parse(text) as T & JsonBody;
    } catch {
      throw new ApiRequestError(SERVER_UNAVAILABLE_MESSAGE, {
        status: res.status,
        unavailable: true,
      });
    }
  }

  if (!res.ok || json?.success === false) {
    const apiMessage = json?.error?.message;
    const unavailable = unavailableForStatus(res.status) || !json;
    throw new ApiRequestError(
      apiMessage && !unavailableForStatus(res.status)
        ? apiMessage
        : unavailable
          ? SERVER_UNAVAILABLE_MESSAGE
          : apiMessage || `Request failed (${res.status})`,
      {
        status: res.status,
        code: json?.error?.code,
        unavailable,
      }
    );
  }

  if (json == null) {
    throw new ApiRequestError(SERVER_UNAVAILABLE_MESSAGE, {
      status: res.status,
      unavailable: true,
    });
  }

  return json;
}

export async function apiFetch<T>(
  input: string,
  init: RequestInit & { timeoutMs?: number } = {}
): Promise<T> {
  const { timeoutMs = 25000, ...requestInit } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(input, {
      ...requestInit,
      signal: requestInit.signal ?? controller.signal,
    });
    return await readApiJson<T>(res);
  } catch (error) {
    if (error instanceof ApiRequestError) throw error;
    throw new ApiRequestError(userFacingError(error), { unavailable: true });
  } finally {
    clearTimeout(timer);
  }
}
