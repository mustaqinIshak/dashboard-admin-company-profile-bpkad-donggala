import type { ForecastData } from '@/types';
import clsx from 'clsx';

interface ForecastTableProps {
  data: ForecastData[];
  title?: string;
  compact?: boolean;
}

function getRiskBadgeColor(status: string) {
  switch (status) {
    case 'On Track':
      return 'bg-green-100 text-green-800';
    case 'Perlu Perhatian':
      return 'bg-yellow-100 text-yellow-800';
    case 'Berisiko Tidak Tercapai':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export function ForecastTable({ data, title, compact }: ForecastTableProps) {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-6 text-center text-gray-500">
        Tidak ada data forecasting tersedia
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      {title && <h3 className="mb-4 text-lg font-semibold">{title}</h3>}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="px-4 py-2 text-left font-semibold text-gray-700">
                Indikator
              </th>
              <th className="px-4 py-2 text-center font-semibold text-gray-700">
                Target
              </th>
              {!compact && (
                <>
                  <th className="px-4 py-2 text-center font-semibold text-gray-700">
                    Realisasi s/d TW2
                  </th>
                  <th className="px-4 py-2 text-center font-semibold text-gray-700">
                    Proyeksi TW4
                  </th>
                </>
              )}
              <th className="px-4 py-2 text-center font-semibold text-gray-700">
                % Proyeksi
              </th>
              <th className="px-4 py-2 text-center font-semibold text-gray-700">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, idx) => (
              <tr key={idx} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="max-w-xs truncate text-gray-900">
                    {item.kerangka_nama || `Kerangka ${item.kerangka_id}`}
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.sifat_indikator === 'kumulatif'
                      ? 'Kumulatif'
                      : 'Non-Kumulatif'}
                  </div>
                </td>
                <td className="px-4 py-3 text-center text-gray-900">
                  {item.target_capaian}
                </td>
                {!compact && (
                  <>
                    <td className="px-4 py-3 text-center text-gray-700">
                      {item.realisasi_kinerja_hingga_tw2}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-gray-900">
                      {item.proyeksi_capaian_tw4}
                    </td>
                  </>
                )}
                <td className="px-4 py-3 text-center font-semibold text-gray-900">
                  {item.capaian_projected_pct || '0%'}
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={clsx(
                      'inline-block rounded px-2 py-1 font-semibold',
                      getRiskBadgeColor(item.risk_status)
                    )}
                  >
                    {item.risk_status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface ForecastSummaryProps {
  data: ForecastData[];
  title?: string;
}

export function ForecastSummary({ data, title }: ForecastSummaryProps) {
  if (!data || data.length === 0) {
    return null;
  }

  const summary = {
    total: data.length,
    onTrack: data.filter((d) => d.risk_status === 'On Track').length,
    perluPerhatian: data.filter(
      (d) => d.risk_status === 'Perlu Perhatian'
    ).length,
    berisiko: data.filter(
      (d) => d.risk_status === 'Berisiko Tidak Tercapai'
    ).length,
  };

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      {title && <h3 className="mb-4 text-lg font-semibold">{title}</h3>}
      <div className="grid grid-cols-4 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">{summary.total}</p>
          <p className="text-sm text-gray-600">Total Kerangka</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-600">
            {summary.onTrack}
          </p>
          <p className="text-sm text-gray-600">On Track</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-yellow-600">
            {summary.perluPerhatian}
          </p>
          <p className="text-sm text-gray-600">Perlu Perhatian</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-red-600">{summary.berisiko}</p>
          <p className="text-sm text-gray-600">Berisiko</p>
        </div>
      </div>
    </div>
  );
}
