import type { InvoiceData } from "@/lib/invoice";

/** Renders the client template (InvoiceDocument, unchanged from the old repo) to a PDF blob in the browser. */
export async function pdfBlob(data: InvoiceData): Promise<Blob> {
  // @react-pdf is heavy and browser-only: load it the first time an invoice is previewed
  const [{ pdf }, { default: InvoiceDocument }] = await Promise.all([import("@react-pdf/renderer"), import("./InvoiceDocument")]);
  return pdf(<InvoiceDocument data={data} />).toBlob();
}
