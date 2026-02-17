const Navbar = ({ userName, onLogout }) => {
  return (
    <header className="glass-card mb-6 flex flex-wrap items-center justify-between gap-4 p-5 fade-up md:p-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Task Dashboard</p>
        <h1 className="text-3xl font-extrabold text-slate-900">TaskFlow Lite</h1>
        <p className="mt-1 text-sm text-slate-500">Welcome back, {userName || "User"}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="badge-glow bg-teal-50 text-teal-700">Productive mode</span>
        <button onClick={onLogout} className="btn-danger">
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;
