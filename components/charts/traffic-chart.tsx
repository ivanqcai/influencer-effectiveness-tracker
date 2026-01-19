'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TrafficData } from '@/types';

interface TrafficChartProps {
  data: TrafficData[];
  title?: string;
}

export default function TrafficChart({ data, title = 'Traffic Over Time' }: TrafficChartProps) {
  // Group data by date and sum metrics
  const groupedData = data.reduce((acc: any, item) => {
    const date = item.date;
    if (!acc[date]) {
      acc[date] = {
        date,
        sessions: 0,
        users: 0,
        pageViews: 0,
        revenue: 0,
      };
    }
    acc[date].sessions += item.sessions;
    acc[date].users += item.users;
    acc[date].pageViews += item.pageViews;
    acc[date].revenue += item.revenue || 0;
    return acc;
  }, {});

  const chartData = Object.values(groupedData).sort((a: any, b: any) =>
    a.date.localeCompare(b.date)
  );

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="sessions"
            stroke="#3b82f6"
            strokeWidth={2}
            name="Sessions"
          />
          <Line
            type="monotone"
            dataKey="users"
            stroke="#10b981"
            strokeWidth={2}
            name="Users"
          />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#f59e0b"
            strokeWidth={2}
            name="Revenue ($)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
