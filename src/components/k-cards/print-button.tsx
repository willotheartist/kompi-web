"use client";

import { Download } from "lucide-react";

/** Opens the browser's print dialog, where the page can be saved as a PDF. */
export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E3E5E7] bg-white px-4 text-[13.5px] font-medium text-[#151619] transition-colors hover:border-[#151619]">
      <Download size={15} /> Save as PDF
    </button>
  );
}
