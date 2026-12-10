import axios from "axios";

function toError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const message =
      (error.response?.data as { message?: string } | undefined)?.message ||
      error.message;

    return new Error(status ? `Request failed (${status}): ${message}` : message);
  }

  return error instanceof Error ? error : new Error("Request failed");
}

export async function apiGet<T>(
  url: string,
  options: { signal?: AbortSignal; timeout?: number } = {},
): Promise<T> {
  try {
    const response = await axios.get<T>(
      `/api/data?url=${encodeURIComponent(url)}`,
      { timeout: options.timeout ?? 15000, signal: options.signal },
    );

    return response.data;
  } catch (error) {
    throw toError(error);
  }
}
