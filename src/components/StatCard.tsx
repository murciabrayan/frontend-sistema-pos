export function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <article className="stat-card">
      <span>{label}</span>
      <strong style={{ color: accent }}>{value}</strong>
    </article>
  );
}
