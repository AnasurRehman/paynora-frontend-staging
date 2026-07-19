import React from "react";

export interface ExportTableColumn<T> {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  render?: (row: T) => React.ReactNode;
}

interface ExportPlainTableProps<T> {
  columns: ExportTableColumn<T>[];
  data: T[];
  /** Font size for the table, in px. Defaults to 11. */
  fontSize?: number;
}

/**
 * A plain, dependency-free <table> meant only for PDF capture. Deliberately
 * avoids any custom table component (grid/flex-based layouts, virtualized
 * rows, responsive column hiding, etc.) since those don't always render
 * predictably through html2canvas. Never shown on screen — only rendered
 * off-screen for export.
 */
function ExportPlainTable<T extends Record<string, any>>({
  columns,
  data,
  fontSize = 11,
}: ExportPlainTableProps<T>) {
  return (
    <table
      style={{
        borderCollapse: "collapse",
        fontSize: `${fontSize}px`,
        fontFamily: "inherit",
        color: "#1f2937",
      }}
    >
      <thead>
        <tr>
          {columns.map((col) => (
            <th
              key={col.key}
              style={{
                border: "1px solid #d1d5db",
                background: "#f3f4f6",
                padding: "4px 10px",
                textAlign: col.align ?? "center",
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i}>
            {columns.map((col) => (
              <td
                key={col.key}
                style={{
                  border: "1px solid #e5e7eb",
                  padding: "4px 10px",
                  textAlign: col.align ?? "center",
                  whiteSpace: "nowrap",
                }}
              >
                {col.render
                  ? col.render(row)
                  : (row[col.key] as React.ReactNode)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default ExportPlainTable;
