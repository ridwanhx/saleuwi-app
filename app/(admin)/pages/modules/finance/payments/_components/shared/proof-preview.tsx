"use client";

import { ExternalLink, FileText } from "lucide-react";
import Image from "next/image";

type ProofPreviewProps = {
  src: string;
  fileName: string;
  mimeType?: string | null;
  /** Jika diisi, tampilkan tombol/tautan untuk membuka file ukuran penuh di tab baru. */
  href?: string;
  maxHeightClass?: string;
};

export function ProofPreview({
  src,
  fileName,
  mimeType,
  href,
  maxHeightClass = "max-h-60",
}: ProofPreviewProps) {
  const isImage =
    mimeType?.startsWith("image/") ?? /\.(jpe?g|png|webp|gif)$/i.test(fileName);

  return (
    <div className="overflow-hidden rounded-md border border-border bg-muted/30">
      {isImage ? (
        <div className="flex items-center justify-center bg-muted/40 p-2">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full"
              title="Klik untuk membuka ukuran penuh"
            >
              <Image
                width={100}
                height={100}
                src={src}
                alt={`Bukti transfer: ${fileName}`}
                className={`mx-auto ${maxHeightClass} w-auto rounded object-contain`}
              />
            </a>
          ) : (
            <Image
                width={100}
                height={100}
              src={src}
              alt={`Pratinjau bukti transfer: ${fileName}`}
              className={`mx-auto ${maxHeightClass} w-auto rounded object-contain`}
            />
          )}
        </div>
      ) : (
        <div className="flex items-center gap-3 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium">{fileName}</p>
            <p className="text-xs text-muted-foreground">Dokumen PDF</p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-border bg-background/80 px-3 py-2 text-xs">
        <span className="truncate text-muted-foreground" title={fileName}>
          {fileName}
        </span>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline"
          >
            Buka
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}