import React from "react";
import { motion } from "framer-motion";
import { Check, ExternalLink, Plus } from "lucide-react";
import type { SubmittedRecord } from "../types";

interface SuccessStateProps {
  record: SubmittedRecord;
  onReset: () => void;
}

export default function SuccessState({ record, onReset }: SuccessStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.08)]"
    >
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          type: "spring",
          stiffness: 320,
          damping: 20,
          delay: 0.08,
        }}
        className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#141413] text-white"
      >
        <Check size={24} strokeWidth={2.5} />
      </motion.div>

      <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
        Serah terima tercatat
      </h2>
      <p className="mt-1.5 text-sm text-neutral-500">
        Data telah disinkronkan ke sheet{" "}
        <span className="font-mono font-medium text-neutral-800">
          Rekapitulasi
        </span>{" "}
        baris #{record.rowIndex}.
      </p>

      <div className="my-6 divide-y divide-neutral-100 rounded-2xl border border-neutral-200/80 bg-neutral-50/70">
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <span className="text-neutral-500">Nama Peserta</span>
          <span className="font-semibold text-neutral-900">{record.nama}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <span className="text-neutral-500">Angkatan</span>
          <span className="font-mono font-medium text-neutral-900">
            {record.angkatan || "—"}
          </span>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <span className="text-neutral-500">Tanggal Ambil</span>
          <span className="font-mono font-medium text-neutral-900">
            {record.tanggal}
          </span>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <span className="text-neutral-500">Nama Operator</span>
          <span className="font-semibold text-neutral-900">
            {record.operator}
          </span>
        </div>
        {record.fotoUrl && (
          <div className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="text-neutral-500">Dokumentasi</span>
            <a
              href={record.fotoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
            >
              Lihat di Drive
              <ExternalLink size={13} />
            </a>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onReset}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#141413] px-5 py-3.5 text-sm font-semibold text-white transition-all hover:bg-neutral-800 active:scale-[0.99]"
      >
        <Plus size={16} />
        Input pengambilan berikutnya
      </button>
    </motion.div>
  );
}
