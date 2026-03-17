const colorMap = {
  Active: "bg-emerald-100 text-emerald-700",
  Inactive: "bg-slate-200 text-slate-700",
  Present: "bg-emerald-100 text-emerald-700",
  Absent: "bg-rose-100 text-rose-700",
  Leave: "bg-amber-100 text-amber-700",
  Pending: "bg-slate-200 text-slate-700",
  "In Progress": "bg-sky-100 text-sky-700",
  Completed: "bg-emerald-100 text-emerald-700",
  New: "bg-violet-100 text-violet-700",
  Contacted: "bg-sky-100 text-sky-700",
  Negotiation: "bg-amber-100 text-amber-700",
  Closed: "bg-emerald-100 text-emerald-700",
  Lost: "bg-rose-100 text-rose-700",
  Draft: "bg-slate-200 text-slate-700",
  Sent: "bg-sky-100 text-sky-700",
  Accepted: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-rose-100 text-rose-700",
  Paid: "bg-emerald-100 text-emerald-700",
  "Partially Paid": "bg-amber-100 text-amber-700",
};

function StatusBadge({ value }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${colorMap[value] || "bg-slate-100 text-slate-700"}`}>
      {value}
    </span>
  );
}

export default StatusBadge;
