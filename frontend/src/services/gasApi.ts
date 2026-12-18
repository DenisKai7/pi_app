import type {
  ListApiResponse,
  SubmitApiResponse,
  SubmitPayload,
} from "../types";

const REQUEST_TIMEOUT_MS = 20000;

export function getGasUrl(): string {
  return (import.meta.env.VITE_GAS_WEB_APP_URL ?? "").trim();
}

export function isGasUrlConfigured(): boolean {
  const url = getGasUrl();
  return (
    url.length > 0 &&
    /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/i.test(url)
  );
}

async function parseGasJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(
      `Respons GAS bukan JSON valid (HTTP ${response.status}). Periksa URL deployment dan izin "Who has access: Anyone".`,
    );
  }
}

export async function fetchRekapList(): Promise<ListApiResponse> {
  const baseUrl = getGasUrl();
  if (!baseUrl) {
    throw new Error("VITE_GAS_WEB_APP_URL belum diatur di file .env.");
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const url = new URL(baseUrl);
    url.searchParams.set("action", "list");

    const response = await fetch(url.toString(), {
      method: "GET",
      signal: controller.signal,
    });

    return await parseGasJson<ListApiResponse>(response);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error(
        "Koneksi ke Google Apps Script melebihi batas waktu (timeout).",
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function submitPengambilan(
  payload: SubmitPayload,
): Promise<SubmitApiResponse> {
  const baseUrl = getGasUrl();
  if (!baseUrl) {
    throw new Error("VITE_GAS_WEB_APP_URL belum diatur di file .env.");
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(baseUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    return await parseGasJson<SubmitApiResponse>(response);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error(
        "Pengiriman ke Google Apps Script timeout. Coba kompres ukuran foto.",
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}
