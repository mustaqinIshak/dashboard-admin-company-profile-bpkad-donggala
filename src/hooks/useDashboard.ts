import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api';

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
