export default function StatCard({ label, value, icon: Icon, iconColor = 'text-indigo-500', footer }) {
  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="flex justify-between items-center text-sm text-slate-500 dark:text-slate-400">
        <span>{label}</span>
        {Icon && <Icon className={iconColor} size={18} />}
      </div>
      <div className="text-3xl font-bold mt-2 tracking-tight">{value}</div>
      {footer && <div className="mt-2">{footer}</div>}
    </div>
  );
}
