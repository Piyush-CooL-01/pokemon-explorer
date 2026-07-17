import { cn, capitalize } from '@/lib/utils'
import { getTypeColor } from '@/lib/type-colors'

interface TypeBadgeProps {
  type: string
  size?: 'sm' | 'md'
}

export function TypeBadge({ type, size = 'md' }: TypeBadgeProps) {
  const colors = getTypeColor(type)
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-medium capitalize',
        colors.bg,
        colors.text,
        colors.border,
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
      )}
    >
      {type}
    </span>
  )
}

interface TypeBadgesProps {
  types: string[]
  size?: 'sm' | 'md'
}

export function TypeBadges({ types, size = 'md' }: TypeBadgesProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {types.map((type) => (
        <TypeBadge key={type} type={type} size={size} />
      ))}
    </div>
  )
}

export function TypeLabel({ type }: { type: string }) {
  return <span className="capitalize">{capitalize(type)}</span>
}
