import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import useAuth from "../../hooks/useAuth";

function DashboardLayout({ title, subtitle, children }) {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex min-h-screen">
        <div className="hidden lg:block">
          <Sidebar role={user?.role} />
        </div>

        {isSidebarOpen ? (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div className="w-72">
              <Sidebar role={user?.role} onClose={() => setIsSidebarOpen(false)} />
            </div>
            <button className="flex-1 bg-slate-950/50" onClick={() => setIsSidebarOpen(false)} />
          </div>
        ) : null}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Header title={title} subtitle={subtitle} onToggleSidebar={() => setIsSidebarOpen(true)} />
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
