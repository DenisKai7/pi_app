import React, { useMemo, useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, CheckCircle2, Clock, UserPlus, X } from "lucide-react";
import type { ParticipantRecord } from "../types";

interface NameAutocompleteProps {
  records: ParticipantRecord[];
  value: string;
  onChange: (value: string) => void;
  onSelectRecord: (record: ParticipantRecord) => void;
  selectedRecord: ParticipantRecord | null;
  onClearSelection: () => void;
  loading: boolean;
}

export default function NameAutocomplete({
  records,
  value,
  onChange,
  onSelectRecord,
  selectedRecord,
  onClearSelection,
  loading,
}: NameAutocompleteProps) {
  const [open, setOpen] = useState<boolean>(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filtered = useMemo<ParticipantRecord[]>(() => {
    const q = value.trim().toLowerCase();
    if (!q) return records.slice(0, 8);
    return records
      .filter(
        (r) =>
          r.nama.toLowerCase().includes(q) ||
          (r.angkatan && r.angkatan.includes(q)),
      )
      .slice(0, 10);
  }, [records, value]);

  const handleSelect = (item: ParticipantRecord) => {
    onSelectRecord(item);
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative flex items-center">
        <Search
          size={17}
          className="pointer-events-none absolute left-4 text-neutral-400"
        />
        <input
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={
            loading
              ? "Memuat daftar peserta dari spreadsheet..."
              : "Cari nama peserta atau ketik angkatan (mis. 100)..."
          }
          className="w-full rounded-xl border border-neutral-200 bg-white py-3.5 pl-11 pr-11 text-[15px] font-medium text-neutral-900 placeholder:font-normal placeholder:text-neutral-400 transition-all duration-200 hover:border-neutral-300 focus:border-neutral-900 focus:outline-none focus:ring-4 focus:ring-neutral-900/5"
        />
        {(value || selectedRecord) && (
          <button
            type="button"
            onClick={() => {
              onClearSelection();
              setOpen(true);
            }}
            className="absolute right-3 rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-800"
            aria-label="Hapus pencarian"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.99 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_18px_40px_-15px_rgba(0,0,0,0.12)]"
          >
            <div className="max-h-72 overflow-y-auto py-1.5">
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <button
                    key={item.rowIndex}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-neutral-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-900">
                        {item.nama}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
                        ANGKATAN {item.angkatan || "—"} · BARIS #{item.rowIndex}
                      </p>
                    </div>
                    {item.status === "sudah" ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 size={12} />
                        Diambil
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-600">
                        <Clock size={12} />
                        Belum
                      </span>
                    )}
                  </button>
                ))
              ) : (
                <div className="flex items-center gap-3 px-4 py-4 text-sm text-neutral-500">
                  <UserPlus size={18} className="shrink-0 text-neutral-400" />
                  <div>
                    <p className="font-medium text-neutral-800">
                      Nama tidak ditemukan di daftar
                    </p>
                    <p className="text-xs text-neutral-500">
                      Lanjutkan mengisi formulir untuk menambahkan sebagai baris
                      baru.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
