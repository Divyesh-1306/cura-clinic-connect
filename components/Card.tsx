import { cn } from '@/lib/utils';

interface CardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
  className?: string;
}

export default function Card({ title, value, icon, trend, trendUp, className }: CardProps) {
  return (
    <div className={cn(
      'bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow',
      className
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {trend && (
            <p className={cn(
              'text-sm mt-2 font-medium',
              trendUp ? 'text-green-600' : 'text-red-600'
            )}>
              {trend}
            </p>
          )}
        </div>
        {icon && (
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
