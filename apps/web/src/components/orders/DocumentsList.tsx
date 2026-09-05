"use client";

import { useGetDocumentsByOrderQuery, useGetDocumentDownloadUrlMutation } from "@/services";

const LABELS: Record<string, string> = {
  INVOICE: "Commercial invoice",
  PACKING_LIST: "Packing list",
  CERTIFICATE_OF_ORIGIN: "Certificate of origin",
};

export function DocumentsList({ orderId }: { orderId: string }) {
  const { data, isLoading } = useGetDocumentsByOrderQuery(orderId);
  const [getDownloadUrl, { isLoading: isResolving }] = useGetDocumentDownloadUrlMutation();

  const documents = data?.data ?? [];

  if (isLoading) return <p className="text-sm text-slate-400">Loading documents…</p>;
  if (documents.length === 0) {
    return <p className="text-sm text-slate-400">Documents generate automatically once payment is confirmed.</p>;
  }

  const handleDownload = async (documentId: string) => {
    const result = await getDownloadUrl({ orderId, documentId }).unwrap();
    window.open(result.data.url, "_blank", "noopener,noreferrer");
  };

  return (
    <ul className="space-y-2">
      {documents.map((doc) => (
        <li key={doc.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3">
          <span className="text-sm font-medium text-slate-700">{LABELS[doc.type] ?? doc.type}</span>
          <button
            onClick={() => handleDownload(doc.id)}
            disabled={isResolving}
            className="text-sm font-medium text-brand-600 hover:text-brand-700 disabled:opacity-50"
          >
            Download
          </button>
        </li>
      ))}
    </ul>
  );
}
