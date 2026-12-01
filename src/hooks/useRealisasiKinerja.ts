import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { realisasiKinerjaApi, laporanRealisasiApi, kerangkaKinerjaApi } from '../api';
import type { 
  CreateRealisasiKinerjaPayload, 
  UpdateRealisasiKinerjaPayload,
  KerangkaKinerja,
  RealisasiKinerja,
} from '../types';

// Query Hooks
export const useRealisasiByKerangka = (kerangkaKinerjaId: number, page = 1, perPage = 50) => {
  return useQuery({
    queryKey: ['realisasiKinerja', kerangkaKinerjaId, page, perPage],
    queryFn: () =>
      realisasiKinerjaApi.getByKerangka(kerangkaKinerjaId, page, perPage),
    select: (data) => data.data || { data: [], pagination: {} },
    enabled: !!kerangkaKinerjaId,
  });
};

export const useRealisasiById = (id: number) => {
  return useQuery({
    queryKey: ['realisasiKinerja', id],
    queryFn: () =>
      realisasiKinerjaApi.getById(id).then((res) => res.data),
    enabled: !!id,
  });
};

export const useRealisasiDetail = (id: number, enabled = true) => {
  return useQuery<RealisasiKinerja>({
    queryKey: ['realisasiKinerjaDetail', id],
    queryFn: () =>
      realisasiKinerjaApi.getById(id).then((res) => res.data),
    enabled: !!id && enabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useLaporanRealisasiTahunan = (tahun: number, bidangId?: number, page = 1, perPage = 50, enabled = true) => {
  return useQuery({
    queryKey: ['laporanRealisasi', tahun, bidangId, page, perPage],
    queryFn: () =>
      laporanRealisasiApi.getTahunan(tahun, bidangId, page, perPage).then((res) => res.data),
    select: (data) => ({
      items: data?.data || [],
      summary: (data as any)?.summary,
      pagination: data,
    }),
    enabled,
  });
};

export const useKerangkaKinerjaList = (tahun: number, bidangId?: number) => {
  return useQuery<KerangkaKinerja[]>({
    queryKey: ['kerangkaKinerjaList', tahun, bidangId],
    queryFn: async () => {
      const response = await kerangkaKinerjaApi.getAll(tahun, bidangId, 1, 1000);
      return response.data.data?.data || [];
    },
    enabled: !!tahun,
  });
};

// Mutation Hooks
export const useCreateRealisasi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateRealisasiKinerjaPayload) =>
      realisasiKinerjaApi.create(payload).then((res) => res.data),
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: ['realisasiKinerja', data.kerangka_kinerja_id],
      });
      queryClient.invalidateQueries({
        queryKey: ['laporanRealisasi'],
      });
    },
  });
};

export const useUpdateRealisasi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...payload }: UpdateRealisasiKinerjaPayload & { id: number }) =>
      realisasiKinerjaApi.update(id, payload).then((res) => res.data),
    onSuccess: (data: RealisasiKinerja) => {
      // Update detail query
      queryClient.setQueryData(['realisasiKinerjaDetail', data.id], data);
      
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: ['realisasiKinerja', data.kerangka_kinerja_id],
      });
      queryClient.invalidateQueries({
        queryKey: ['laporanRealisasi'],
      });
    },
  });
};

export const useDeleteRealisasi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => realisasiKinerjaApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['realisasiKinerja'],
      });
      queryClient.invalidateQueries({
        queryKey: ['laporanRealisasi'],
      });
      // Also invalidate detail queries
      queryClient.removeQueries({
        queryKey: ['realisasiKinerjaDetail'],
      });
    },
  });
};

export const useExportLaporanExcel = () => {
  return useMutation({
    mutationFn: (params: { tahun: number; bidangId?: number }) =>
      laporanRealisasiApi.exportExcel(params.tahun, params.bidangId),
  });
};

