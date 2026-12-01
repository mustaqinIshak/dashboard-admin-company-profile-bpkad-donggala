import type { PerbandinganBidang } from '@/types';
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

interface PerbandinganBidangChartProps {
  data: PerbandinganBidang[];
  title?: string;
}

export function PerbandinganBidangChart({
  data,
  title,
}: PerbandinganBidangChartProps) {
  // Transform data for Recharts
  const chartData = data.map((item) => ({
    name: item.bidang_nama,
    serapan: parseFloat(String(item.persentase_serapan_anggaran)) || 0,
    capaian: parseFloat(String(item.persentase_capaian_kinerja)) || 0,
  }));

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      {title && <h3 className="mb-4 text-lg font-semibold">{title}</h3>}
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 200, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" width={190} />
          <Tooltip />
          <Legend />
          <Bar dataKey="serapan" fill="#ef4444" name="% Serapan Anggaran" />
          <Bar dataKey="capaian" fill="#3b82f6" name="% Capaian Kinerja" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
