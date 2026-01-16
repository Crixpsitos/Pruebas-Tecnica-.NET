type ApiErrorBody = {
  title?: string
  message?: string
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  status: number
  url: string
  body?: unknown

  constructor(message: string, status: number, url: string, body?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.url = url
    this.body = body
  }
}

async function readBodySafely(res: Response): Promise<unknown> {
  const contentType = res.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    try {
      return await res.json()
    } catch {
      return undefined
    }
  }

  try {
    return await res.text()
  } catch {
    return undefined
  }
}

export async function apiFetch<T>(
  input: string,
  init?: RequestInit & { signal?: AbortSignal },
): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!res.ok) {
    const body = await readBodySafely(res)
    const fallbackMessage = `HTTP ${res.status} al llamar ${input}`

    const message =
      typeof body === 'string'
        ? body
        : ((body as ApiErrorBody | undefined)?.message ??
          (body as ApiErrorBody | undefined)?.title ??
          fallbackMessage)

    throw new ApiError(message, res.status, input, body)
  }

  const contentType = res.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    return (await res.json()) as T
  }

  return undefined as T
}

export function toQueryString(params: Record<string, string | number | undefined | null>): string {
  const usp = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    usp.set(key, String(value))
  }
  const qs = usp.toString()
  return qs ? `?${qs}` : ''
}
