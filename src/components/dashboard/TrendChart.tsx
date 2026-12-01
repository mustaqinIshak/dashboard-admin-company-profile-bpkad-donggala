import type { TrendTriwulan } from '@/types';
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

interface TrendChartProps {
  data: TrendTriwulan[];
  title?: string;
  dataKeys?: Array<{
    key: string;
    name: string;
    color: string;
  }>;
}

export function TrendChart({ data, title, dataKeys }: TrendChartProps) {
  const defaultKeys = [
    { key: 'realisasi_kinerja', name: 'Realisasi Kinerja', color: '#3b82f6' },
    { key: 'target_kinerja', name: 'Target Kinerja', color: '#10b981' },
  ];

  const keys = dataKeys || defaultKeys;

  // Transform data for Recharts
  const chartData = data.map((item) => ({
    name: `TW${item.triwulan}`,
    target_kinerja: parseFloat(item.target_kinerja) || 0,
    realisasi_kinerja: parseFloat(item.realisasi_kinerja) || 0,
    target_anggaran: parseFloat(item.target_anggaran) || 0,
    realisasi_anggaran: parseFloat(item.realisasi_anggaran) || 0,
    persentase_capaian_kinerja: parseFloat(item.persentase_capaian_kinerja) || 0,
    persentase_serapan: parseFloat(item.persentase_serapan) || 0,
  }));

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      {title && <h3 className="mb-4 text-lg font-semibold">{title}</h3>}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          {keys.map((key) => (
            <Line
              key={key.key}
              type="monotone"
              dataKey={key.key}
              stroke={key.color}
              name={key.name}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

interface TrendKinerjaChartProps {
  data: TrendTriwulan[];
  title?: string;
}

export function TrendKinerjaChart({ data, title }: TrendKinerjaChartProps) {
  return (
    <TrendChart
      data={data}
      title={title || 'Tren Capaian Kinerja per Triwulan'}
      dataKeys={[
        { key: 'target_kinerja', name: 'Target Kinerja', color: '#10b981' },
        { key: 'realisasi_kinerja', name: 'Realisasi Kinerja', color: '#3b82f6' },
      ]}
    />
  );
}

interface TrendAnggaranChartProps {
  data: TrendTriwulan[];
  title?: string;
}

export function TrendAnggaranChart({ data, title }: TrendAnggaranChartProps) {
  return (
    <TrendChart
      data={data}
      title={title || 'Tren Serapan Anggaran per Triwulan'}
      dataKeys={[
        { key: 'target_anggaran', name: 'Target Anggaran', color: '#f59e0b' },
        { key: 'realisasi_anggaran', name: 'Realisasi Anggaran', color: '#ef4444' },
      ]}
    />
  );
}
