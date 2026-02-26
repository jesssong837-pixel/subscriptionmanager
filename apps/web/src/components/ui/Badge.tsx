interface BadgeProps {
  children: React.ReactNode;
  color?: string;
  variant?: 'solid' | 'soft';
  size?: 'sm' | 'md';
}

export default function Badge({ children, color = '#6366F1', variant = 'soft', size = 'sm' }: BadgeProps) {
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm';

  if (variant === 'solid') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full font-medium text-white ${padding}`}
        style={{ backgroundColor: color }}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${padding}`}
      style={{ backgroundColor: `${color}18`, color }}
    >
      {children}
    </span>
  );
}
