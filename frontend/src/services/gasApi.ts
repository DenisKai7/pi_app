import type {
  ListApiResponse,
  SubmitApiResponse,
  SubmitPayload,
} from "../types";

const REQUEST_TIMEOUT_MS = 20000;
const ENV_KEY = ["VITE", "GAS", "WEB", "APP", "URL"].join("_");
const FALLBACK_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbz24cCRhH7LaGLZ78xxBYzqzTvh8QGNxvOP2V0EGn2B5cbHZJYYJzNLNuCD8uUWXM99/exec";

function readEndpoint(): string {
  const envMap = import.meta.env as Record<string, string | undefined>;
  const fromEnv = (envMap[ENV_KEY] ?? "").trim();
  return fromEnv || FALLBACK_ENDPOINT;
}

function hasValidEndpointFormat(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const u = new URL(rawUrl);
    const segments = u.pathname.split("/").filter(Boolean);
    return (
      u.protocol === "https:" &&
      u.hostname === "script.google.com" &&
      segments.length >= 2
    );
  } catch {
    return false;
  }
}

export function getGasUrl(): string {
  return readEndpoint();
}

export function isGasUrlConfigured(): boolean {
  return hasValidEndpointFormat(readEndpoint());
}

async function parseGasJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(
      `Respons layanan tidak valid (HTTP ${response.status}). Cek konfigurasi deployment dan akses publik.`,
    );
  }
}

export async function fetchRekapList(): Promise<ListApiResponse> {
  const baseUrl = readEndpoint();
  if (!hasValidEndpointFormat(baseUrl)) {
    throw new Error("Konfigurasi endpoint belum siap.");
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
      throw new Error("Koneksi melebihi batas waktu (timeout).");
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function submitPengambilan(
  payload: SubmitPayload,
): Promise<SubmitApiResponse> {
  const baseUrl = readEndpoint();
  if (!hasValidEndpointFormat(baseUrl)) {
    throw new Error("Konfigurasi endpoint belum siap.");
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
      throw new Error("Pengiriman timeout. Coba kompres ukuran foto.");
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}
