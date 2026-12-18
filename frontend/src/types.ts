export type PickupStatus = "sudah" | "belum";

export interface ParticipantRecord {
  rowIndex: number;
  tanggal: string;
  nama: string;
  angkatan: string;
  fotoUrl: string;
  operator: string;
  status: PickupStatus;
}

export interface StatsSummary {
  total: number;
  pickedUp: number;
  remaining: number;
}

export interface PhotoFileInfo {
  name: string;
  size: number;
  mime: string;
  dataUrl: string;
}

export interface SubmittedRecord {
  rowIndex: number;
  tanggal: string;
  nama: string;
  angkatan: string;
  fotoUrl: string;
  operator: string;
}

export interface ListApiResponse {
  status: "ok" | "error";
  message?: string;
  total?: number;
  pickedUp?: number;
  remaining?: number;
  data?: ParticipantRecord[];
}

export interface SubmitPayload {
  mode: "update" | "append";
  rowIndex: number | null;
  tanggal: string;
  nama: string;
  angkatan: string;
  operator: string;
  photoBase64: string;
  photoMime: string;
}

export interface SubmitApiResponse {
  status: "ok" | "error";
  message?: string;
  record?: SubmittedRecord;
}
