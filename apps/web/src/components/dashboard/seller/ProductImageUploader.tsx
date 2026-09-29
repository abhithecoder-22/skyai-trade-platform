"use client";

import { useRef, useState } from "react";
import { useRequestProductImageUploadMutation, getErrorMessage } from "@/services";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

interface ImagePreview {
  /** Stable S3 key — what actually gets submitted with the product. */
  key: string;
  /** Local blob URL (new upload this session) or a signed URL (existing image). */
  url: string;
}

interface ProductImageUploaderProps {
  images: ImagePreview[];
  onChange: (images: ImagePreview[]) => void;
}

/** Lets a seller attach product photos: each file is uploaded directly to S3
 *  via a presigned PUT URL (POST /products/upload-image-url) — the file
 *  never passes through our API server. */
export function ProductImageUploader({ images, onChange }: ProductImageUploaderProps) {
  const [requestUploadUrl] = useRequestProductImageUploadMutation();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");

    const accepted = Array.from(files).filter((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(`"${file.name}" isn't a supported image type (use JPEG, PNG, or WebP).`);
        return false;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setError(`"${file.name}" is larger than 5MB.`);
        return false;
      }
      return true;
    });
    if (accepted.length === 0) return;

    setUploading(true);
    try {
      const uploaded: ImagePreview[] = [];
      for (const file of accepted) {
        const { data } = await requestUploadUrl({ fileName: file.name, contentType: file.type }).unwrap();
        const putResponse = await fetch(data.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!putResponse.ok) {
          throw new Error(`Upload failed for "${file.name}"`);
        }
        uploaded.push({ key: data.key, url: URL.createObjectURL(file) });
      }
      onChange([...images, ...uploaded]);
    } catch (err) {
      setError(getErrorMessage(err) || "Image upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = (key: string) => {
    onChange(images.filter((img) => img.key !== key));
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">Photos (optional)</label>

      {images.length > 0 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {images.map((img) => (
            <div key={img.key} className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element -- previews are blob:/signed S3 URLs, not static assets */}
              <img src={img.url} alt="Product" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => handleRemove(img.key)}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white opacity-0 transition group-hover:opacity-100"
                aria-label="Remove image"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join(",")}
        multiple
        onChange={(e) => void handleFiles(e.target.files)}
        disabled={uploading}
        className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200 disabled:opacity-50"
      />
      {uploading && <p className="text-xs text-slate-400">Uploading…</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
