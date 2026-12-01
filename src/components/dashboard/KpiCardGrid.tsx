import type { DashboardKpiCard } from '@/types';
import type { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface KpiCardProps {
  card: DashboardKpiCard;
  icon?: LucideIcon;
}

export function KpiCard({ card, icon: Icon }: KpiCardProps) {
  const bgColor = card.color || 'bg-blue-50';
  const textColor = card.color
    ? card.color.replace('bg-', 'text-').replace('-50', '-600')
    : 'text-blue-600';
  const borderColor = card.color
    ? card.color.replace('bg-', 'border-').replace('-50', '-200')
    : 'border-blue-200';

  return (
    <div
      className={clsx(
        'rounded-lg border p-6 shadow-sm',
        bgColor,
        borderColor,
        'border-l-4'
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{card.label}</p>
          <p className={clsx('mt-2 text-2xl font-bold', textColor)}>
            {card.formatted || card.value}
          </p>
          {card.status && (
            <p className="mt-2 text-xs font-semibold text-gray-500">
              {card.status}
            </p>
          )}
        </div>
        {Icon && <Icon className={clsx('h-8 w-8', textColor)} />}
      </div>
    </div>
  );
}

interface KpiCardGridProps {
  cards: DashboardKpiCard[];
  icons?: Record<string, LucideIcon>;
}

export function KpiCardGrid({ cards, icons }: KpiCardGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
      {cards.map((card, idx) => {
        const iconKey = card.label
          ?.toLowerCase()
          .replace(/\s+/g, '_')
          .replace(/[^\w_]/g, '');
        const icon = icons?.[iconKey || ''];
        return <KpiCard key={idx} card={card} icon={icon} />;
      })}
    </div>
  );
}
