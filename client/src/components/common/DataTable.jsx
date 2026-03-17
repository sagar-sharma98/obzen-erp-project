import EmptyState from "./EmptyState";

function DataTable({ columns, rows, actions }) {
  if (!rows.length) {
    return <EmptyState title="No data found" message="Records will appear here once you create them." />;
  }

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-soft">
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full">
          <thead className="bg-slate-50 text-left text-sm text-slate-500">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-5 py-4 font-medium">
                  {column.label}
                </th>
              ))}
              {actions ? <th className="px-5 py-4 font-medium">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row._id || row.id} className="border-t border-slate-100">
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 text-sm text-slate-700">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
                {actions ? <td className="px-5 py-4">{actions(row)}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 p-4 md:hidden">
        {rows.map((row) => (
          <div key={row._id || row.id} className="rounded-2xl border border-slate-200 p-4">
            {columns.map((column) => (
              <div key={column.key} className="mb-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">{column.label}</p>
                <div className="text-sm text-slate-700">{column.render ? column.render(row) : row[column.key]}</div>
              </div>
            ))}
            {actions ? <div className="mt-3">{actions(row)}</div> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export default DataTable;
