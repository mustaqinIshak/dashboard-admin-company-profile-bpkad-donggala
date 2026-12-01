import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  bidangApi,
  programApi,
  kegiatanApi,
  subKegiatanApi,
  indikatorApi,
  satuanApi,
} from '../api';
import type { ApiListResponse, Bidang } from '../types';

// ============ BIDANG HOOKS ============

export const useBidangs = (page = 1, perPage = 10, search?: string) => {
  return useQuery({
    queryKey: ['bidangs', page, perPage, search],
    queryFn: () => bidangApi.getAll(page, perPage, search),
    select: (response): ApiListResponse<Bidang>['data'] => response.data.data,
  });
};

export const useBidang = (id: number) => {
  return useQuery({
    queryKey: ['bidang', id],
    queryFn: () => bidangApi.getById(id),
    select: (data) => data.data,
  });
};

export const useCreateBidang = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { nama: string }) => bidangApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bidangs'] });
      toast.success('Bidang berhasil dibuat');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal membuat bidang');
    },
  });
};

export const useUpdateBidang = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { nama: string } }) =>
      bidangApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bidangs'] });
      toast.success('Bidang berhasil diupdate');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate bidang');
    },
  });
};

export const useDeleteBidang = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => bidangApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bidangs'] });
      toast.success('Bidang berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus bidang');
    },
  });
};

// ============ PROGRAM HOOKS ============

export const usePrograms = (bidangId?: number, page = 1, perPage = 10, search?: string) => {
  return useQuery({
    queryKey: ['programs', bidangId, page, perPage, search],
    queryFn: () => programApi.getAll(bidangId, page, perPage, search),
    select: (response) => response.data.data,
  });
};

export const useProgram = (id: number) => {
  return useQuery({
    queryKey: ['program', id],
    queryFn: () => programApi.getById(id),
    select: (data) => data.data,
  });
};

export const useCreateProgram = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { kode: string; nama: string }) =>
      programApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      toast.success('Program berhasil dibuat');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal membuat program');
    },
  });
};

export const useUpdateProgram = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { kode: string; nama: string } }) =>
      programApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      toast.success('Program berhasil diupdate');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate program');
    },
  });
};

export const useAttachBidang = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ programId, bidangId }: { programId: number; bidangId: number }) =>
      programApi.attachBidang(programId, bidangId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal menambahkan bidang ke program');
    },
  });
};

export const useDetachBidang = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ programId, bidangId }: { programId: number; bidangId: number }) =>
      programApi.detachBidang(programId, bidangId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus bidang dari program');
    },
  });
};

export const useDeleteProgram = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => programApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      toast.success('Program berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus program');
    },
  });
};

// Kegiatan Hooks
export const useKegiatans = (programId?: number, page = 1, perPage = 10, search?: string) => {
  return useQuery({
    queryKey: ['kegiatans', programId, page, perPage, search],
    queryFn: () => kegiatanApi.getAll(programId, page, perPage, search),
    select: (response) => response.data.data,
  });
};

export const useKegiatan = (id: number) => {
  return useQuery({
    queryKey: ['kegiatan', id],
    queryFn: () => kegiatanApi.getById(id),
    select: (data) => data.data,
  });
};

export const useCreateKegiatan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { program_id: number; kode: string; nama: string }) =>
      kegiatanApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kegiatans'] });
      toast.success('Kegiatan berhasil dibuat');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal membuat kegiatan');
    },
  });
};

export const useUpdateKegiatan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { program_id: number; kode: string; nama: string } }) =>
      kegiatanApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kegiatans'] });
      toast.success('Kegiatan berhasil diupdate');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate kegiatan');
    },
  });
};

export const useDeleteKegiatan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => kegiatanApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kegiatans'] });
      toast.success('Kegiatan berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus kegiatan');
    },
  });
};

// SubKegiatan Hooks
export const useSubKegiatans = (kegiatanId?: number, page = 1, perPage = 10, search?: string) => {
  return useQuery({
    queryKey: ['subkegiatans', kegiatanId, page, perPage, search],
    queryFn: () => subKegiatanApi.getAll(kegiatanId, page, perPage, search),
    select: (response) => response.data.data,
  });
};

export const useSubKegiatan = (id: number) => {
  return useQuery({
    queryKey: ['subkegiatan', id],
    queryFn: () => subKegiatanApi.getById(id),
    select: (data) => data.data,
  });
};

export const useCreateSubKegiatan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { kegiatan_id: number; kode: string; nama: string }) =>
      subKegiatanApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subkegiatans'] });
      toast.success('Sub Kegiatan berhasil dibuat');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal membuat sub kegiatan');
    },
  });
};

export const useUpdateSubKegiatan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { kegiatan_id: number; kode: string; nama: string } }) =>
      subKegiatanApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subkegiatans'] });
      toast.success('Sub Kegiatan berhasil diupdate');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate sub kegiatan');
    },
  });
};

export const useDeleteSubKegiatan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => subKegiatanApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subkegiatans'] });
      toast.success('Sub Kegiatan berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus sub kegiatan');
    },
  });
};

// Indikator Hooks
export const useIndikators = (page = 1, perPage = 50, search?: string) => {
  return useQuery({
    queryKey: ['indikators', page, perPage, search],
    queryFn: () => indikatorApi.getAll(page, perPage, search),
    select: (response) => response.data.data,
  });
};

export const useIndikator = (id: number) => {
  return useQuery({
    queryKey: ['indikator', id],
    queryFn: () => indikatorApi.getById(id),
    select: (data) => data.data,
  });
};

export const useCreateIndikator = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { nama: string }) =>
      indikatorApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indikators'] });
      toast.success('Indikator berhasil dibuat');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal membuat indikator');
    },
  });
};

export const useUpdateIndikator = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { nama: string } }) =>
      indikatorApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indikators'] });
      toast.success('Indikator berhasil diupdate');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate indikator');
    },
  });
};

export const useDeleteIndikator = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => indikatorApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indikators'] });
      toast.success('Indikator berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus indikator');
    },
  });
};

// Satuan Hooks
export const useSatuans = (page = 1, perPage = 50, search?: string) => {
  return useQuery({
    queryKey: ['satuans', page, perPage, search],
    queryFn: () => satuanApi.getAll(page, perPage, search),
    select: (response) => response.data.data,
  });
};

export const useSatuan = (id: number) => {
  return useQuery({
    queryKey: ['satuan', id],
    queryFn: () => satuanApi.getById(id),
    select: (data) => data.data,
  });
};

export const useCreateSatuan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { nama: string }) =>
      satuanApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['satuans'] });
      toast.success('Satuan berhasil dibuat');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal membuat satuan');
    },
  });
};

export const useUpdateSatuan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { nama: string } }) =>
      satuanApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['satuans'] });
      toast.success('Satuan berhasil diupdate');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate satuan');
    },
  });
};

export const useDeleteSatuan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => satuanApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['satuans'] });
      toast.success('Satuan berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus satuan');
    },
  });
};
