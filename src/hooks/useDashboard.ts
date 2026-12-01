import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import type {
  RingkasanKinerjaResponse,
  ForecastReportResponse,
  ForecastData,
  DashboardCompleteResponse,
} from '@/types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost/api';

/**
 * Fetch ringkasan kinerja (KPI cards, trend per triwulan, perbandingan bidang)
 */
export function useRingkasanKinerja(tahun: number, bidangId?: number) {
  return useQuery({
    queryKey: ['ringkasanKinerja', tahun, bidangId],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('tahun', tahun.toString());
      if (bidangId) params.append('bidang_id', bidangId.toString());

      const response = await axios.get<{ data: RingkasanKinerjaResponse }>(
        `${API_BASE}/dashboard/ringkasan-kinerja?${params.toString()}`
      );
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
      const params = new URLSearchParams();
      params.append('tahun', tahun.toString());
      if (bidangId) params.append('bidang_id', bidangId.toString());

      const response = await axios.get<{ data: ForecastReportResponse }>(
        `${API_BASE}/dashboard/forecast?${params.toString()}`
      );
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
      const response = await axios.get<{ data: ForecastData }>(
        `${API_BASE}/dashboard/forecast/${kerangkaKinerjaId}`
      );
      return response.data.data;
    },
    enabled: !!kerangkaKinerjaId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Fetch complete dashboard data (ringkasan + forecast combined)
 */
export function useDashboardComplete(tahun: number, bidangId?: number) {
  return useQuery({
    queryKey: ['dashboardComplete', tahun, bidangId],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('tahun', tahun.toString());
      if (bidangId) params.append('bidang_id', bidangId.toString());

      const response = await axios.get<{ data: DashboardCompleteResponse }>(
        `${API_BASE}/dashboard/complete?${params.toString()}`
      );
      return response.data.data;
    },
    enabled: !!tahun,
    staleTime: 1000 * 60 * 5,
  });
}
