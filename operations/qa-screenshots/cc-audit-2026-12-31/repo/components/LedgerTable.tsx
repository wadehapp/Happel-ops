import type { LedgerTable as LedgerTableData } from "@/lib/types";

export function LedgerTable({
  title,
  table,
  emptyLabel,
}: {
  title: string;
  table: LedgerTableData;
  emptyLabel: string;
}) {
  return (
    <section className="section">
      <h2>{title}</h2>
      <div className="table-wrap">
        {table.rows.length === 0 ? (
          <div className="empty-state">
            <p>{emptyLabel}</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                {table.headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, index) => (
                <tr key={`${title}-${index}`}>
                  {table.headers.map((header) => (
                    <td key={header} className="num">
                      {row[header] || "None"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
