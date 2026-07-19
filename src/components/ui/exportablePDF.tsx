import React from "react";
import { FileDown, Loader2 } from "lucide-react";
import { useExportPdf } from "./exportPdf";

interface ExportableSectionProps {
  /** Filename (without .pdf) for the downloaded file */
  filename: string;
  /** Label shown on the export button */
  buttonLabel?: string;
  /** Extra classes for the outer wrapper */
  className?: string;
  /** The normal, visible content of the card — untouched, never mutated. */
  children: React.ReactNode;
  /**
   * Optional dedicated markup used ONLY for the PDF capture (e.g. a plain
   * <table> instead of a custom grid/flex table component). If omitted,
   * `children` is duplicated off-screen and captured as-is.
   */
  exportContent?: React.ReactNode;
}

/**
 * Wrap any block of markup with this component to give it its own
 * "Export PDF" button. The button captures a hidden, off-screen COPY of
 * the content (either `exportContent` if provided, or `children`) — the
 * visible card on screen is never resized, re-styled, or otherwise
 * touched, so there's no flicker or "broken UI" moment during export.
 *
 * <ExportableSection
 *   filename={`installment-${plan.id}`}
 *   exportContent={<PlainTableVersion .../>}
 * >
 *   ...normal visible section content...
 * </ExportableSection>
 */
const ExportableSection: React.FC<ExportableSectionProps> = ({
  filename,
  buttonLabel = "Export PDF",
  className = "",
  children,
  exportContent,
}) => {
  const { ref, exportToPdf, isExporting } = useExportPdf<HTMLDivElement>();

  return (
    <div className={`relative ${className}`}>
      <div className="flex justify-end mb-2">
        <button
          type="button"
          onClick={() => exportToPdf({ filename })}
          disabled={isExporting}
          className="flex items-center gap-2 rounded-md bg-menuColor px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {isExporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileDown className="h-4 w-4" />
          )}
          {isExporting ? "Exporting..." : buttonLabel}
        </button>
      </div>

      {/* Visible content — rendered normally, never mutated for export */}
      {children}

      {/* Off-screen copy used ONLY for PDF capture. Positioned outside the
          viewport (not display:none, not visibility:hidden) so it still
          lays out and renders normally for html2canvas, but is invisible
          and non-interactive to the user. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: "-10000px",
          width: "max-content",
          pointerEvents: "none",
        }}
      >
        <div ref={ref} style={{ padding: "16px", background: "#ffffff" }}>
          {exportContent ?? children}
        </div>
      </div>
    </div>
  );
};

export default ExportableSection;
