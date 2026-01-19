'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { LocationMetrics } from '@/types';

interface LocationChartProps {
  data: LocationMetrics[];
  title?: string;
}

export default function LocationChart({
  data,
  title = 'Performance by Location',
}: LocationChartProps) {
  const chartData = data.map((item) => ({
    name: item.location.city,
    sessions: item.sessions,
    revenue: item.revenue,
    conversions: item.conversions,
  }));

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="sessions" fill="#3b82f6" name="Sessions" />
          <Bar dataKey="revenue" fill="#10b981" name="Revenue ($)" />
          <Bar dataKey="conversions" fill="#f59e0b" name="Conversions" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
