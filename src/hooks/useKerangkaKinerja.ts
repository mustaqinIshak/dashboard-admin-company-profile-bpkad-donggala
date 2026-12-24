import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  tahapanAnggaranApi,
  kerangkaKinerjaApi,
} from '../api';
import type {
  CreateTahapanAnggaranPayload,
  UpdateTahapanAnggaranPayload,
  CreateKerangkaKinerjaPayload,
  UpdateKerangkaKinerjaPayload,
  KerangkaKinerjaBidangResponse,
  KerangkaKinerjaOptionResponse,
} from '../types';

// ============ TAHAPAN ANGGARAN HOOKS ============

export const useTahapanAnggarans = (tahun?: number, page = 1, perPage = 10) => {
  return useQuery({
    queryKey: ['tahapan-anggarans', tahun, page, perPage],
    queryFn: async () => {
      const response = await tahapanAnggaranApi.getAll(tahun, page, perPage);
      return response;
    },
    select: (response) => {
      const data = response.data.data?.data || [];
      return data;
    },
    retry: 2,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// ============ KERANGKA KINERJA FILTER HOOKS (AUTHORIZED) ============

export const useKerangkaKinerjaBidangs = () => {
  return useQuery({
    queryKey: ['kerangka-kinerja-bidangs'],
    queryFn: () => kerangkaKinerjaApi.getBidangs(),
    select: (response) => response.data.data as KerangkaKinerjaBidangResponse[],
  });
};

/**
 * Get programs filtered by bidang for Kerangka Kinerja form
 * Only returns programs associated with the specified bidang via pivot
 */
export const useKerangkaKinerjaPrograms = (bidangId?: number, search?: string) => {
  return useQuery({
    queryKey: ['kerangka-kinerja-programs', bidangId, search],
    queryFn: () => kerangkaKinerjaApi.getPrograms(bidangId || 0, search),
    enabled: !!bidangId,
    select: (response) => response.data.data as KerangkaKinerjaOptionResponse[],
  });
};

/**
 * Get kegiatans filtered by program for Kerangka Kinerja form
 * Only returns kegiatan belonging to the specified program
 */
export const useKerangkaKinerjaKegiatans = (programId?: number, search?: string) => {
  return useQuery({
    queryKey: ['kerangka-kinerja-kegiatans', programId, search],
    queryFn: () => kerangkaKinerjaApi.getKegiatan(programId || 0, search),
    enabled: !!programId,
    select: (response) => response.data.data as KerangkaKinerjaOptionResponse[],
  });
};

/**
 * Get subkegiatans filtered by kegiatan for Kerangka Kinerja form
 * Only returns subkegiatan belonging to the specified kegiatan
 */
export const useKerangkaKinerjaSubkegiatans = (kegiatanId?: number, search?: string) => {
  return useQuery({
    queryKey: ['kerangka-kinerja-subkegiatans', kegiatanId, search],
    queryFn: () => kerangkaKinerjaApi.getSubKegiatan(kegiatanId || 0, search),
    enabled: !!kegiatanId,
    select: (response) => response.data.data as KerangkaKinerjaOptionResponse[],
  });
};

export const useTahapanAnggaran = (id: number) => {
  return useQuery({
    queryKey: ['tahapan-anggaran', id],
    queryFn: () => tahapanAnggaranApi.getById(id),
    select: (response) => response.data,
  });
};

export const useCreateTahapanAnggaran = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTahapanAnggaranPayload) => {
      return tahapanAnggaranApi.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tahapan-anggarans'] });
      toast.success('Tahapan Anggaran berhasil dibuat');
    },
    onError: (error: any) => {
      // Check for validation errors (422 status)
      if (error.response?.status === 422) {
        const errors = error.response?.data?.errors;
        if (errors?.berlaku_mulai_triwulan) {
          toast.error('Tahapan anggaran dengan tahun dan triwulan yang sama sudah ada. Silakan pilih kombinasi yang berbeda.');
          return;
        }
      }
      
      const errorMessage = error.response?.data?.message || error.message;
      toast.error(errorMessage || 'Gagal membuat tahapan anggaran');
      console.error('Create tahapan error:', error);
    },
  });
};

export const useUpdateTahapanAnggaran = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateTahapanAnggaranPayload }) =>
      tahapanAnggaranApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tahapan-anggarans'] });
      toast.success('Tahapan Anggaran berhasil diupdate');
    },
    onError: (error: any) => {
      // Check for validation errors (422 status)
      if (error.response?.status === 422) {
        const errors = error.response?.data?.errors;
        if (errors?.berlaku_mulai_triwulan) {
          toast.error('Tahapan anggaran dengan tahun dan triwulan yang sama sudah ada. Silakan pilih kombinasi yang berbeda.');
          return;
        }
      }
      
      const errorMessage = error.response?.data?.message || error.message;
      toast.error(errorMessage || 'Gagal mengupdate tahapan anggaran');
      console.error('Update tahapan error:', error);
    },
  });
};

export const useCloneTahapanAnggaran = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ targetId, sourceId }: { targetId: number; sourceId: number }) =>
      tahapanAnggaranApi.cloneFrom(targetId, sourceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tahapan-anggarans'] });
      queryClient.invalidateQueries({ queryKey: ['kerangka-kinerjas'] });
      toast.success('Data tahapan berhasil di-clone');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal clone tahapan anggaran');
    },
  });
};

export const useDeleteTahapanAnggaran = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tahapanAnggaranApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tahapan-anggarans'] });
      toast.success('Tahapan Anggaran berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus tahapan anggaran');
    },
  });
};

// ============ KERANGKA KINERJA HOOKS ============

export const useKerangkaKinerjas = (
  tahun?: number,
  bidangId?: number,
  page = 1,
  perPage = 50,
  search?: string
) => {
  return useQuery({
    queryKey: ['kerangka-kinerjas', tahun, bidangId, page, perPage, search ?? ''],
    queryFn: () =>
      kerangkaKinerjaApi.getAll(tahun, bidangId, page, perPage, search),
    select: (response) => response.data.data,
  });
};

export const useKerangkaKinerja = (id: number) => {
  return useQuery({
    queryKey: ['kerangka-kinerja', id],
    queryFn: () => kerangkaKinerjaApi.getById(id),
    select: (response) => response.data,
  });
};

export const useRiwayatPaguKinerja = (kerangkaId: number) => {
  return useQuery({
    queryKey: ['riwayat-pagu-kinerja', kerangkaId],
    queryFn: () => kerangkaKinerjaApi.getRiwayatPagu(kerangkaId),
    select: (response) => response.data.data,
  });
};

export const useCreateKerangkaKinerja = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateKerangkaKinerjaPayload) =>
      kerangkaKinerjaApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kerangka-kinerjas'] });
      toast.success('Kerangka Kinerja berhasil dibuat');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal membuat kerangka kinerja');
    },
  });
};

export const useUpdateKerangkaKinerja = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateKerangkaKinerjaPayload }) =>
      kerangkaKinerjaApi.update(id, data),
    onSuccess: (_response, variables) => {
      queryClient.invalidateQueries({ queryKey: ['kerangka-kinerjas'] });
      queryClient.invalidateQueries({ queryKey: ['kerangka-kinerja', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['riwayat-pagu-kinerja', variables.id] });
      toast.success('Kerangka Kinerja berhasil diupdate');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate kerangka kinerja');
    },
  });
};

export const useDeleteKerangkaKinerja = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => kerangkaKinerjaApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kerangka-kinerjas'] });
      toast.success('Kerangka Kinerja berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus kerangka kinerja');
    },
  });
};
