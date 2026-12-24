import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { realisasiKinerjaApi, laporanRealisasiApi, kerangkaKinerjaApi } from '../api';
import type { 
  CreateRealisasiKinerjaPayload, 
  UpdateRealisasiKinerjaPayload,
  KerangkaKinerja,
  RealisasiKinerja,
  RealisasiKinerjaListResponse,
  LaporanRealisasiResponse,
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

export const useRealisasiMyBidang = (
  tahun?: number,
  page = 1,
  perPage = 10,
  enabled = true,
  bidangId?: number
) => {
  return useQuery({
    // bidangId hanya dikirim untuk super_admin; non super_admin selalu memakai bidang utama
    queryKey: ['realisasiKinerjaMyBidang', tahun, page, perPage, bidangId],
    queryFn: () =>
      realisasiKinerjaApi
        .getByMyBidang(tahun, page, perPage, bidangId)
        .then((res) => res.data),
    // Response body API: { success, data: RealisasiKinerja[], pagination: {...} }
    select: (data: RealisasiKinerjaListResponse) => {
      const items = Array.isArray(data?.data) ? data.data : [];
      const rawPagination = data?.pagination;
      const total = Number(rawPagination?.total ?? items.length);
      const resolvedPerPage = Number(rawPagination?.per_page ?? perPage) || perPage;
      const lastPage = Number(
        rawPagination?.last_page ??
          Math.max(1, Math.ceil(total / Math.max(1, resolvedPerPage)))
      );

      return {
        items,
        pagination: {
          current_page: Number(rawPagination?.current_page ?? page),
          per_page: resolvedPerPage,
          total,
          last_page: Math.max(1, lastPage),
        },
      };
    },
    enabled,
  });
};

export const useRealisasiById = (id: number) => {
  return useQuery({
    queryKey: ['realisasiKinerja', id],
    queryFn: () =>
      realisasiKinerjaApi.getById(id).then((res) => res.data.data),
    enabled: !!id,
  });
};

export const useRealisasiDetail = (id: number, enabled = true) => {
  return useQuery<RealisasiKinerja>({
    queryKey: ['realisasiKinerjaDetail', id],
    queryFn: () =>
      realisasiKinerjaApi.getById(id).then((res) => res.data.data),
    enabled: !!id && enabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useLaporanRealisasiTahunan = (tahun: number, bidangId?: number, page = 1, perPage = 50, enabled = true) => {
  return useQuery({
    queryKey: ['laporanRealisasi', tahun, bidangId, page, perPage],
    queryFn: () =>
      laporanRealisasiApi.getTahunan(tahun, bidangId, page, perPage).then((res) => res.data),
    select: (data: LaporanRealisasiResponse) => ({
      items: data?.data || [],
      summary: data?.summary,
      pagination: data?.pagination,
    }),
    enabled,
  });
};

export const useKerangkaKinerjaList = (
  tahun: number,
  bidangId?: number,
  search?: string,
  enabled = true
) => {
  return useQuery<KerangkaKinerja[]>({
    queryKey: ['kerangkaKinerjaList', tahun, bidangId, search ?? ''],
    queryFn: async () => {
      const response = await kerangkaKinerjaApi.getAll(
        tahun,
        bidangId,
        1,
        1000,
        search
      );
      return response.data.data?.data || [];
    },
    enabled: !!tahun && enabled,
  });
};

// Mutation Hooks
export const useCreateRealisasi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateRealisasiKinerjaPayload) =>
      realisasiKinerjaApi.create(payload).then((res) => res.data.data),
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: ['realisasiKinerja', data.kerangka_kinerja_id],
      });
      queryClient.invalidateQueries({
        queryKey: ['realisasiKinerjaMyBidang'],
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
      realisasiKinerjaApi.update(id, payload).then((res) => res.data.data),
    onSuccess: (data: RealisasiKinerja) => {
      // Update detail query
      queryClient.setQueryData(['realisasiKinerjaDetail', data.id], data);
      
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: ['realisasiKinerja', data.kerangka_kinerja_id],
      });
      queryClient.invalidateQueries({
        queryKey: ['realisasiKinerjaMyBidang'],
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
        queryKey: ['realisasiKinerjaMyBidang'],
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

