import { NavLink } from "react-router-dom";
import { sidebarConfig } from "../../utils/constants";

function Sidebar({ role, onClose }) {
  const links = sidebarConfig[role] || [];

  return (
    <aside className="flex h-full w-72 flex-col bg-slate-950 px-5 py-6 text-white">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Obzen ERP</p>
        <h1 className="mt-2 text-2xl font-bold">Work Hub</h1>
      </div>

      <div className="space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                  isActive ? "bg-brand-500 text-white" : "text-slate-300 hover:bg-slate-900"
                }`
              }
            >
              <Icon size={18} />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
}

export default Sidebar;
