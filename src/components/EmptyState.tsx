interface EmptyStateProps {
  title: string
  subtitle: string
  icon?: string
}

export default function EmptyState({ title, subtitle, icon = "⚠️" }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8">
      <div className="text-6xl mb-4">{icon}</div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-2">{title}</h2>
      <p className="text-gray-600 max-w-md">{subtitle}</p>
    </div>
  )
}