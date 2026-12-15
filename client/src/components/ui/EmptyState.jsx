export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white/80 px-6 py-12 text-center">
      {icon && <div className="mb-3 text-mute">{icon}</div>}
      <h3 className="font-display text-lg text-ink">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-mute">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
