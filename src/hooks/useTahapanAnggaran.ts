// src/hooks/useTahapanAnggaran.ts
// Custom hooks untuk Tahapan Anggaran

import { useQuery } from '@tanstack/react-query';
import { tahapanAnggaranApi } from '../api';
import type { TahapanAnggaran } from '../types';

/**
 * Hook untuk fetch tahapan anggaran list
 */
export const useTahapanAnggaranList = (tahun: number, page = 1, perPage = 100, enabled = true) => {
  return useQuery<any, Error, TahapanAnggaran[]>({
    queryKey: ['tahapan-anggaran', tahun, page, perPage],
    queryFn: () =>
      tahapanAnggaranApi.getAll(tahun, page, perPage).then((res) => {
        // The API already filters by tahun, extract data from pagination response
        return res.data.data || [];
      }),
    enabled,
  });
};

/**
 * Hook untuk fetch current active tahapan anggaran
 * Returns the active tahapan for the given year
 */
export const useActiveTahapanAnggaran = (tahun: number, enabled = true) => {
  const { data: tahapanList = [], isLoading } = useTahapanAnggaranList(tahun, 1, 100, enabled);

  const activeTahapan = Array.isArray(tahapanList) ? tahapanList.find((t) => t.is_active) : null;

  return {
    data: activeTahapan || null,
    isLoading,
  };
};

/**
 * Hook untuk get available triwulan based on tahapan anggaran
 * Returns array of available triwulan (1-4) based on berlaku_mulai_triwulan
 */
export const useAvailableTriwulanByTahapan = (tahun: number, enabled = true) => {
  const { data: activeTahapan, isLoading } = useActiveTahapanAnggaran(tahun, enabled);

  const getAvailableTriwulan = (): (1 | 2 | 3 | 4)[] => {
    if (!activeTahapan) return [1]; // Default to TW1 if no active tahapan

    // Get available triwulan from berlaku_mulai_triwulan
    // If berlaku_mulai_triwulan is 1, then TW1 is available
    // If berlaku_mulai_triwulan is 2, then TW2 and onwards are available, etc.
    const available: (1 | 2 | 3 | 4)[] = [];
    const startTw = Math.max(1, Math.min(4, activeTahapan.berlaku_mulai_triwulan)) as 1 | 2 | 3 | 4;
    for (let tw = startTw; tw <= 4; tw++) {
      available.push(tw as 1 | 2 | 3 | 4);
    }
    return available.length > 0 ? available : [1];
  };

  return {
    availableTriwulan: getAvailableTriwulan(),
    activeTahapan: activeTahapan,
    isLoading,
  };
};
