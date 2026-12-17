"use client";

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary cursor-pointer border-0">
      Print or save as PDF
    </button>
  );
}
