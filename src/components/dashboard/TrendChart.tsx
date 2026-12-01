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
  isMonetary?: boolean;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    compactDisplay: 'short',
  }).format(value);
};

const CustomTooltip = ({ active, payload, label, isMonetary }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded bg-white p-2 shadow-lg">
        <p className="font-semibold">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }}>
            {entry.name}: {isMonetary ? formatCurrency(entry.value) : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function TrendChart({ data, title, dataKeys, isMonetary = false }: TrendChartProps) {
  const defaultKeys = [
    { key: 'realisasi_kinerja_total', name: 'Realisasi Kinerja', color: '#3b82f6' },
    { key: 'target_kinerja_total', name: 'Target Kinerja', color: '#10b981' },
  ];

  const keys = dataKeys || defaultKeys;

  // Transform data for Recharts
  const chartData = data.map((item) => ({
    name: `TW${item.triwulan}`,
    target_kinerja_total: parseFloat(String(item.target_kinerja_total)) || 0,
    realisasi_kinerja_total: parseFloat(String(item.realisasi_kinerja_total)) || 0,
    target_anggaran_total: parseFloat(String(item.target_anggaran_total)) || 0,
    realisasi_anggaran_total: parseFloat(String(item.realisasi_anggaran_total)) || 0,
    persentase_capaian: parseFloat(String(item.persentase_capaian)) || 0,
    persentase_serapan: parseFloat(String(item.persentase_serapan)) || 0,
  }));

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      {title && <h3 className="mb-4 text-lg font-semibold">{title}</h3>}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip content={<CustomTooltip isMonetary={isMonetary} />} />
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
        { key: 'target_kinerja_total', name: 'Target Kinerja', color: '#10b981' },
        { key: 'realisasi_kinerja_total', name: 'Realisasi Kinerja', color: '#3b82f6' },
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
        { key: 'target_anggaran_total', name: 'Target Anggaran', color: '#f59e0b' },
        { key: 'realisasi_anggaran_total', name: 'Realisasi Anggaran', color: '#ef4444' },
      ]}
      isMonetary={true}
    />
  );
}
