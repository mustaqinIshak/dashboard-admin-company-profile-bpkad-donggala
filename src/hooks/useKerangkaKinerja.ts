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
} from '../types';

// ============ TAHAPAN ANGGARAN HOOKS ============

export const useTahapanAnggarans = (tahun?: number, page = 1, perPage = 10) => {
  return useQuery({
    queryKey: ['tahapan-anggarans', tahun, page, perPage],
    queryFn: () => tahapanAnggaranApi.getAll(tahun, page, perPage),
    select: (response) => response.data.data,
  });
};

export const useTahapanAnggaran = (id: number) => {
  return useQuery({
    queryKey: ['tahapan-anggaran', id],
    queryFn: () => tahapanAnggaranApi.getById(id),
    select: (data) => data.data,
  });
};

export const useCreateTahapanAnggaran = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTahapanAnggaranPayload) =>
      tahapanAnggaranApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tahapan-anggarans'] });
      toast.success('Tahapan Anggaran berhasil dibuat');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal membuat tahapan anggaran');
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
      toast.error(error.response?.data?.message || 'Gagal mengupdate tahapan anggaran');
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

export const useKerangkaKinerjas = (tahun?: number, bidangId?: number, page = 1, perPage = 50) => {
  return useQuery({
    queryKey: ['kerangka-kinerjas', tahun, bidangId, page, perPage],
    queryFn: () => kerangkaKinerjaApi.getAll(tahun, bidangId, page, perPage),
    select: (response) => response.data.data,
  });
};

export const useKerangkaKinerja = (id: number) => {
  return useQuery({
    queryKey: ['kerangka-kinerja', id],
    queryFn: () => kerangkaKinerjaApi.getById(id),
    select: (data) => data.data,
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kerangka-kinerjas'] });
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
