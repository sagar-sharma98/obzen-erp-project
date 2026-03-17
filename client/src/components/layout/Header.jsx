import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Menu, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

function Header({ title, subtitle, onToggleSidebar }) {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const { activeAccountId, savedAccounts, user, switchAccount, removeSavedAccount, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="rounded-2xl bg-white p-3 text-slate-700 shadow-soft lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen((currentValue) => !currentValue)}
            className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-soft"
          >
            <div>
              <p className="text-sm font-semibold text-slate-800">{user?.fullName}</p>
              <p className="text-xs uppercase tracking-wide text-slate-400">{user?.role?.replaceAll("_", " ")}</p>
            </div>
            <ChevronDown size={16} className="text-slate-500" />
          </button>

          {isDropdownOpen ? (
            <div className="absolute right-0 z-30 mt-3 w-80 rounded-3xl bg-white p-4 shadow-soft">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Saved accounts</p>
                  <p className="text-xs text-slate-500">Switch between role profiles already logged in on this browser.</p>
                </div>
              </div>

              <div className="max-h-80 space-y-3 overflow-y-auto scrollbar-thin">
                {savedAccounts.map((account) => {
                  const isActive = account.accountId === activeAccountId;

                  return (
                    <div key={account.accountId} className={`rounded-2xl border p-3 ${isActive ? "border-brand-500 bg-brand-50" : "border-slate-200 bg-slate-50"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setIsDropdownOpen(false);
                            switchAccount(account.accountId);
                          }}
                          className="flex-1 text-left"
                        >
                          <p className="text-sm font-semibold text-slate-900">{account.user.fullName}</p>
                          <p className="mt-1 text-xs text-slate-500">{account.user.email}</p>
                          <p className="mt-2 text-xs uppercase tracking-wide text-slate-400">{account.user.role.replaceAll("_", " ")}</p>
                        </button>

                        <button
                          type="button"
                          onClick={() => removeSavedAccount(account.accountId)}
                          className="rounded-xl bg-rose-100 p-2 text-rose-700"
                          title="Remove account"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsDropdownOpen(false);
                  navigate("/login");
                }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-medium text-slate-700"
              >
                <Plus size={16} />
                Use another account
              </button>
            </div>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => logout()}
          className="flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
