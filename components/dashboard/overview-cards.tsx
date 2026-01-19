'use client';

interface OverviewCardsProps {
  totalInfluencers: number;
  totalSessions: number;
  totalRevenue: number;
  avgConversionRate: number;
}

export default function OverviewCards({
  totalInfluencers,
  totalSessions,
  totalRevenue,
  avgConversionRate,
}: OverviewCardsProps) {
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(num);
  };

  const cards = [
    {
      title: 'Total Influencers',
      value: formatNumber(totalInfluencers),
      icon: '👥',
    },
    {
      title: 'Total Sessions',
      value: formatNumber(totalSessions),
      icon: '📊',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      icon: '💰',
    },
    {
      title: 'Avg Conversion Rate',
      value: `${avgConversionRate.toFixed(2)}%`,
      icon: '🎯',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white p-6 rounded-lg shadow-md border border-gray-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
            <div className="text-3xl">{card.icon}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
