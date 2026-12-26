import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api';
import type {
  ForecastItem,
  ForecastPagination,
  ForecastQueryParams,
  ForecastSummary,
} from '../types';

export interface ForecastPaginatedResult {
  items: ForecastItem[];
  pagination: ForecastPagination;
  summary: ForecastSummary;
}

export const EMPTY_FORECAST_SUMMARY: ForecastSummary = {
  total_kerangka: 0,
  on_track_count: 0,
  on_track_percentage: 0,
  perlu_perhatian_count: 0,
  berisiko_count: 0,
  avg_kinerja_projection: 0,
  avg_anggaran_projection_percentage: 0,
};

export function normalizeForecastSummary(summary: unknown): ForecastSummary {
  // Backend mengembalikan [] (array) saat tidak ada data.
  if (!summary || Array.isArray(summary) || typeof summary !== 'object') {
    return { ...EMPTY_FORECAST_SUMMARY };
  }

  const raw = summary as Partial<ForecastSummary>;

  return {
    total_kerangka: Number(raw.total_kerangka ?? 0),
    on_track_count: Number(raw.on_track_count ?? 0),
    on_track_percentage: Number(raw.on_track_percentage ?? 0),
    perlu_perhatian_count: Number(raw.perlu_perhatian_count ?? 0),
    berisiko_count: Number(raw.berisiko_count ?? 0),
    avg_kinerja_projection:
      raw.avg_kinerja_projection == null
        ? 0
        : Number(raw.avg_kinerja_projection),
    avg_anggaran_projection_percentage:
      raw.avg_anggaran_projection_percentage == null
        ? 0
        : Number(raw.avg_anggaran_projection_percentage),
  };
}

/**
 * Fetch ringkasan kinerja (KPI cards, trend per triwulan, perbandingan bidang)
 */
export function useRingkasanKinerja(tahun: number, bidangId?: number) {
  return useQuery({
    queryKey: ['ringkasanKinerja', tahun, bidangId],
    queryFn: async () => {
      const response = await dashboardApi.getRingkasanKinerja(tahun, bidangId);
      return response.data.data;
    },
    enabled: !!tahun,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Fetch forecast report for all kerangkas in a year/bidang
 */
export function useForecast(tahun: number, bidangId?: number) {
  return useQuery({
    queryKey: ['forecast', tahun, bidangId],
    queryFn: async () => {
      const response = await dashboardApi.getForecast(tahun, bidangId);
      return response.data.data;
    },
    enabled: !!tahun,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Fetch forecast for a single kerangka kinerja
 */
export function useForecastSingle(kerangkaKinerjaId: number) {
  return useQuery({
    queryKey: ['forecastSingle', kerangkaKinerjaId],
    queryFn: async () => {
      const response = await dashboardApi.getForecastSingle(kerangkaKinerjaId);
      return response.data.data;
    },
    enabled: !!kerangkaKinerjaId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Fetch forecast list with server-side pagination and filters
 */
export function useForecastPaginated(params: ForecastQueryParams) {
  return useQuery({
    queryKey: [
      'dashboard-forecast-paginated',
      params.tahun,
      params.bidang_id ?? null,
      params.page ?? 1,
      params.per_page ?? 10,
      params.search ?? '',
      params.sifat_indikator ?? null,
    ],
    queryFn: async (): Promise<ForecastPaginatedResult> => {
      const response = await dashboardApi.getForecastPaginated(params);
      const payload = response.data;

      const pagination: ForecastPagination = payload.pagination ?? {
        current_page: params.page ?? 1,
        per_page: params.per_page ?? 10,
        total: 0,
        last_page: 1,
        from: null,
        to: null,
        has_more_pages: false,
      };

      return {
        items: Array.isArray(payload.data) ? payload.data : [],
        pagination,
        summary: normalizeForecastSummary(payload.summary),
      };
    },
    enabled: Boolean(params.tahun),
    // Stale langsung agar setiap perubahan halaman/filter memicu request baru
    // (data cache tetap ditampilkan selama fetch berjalan).
    staleTime: 0,
  });
}

/**
 * Fetch complete dashboard data (ringkasan + forecast combined)
 */
export function useDashboardComplete(tahun: number, bidangId?: number) {
  return useQuery({
    queryKey: ['dashboardComplete', tahun, bidangId],
    queryFn: async () => {
      const response = await dashboardApi.getComplete(tahun, bidangId);
      return response.data.data;
    },
    enabled: !!tahun,
    staleTime: 1000 * 60 * 5,
  });
}
