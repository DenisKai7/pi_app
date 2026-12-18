import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, UploadCloud, Trash2, Image as ImageIcon } from "lucide-react";
import type { PhotoFileInfo } from "../types";

interface FileDropzoneProps {
  fileInfo: PhotoFileInfo | null;
  onFileChange: (file: PhotoFileInfo) => void;
  onClear: () => void;
}

export default function FileDropzone({
  fileInfo,
  onFileChange,
  onClear,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState<boolean>(false);

  const processFile = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string") {
        onFileChange({
          name: file.name,
          size: file.size,
          mime: file.type,
          dataUrl: result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const formatSize = (bytes: number): string => {
    if (!bytes) return "";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => processFile(e.target.files?.[0])}
      />

      <AnimatePresence mode="wait">
        {!fileInfo ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition-all duration-200 ${
              dragging
                ? "border-neutral-900 bg-neutral-100/80 scale-[1.01]"
                : "border-neutral-300 bg-neutral-50/60 hover:border-neutral-500 hover:bg-neutral-50"
            }`}
          >
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 shadow-xs transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-neutral-900">
              <UploadCloud size={20} />
            </div>
            <p className="text-sm font-semibold text-neutral-900">
              Unggah foto serah terima ijazah
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Tarik & lepas file JPG/PNG ke sini, atau klik untuk membuka
              kamera/galeri
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-[11px] font-medium text-neutral-600">
              <Camera size={12} />
              Otomatis tersimpan ke Google Drive
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-3"
          >
            <img
              src={fileInfo.dataUrl}
              alt="Pratinjau foto serah terima"
              className="h-20 w-20 shrink-0 rounded-xl border border-neutral-100 object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <ImageIcon size={13} />
                Siap diunggah
              </div>
              <p className="mt-0.5 truncate text-sm font-semibold text-neutral-900">
                {fileInfo.name}
              </p>
              <p className="font-mono text-[11px] text-neutral-500">
                {formatSize(fileInfo.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (inputRef.current) inputRef.current.value = "";
                onClear();
              }}
              className="rounded-xl p-2.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
              aria-label="Hapus foto"
            >
              <Trash2 size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
