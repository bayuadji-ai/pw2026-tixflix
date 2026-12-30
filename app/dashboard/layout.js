import Sidebar from "./sidebar";

export default function DashboardLayout({ children }) {
  return (
    <div className="flex flex-col gap-6 p-6 md:flex-row">
      <Sidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
