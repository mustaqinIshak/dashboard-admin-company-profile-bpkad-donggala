import { useState } from 'react';
import { useDashboardComplete } from '@/hooks/useDashboard';
import { useBidangs } from '@/hooks/useMasterData';
import { KpiCardGrid } from '@/components/dashboard/KpiCardGrid';
import { TrendKinerjaChart, TrendAnggaranChart } from '@/components/dashboard/TrendChart';
import { PerbandinganBidangChart } from '@/components/dashboard/PerbandinganBidangChart';
import { ForecastTable, ForecastSummary } from '@/components/dashboard/ForecastTable';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

const tahunSekarang = new Date().getFullYear();

function DashboardPage() {
  // const { user } = useAuthStore();
  const [selectedTahun, setSelectedTahun] = useState(tahunSekarang);
  const [selectedBidang, setSelectedBidang] = useState<number | undefined>();

  const { data: dashboardData, isLoading, error } = useDashboardComplete(
    selectedTahun,
    selectedBidang
  );

  const { data: bidangsResponse } = useBidangs(1, 100);
  const bidangs: any[] = Array.isArray(bidangsResponse?.data) ? bidangsResponse.data : [];

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
          <p className="text-gray-600">Memuat data dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">
        <h3 className="font-semibold">Error memuat dashboard</h3>
        <p className="text-sm">{(error as Error).message}</p>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-gray-700">
        Tidak ada data tersedia
      </div>
    );
  }

  const kpiIcons = {
    total_pagu: DollarSign,
    total_realisasi_anggaran: TrendingUp,
    serapan_persen: BarChart3,
    rata_rata_capaian: CheckCircle,
    menunggu_verifikasi: AlertCircle,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Kinerja</h1>
          <p className="mt-1 text-gray-600">
            Pantau capaian kinerja dan anggaran Tahun {selectedTahun}
            {selectedBidang && bidangs
              ? ` - ${bidangs.find((b) => b.id === selectedBidang)?.nama || ''}`
              : ' (Semua Bidang)'}
          </p>
        </div>
        <div className="flex gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Bidang
            </label>
            <select
              value={selectedBidang || ''}
              onChange={(e) =>
                setSelectedBidang(e.target.value ? parseInt(e.target.value) : undefined)
              }
              className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="">Semua Bidang</option>
              {bidangs?.map((bidang) => (
                <option key={bidang.id} value={bidang.id}>
                  {bidang.nama}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Tahun Anggaran
            </label>
            <select
              value={selectedTahun}
              onChange={(e) => setSelectedTahun(parseInt(e.target.value))}
              className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
            >
              {[tahunSekarang - 1, tahunSekarang, tahunSekarang + 1].map(
                (year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                )
              )}
            </select>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div>
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          Ringkasan Kinerja
        </h2>
        <KpiCardGrid
          cards={dashboardData.ringkasan.kpi_cards}
          icons={kpiIcons}
        />
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        <TrendKinerjaChart
          data={dashboardData.ringkasan.trend_per_triwulan}
          title="Tren Capaian Kinerja per Triwulan"
        />
        <TrendAnggaranChart
          data={dashboardData.ringkasan.trend_per_triwulan}
          title="Tren Serapan Anggaran per Triwulan"
        />
      </div>

      {/* Perbandingan Bidang */}
      <div>
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          Perbandingan Antar Bidang
        </h2>
        <PerbandinganBidangChart
          data={dashboardData.ringkasan.perbandingan_bidang}
          title="Persentase Serapan Anggaran & Capaian Kinerja"
        />
      </div>

      {/* Forecast Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Forecasting TW 3-4
        </h2>
        <ForecastSummary
          data={dashboardData.forecast.data}
          title="Ringkasan Status Risiko"
        />
        <ForecastTable
          data={dashboardData.forecast.data}
          title="Detail Proyeksi Capaian TW 3-4"
        />
      </div>

      {/* Realisasi Menunggu Verifikasi */}
      {dashboardData.ringkasan.realisasi_menunggu_verifikasi &&
        dashboardData.ringkasan.realisasi_menunggu_verifikasi.length > 0 && (
          <div className="rounded-lg border bg-blue-50 p-6">
            <h3 className="mb-3 font-semibold text-blue-900">
              📋 Realisasi Menunggu Verifikasi
            </h3>
            <div className="space-y-2">
              {dashboardData.ringkasan.realisasi_menunggu_verifikasi.slice(0, 5).map(
                (item: any) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded bg-white p-3"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {item.kerangka_kinerja?.indikator_nama ||
                          'Realisasi Kinerja'}
                      </p>
                      <p className="text-sm text-gray-600">
                        TW{item.triwulan} • {item.kerangka_kinerja?.bidang?.nama}
                      </p>
                    </div>
                    <span className="rounded bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-800">
                      Verifikasi Pending
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        )}
    </div>
  );
}

export default DashboardPage;
