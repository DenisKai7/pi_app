import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  CalendarDays,
  Hash,
  UserCheck,
  ArrowRight,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import NameAutocomplete from "./components/NameAutocomplete";
import FileDropzone from "./components/FileDropzone";
import SuccessState from "./components/SuccessState";
import {
  fetchRekapList,
  isGasUrlConfigured,
  submitPengambilan,
} from "./services/gasApi";
import type {
  ParticipantRecord,
  StatsSummary,
  PhotoFileInfo,
  SubmittedRecord,
  SubmitPayload,
} from "./types";

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function App() {
  const [records, setRecords] = useState<ParticipantRecord[]>([]);
  const [stats, setStats] = useState<StatsSummary>({
    total: 0,
    pickedUp: 0,
    remaining: 0,
  });
  const [loadingList, setLoadingList] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string>("");

  const [selectedRecord, setSelectedRecord] =
    useState<ParticipantRecord | null>(null);
  const [tanggal, setTanggal] = useState<string>(getTodayISO());
  const [nama, setNama] = useState<string>("");
  const [angkatan, setAngkatan] = useState<string>("");
  const [operator, setOperator] = useState<string>(
    () => localStorage.getItem("gsu_last_operator") || "",
  );
  const [photo, setPhoto] = useState<PhotoFileInfo | null>(null);

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>("");
  const [submittedRecord, setSubmittedRecord] =
    useState<SubmittedRecord | null>(null);

  const fetchData = useCallback(async () => {
    if (!isGasUrlConfigured()) {
      setLoadingList(false);
      setFetchError(
        "Periksa VITE_GAS_WEB_APP_URL di .env (format valid: https://script.google.com/macros/s/<ID>/exec).",
      );
      return;
    }

    setLoadingList(true);
    setFetchError("");
    try {
      const json = await fetchRekapList();
      if (json.status !== "ok") {
        throw new Error(json.message || "Gagal memuat data.");
      }
      setRecords(json.data || []);
      setStats({
        total: json.total || 0,
        pickedUp: json.pickedUp || 0,
        remaining: json.remaining || 0,
      });
    } catch (err) {
      setFetchError(
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke Google Sheets.",
      );
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSelectRecord = (item: ParticipantRecord) => {
    setSelectedRecord(item);
    setNama(item.nama);
    setAngkatan(item.angkatan || "");
    if (item.tanggal) setTanggal(item.tanggal);
    if (item.operator) setOperator(item.operator);
    setSubmitError("");
  };

  const handleClearSelection = () => {
    setSelectedRecord(null);
    setNama("");
    setAngkatan("");
    setTanggal(getTodayISO());
    setSubmitError("");
  };

  const handleResetAfterSubmit = () => {
    setSubmittedRecord(null);
    setSelectedRecord(null);
    setNama("");
    setAngkatan("");
    setPhoto(null);
    setTanggal(getTodayISO());
    setSubmitError("");
    fetchData();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");

    if (!nama.trim() || !tanggal || !operator.trim()) {
      setSubmitError(
        "Mohon lengkapi Tanggal, Nama Peserta, dan Nama Operator.",
      );
      return;
    }

    setSubmitting(true);
    try {
      localStorage.setItem("gsu_last_operator", operator.trim());

      const payload: SubmitPayload = {
        mode: selectedRecord ? "update" : "append",
        rowIndex: selectedRecord?.rowIndex ?? null,
        tanggal,
        nama: nama.trim().toUpperCase(),
        angkatan: angkatan.trim(),
        operator: operator.trim(),
        photoBase64: photo?.dataUrl || "",
        photoMime: photo?.mime || "",
      };

      const json = await submitPengambilan(payload);
      if (json.status !== "ok" || !json.record) {
        throw new Error(json.message || "Gagal menyimpan data ke spreadsheet.");
      }

      setSubmittedRecord(json.record);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengirim data.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const progressPercent =
    stats.total > 0 ? Math.round((stats.pickedUp / stats.total) * 100) : 0;

  return (
    <div className="min-h-screen px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-semibold text-neutral-700 shadow-xs">
              <ShieldCheck size={14} className="text-neutral-900" />
              PT Global Securindo Utama
            </div>
            <button
              type="button"
              onClick={fetchData}
              disabled={loadingList}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-900 disabled:opacity-50"
            >
              <RefreshCw
                size={12}
                className={loadingList ? "animate-spin" : ""}
              />
              Sinkron
            </button>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-[34px]">
            Rekapitulasi Pengambilan Ijazah
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-neutral-500">
            Pelatihan Gada Pratama Angkatan 100 – 111. Pilih nama peserta untuk
            memperbarui status serah terima langsung ke Google Sheets.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-neutral-200/80 bg-white/90 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Total Data
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-neutral-900">
                {stats.total || "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-200/80 bg-white/90 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Sudah Ambil
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-emerald-700">
                {stats.total ? stats.pickedUp : "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-200/80 bg-white/90 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Progress
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-neutral-900">
                {stats.total ? `${progressPercent}%` : "—"}
              </p>
            </div>
          </div>

          {stats.total > 0 && (
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200/70">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-[#141413]"
              />
            </div>
          )}
        </motion.header>

        <AnimatePresence mode="wait">
          {submittedRecord ? (
            <SuccessState
              key="success"
              record={submittedRecord}
              onReset={handleResetAfterSubmit}
            />
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6 rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.08)] sm:p-8"
            >
              {fetchError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{fetchError}</span>
                </div>
              )}

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-neutral-900">
                    Nama Peserta <span className="text-red-500">*</span>
                  </label>
                  {selectedRecord && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        selectedRecord.status === "sudah"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {selectedRecord.status === "sudah"
                        ? `Sudah tercatat · Baris #${selectedRecord.rowIndex}`
                        : `Baris #${selectedRecord.rowIndex}`}
                    </span>
                  )}
                </div>
                <NameAutocomplete
                  records={records}
                  value={nama}
                  loading={loadingList}
                  selectedRecord={selectedRecord}
                  onSelectRecord={handleSelectRecord}
                  onClearSelection={handleClearSelection}
                  onChange={(val) => {
                    setNama(val);
                    if (selectedRecord && val !== selectedRecord.nama) {
                      setSelectedRecord(null);
                    }
                  }}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-neutral-900">
                    <Hash size={14} className="text-neutral-400" />
                    Angkatan
                  </label>
                  <input
                    type="number"
                    min="100"
                    max="150"
                    value={angkatan}
                    onChange={(e) => setAngkatan(e.target.value)}
                    placeholder="Contoh: 100"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 font-mono text-[15px] text-neutral-900 placeholder:font-sans placeholder:text-neutral-400 transition-all hover:border-neutral-300 focus:border-neutral-900 focus:outline-none focus:ring-4 focus:ring-neutral-900/5"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-neutral-900">
                    <CalendarDays size={14} className="text-neutral-400" />
                    Tanggal Pengambilan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    required
                    className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 font-mono text-[14px] text-neutral-900 transition-all hover:border-neutral-300 focus:border-neutral-900 focus:outline-none focus:ring-4 focus:ring-neutral-900/5"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-neutral-900">
                  <UserCheck size={14} className="text-neutral-400" />
                  Nama Operator <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={operator}
                  onChange={(e) => setOperator(e.target.value)}
                  placeholder="Masukkan nama petugas yang menyerahkan ijazah"
                  required
                  className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-[15px] text-neutral-900 placeholder:text-neutral-400 transition-all hover:border-neutral-300 focus:border-neutral-900 focus:outline-none focus:ring-4 focus:ring-neutral-900/5"
                />
                <p className="mt-1.5 text-xs text-neutral-400">
                  Otomatis diingat di perangkat ini untuk input berikutnya.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-neutral-900">
                  Foto Serah Terima Ijazah
                </label>
                <FileDropzone
                  fileInfo={photo}
                  onFileChange={setPhoto}
                  onClear={() => setPhoto(null)}
                />
              </div>

              {submitError && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                >
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{submitError}</span>
                </motion.div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#141413] px-5 py-4 text-sm font-semibold text-white transition-all duration-200 hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Menyimpan ke spreadsheet...
                  </>
                ) : (
                  <>
                    Simpan Data Pengambilan
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <footer className="mt-6 text-center text-xs text-neutral-400">
          Terhubung langsung dengan Google Spreadsheet · Sheet{" "}
          <span className="font-mono">Rekapitulasi</span>
        </footer>
      </div>
    </div>
  );
}
