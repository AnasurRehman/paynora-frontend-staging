import { useRef, useState, useCallback, RefObject } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas-pro";

/**
 * useExportPdf
 * -------------
 * Attach `ref` to an element and call `exportToPdf()` to download it as a
 * PDF. Designed to be used on an OFF-SCREEN node (see ExportableSection),
 * not the visible UI — so nothing needs to be mutated live and nothing
 * ever flickers/looks broken on screen.
 *
 * Usage:
 *   const { ref, exportToPdf, isExporting } = useExportPdf();
 *   <div ref={ref}>...content meant only for capture...</div>
 *   <button onClick={() => exportToPdf("ledger-summary")}>Export PDF</button>
 */

interface ExportOptions {
  /** Filename without extension. Defaults to "export". */
  filename?: string;
  /** Multiplier for render resolution (higher = sharper but bigger). */
  scale?: number;
  /** Page orientation. Defaults to "landscape". */
  orientation?: "portrait" | "landscape";
  /** Margin in mm applied to all sides. */
  marginMm?: number;
}

export function useExportPdf<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const exportToPdf = useCallback(
    async (filenameOrOptions?: string | ExportOptions) => {
      const node = ref.current;
      if (!node) {
        console.warn("useExportPdf: ref is not attached to any element yet.");
        return;
      }

      const options: ExportOptions =
        typeof filenameOrOptions === "string"
          ? { filename: filenameOrOptions }
          : (filenameOrOptions ?? {});

      const {
        filename = "export",
        scale = 2,
        marginMm = 10,
        orientation = "landscape",
      } = options;

      setIsExporting(true);

      // Yield to the browser for two animation frames so React actually
      // commits and PAINTS the loading spinner before we run the
      // synchronous, layout-heavy html2canvas work below. Without this,
      // the button can appear to "hang" for a moment before the spinner
      // shows up, since html2canvas blocks the main thread before its
      // first await point.
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );

      try {
        // Hide any elements explicitly marked as export-ignore (rarely
        // needed now that capture targets an off-screen, button-free node,
        // but kept as a safety net for custom exportContent).
        const ignoredEls =
          node.querySelectorAll<HTMLElement>("[data-pdf-ignore]");
        const prevDisplay: string[] = [];
        ignoredEls.forEach((el, i) => {
          prevDisplay[i] = el.style.display;
          el.style.display = "none";
        });

        const canvas = await html2canvas(node, {
          scale,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
        });

        ignoredEls.forEach((el, i) => {
          el.style.display = prevDisplay[i];
        });

        const imgData = canvas.toDataURL("image/png");

        const pdf = new jsPDF({
          orientation,
          unit: "mm",
          format: "a4",
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const usableWidth = pageWidth - marginMm * 2;
        const usableHeight = pageHeight - marginMm * 2;

        // Scale image to fit usable width, then paginate vertically if it's
        // taller than one page.
        const imgWidthMm = usableWidth;
        const imgHeightMm = (canvas.height * imgWidthMm) / canvas.width;

        if (imgHeightMm <= usableHeight) {
          pdf.addImage(
            imgData,
            "PNG",
            marginMm,
            marginMm,
            imgWidthMm,
            imgHeightMm,
          );
        } else {
          // Slice the tall canvas into page-sized chunks
          const pageHeightPx = (usableHeight * canvas.width) / imgWidthMm;
          let renderedHeightPx = 0;
          let pageIndex = 0;

          while (renderedHeightPx < canvas.height) {
            const sliceHeightPx = Math.min(
              pageHeightPx,
              canvas.height - renderedHeightPx,
            );

            const pageCanvas = document.createElement("canvas");
            pageCanvas.width = canvas.width;
            pageCanvas.height = sliceHeightPx;
            const ctx = pageCanvas.getContext("2d");
            if (ctx) {
              ctx.drawImage(
                canvas,
                0,
                renderedHeightPx,
                canvas.width,
                sliceHeightPx,
                0,
                0,
                canvas.width,
                sliceHeightPx,
              );
            }

            const pageImgData = pageCanvas.toDataURL("image/png");
            const sliceHeightMm = (sliceHeightPx * imgWidthMm) / canvas.width;

            if (pageIndex > 0) pdf.addPage();
            pdf.addImage(
              pageImgData,
              "PNG",
              marginMm,
              marginMm,
              imgWidthMm,
              sliceHeightMm,
            );

            renderedHeightPx += sliceHeightPx;
            pageIndex += 1;
          }
        }

        pdf.save(`${filename}.pdf`);
      } catch (err) {
        console.error("useExportPdf: failed to generate PDF", err);
      } finally {
        setIsExporting(false);
      }
    },
    [],
  );

  return { ref: ref as RefObject<T>, exportToPdf, isExporting };
}
