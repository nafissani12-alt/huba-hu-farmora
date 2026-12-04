"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-full bg-[#185632] px-6 py-2.5 font-bold text-white hover:bg-[#0f2e1d] print:hidden"
    >
      🖨 Print / Save as PDF
    </button>
  );
}
