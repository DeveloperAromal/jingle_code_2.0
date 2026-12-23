import type { ReactNode } from "react";

type Column<T> = {
  label: string;
  isNumber?: boolean;
  render: (row: T) => ReactNode;
};

type DataTableProps<T> = {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => number;
  isHighlighted?: (row: T) => boolean;
};

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  isHighlighted,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            {columns.map(({ label, isNumber }) => (
              <th
                key={label}
                scope="col"
                className={`py-2.5 pr-6 font-normal whitespace-nowrap last:pr-0 ${isNumber ? "text-right" : ""}`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className={`border-b border-border ${isHighlighted?.(row) ? "font-semibold" : ""}`}
            >
              {columns.map(({ label, isNumber, render }) => (
                <td
                  key={label}
                  className={`h-14 pr-6 whitespace-nowrap last:pr-0 ${isNumber ? "text-right tabular-nums" : ""}`}
                >
                  {render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
