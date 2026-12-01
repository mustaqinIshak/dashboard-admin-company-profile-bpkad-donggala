// src/hooks/useUserBidang.ts
// Custom hooks untuk User Bidang

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { userBidangApi } from '../api';
import { useAuth } from './useAuth';
import type { AssignBidangPayload, UpdateUserBidangPayload, UserBidang } from '../types';

/**
 * Hook untuk fetch user's bidangs
 * Gunakan ini untuk dropdown filter atau form field
 */
export const useUserBidangs = (userId: number, page = 1, perPage = 10) => {
  return useQuery<any, Error, UserBidang[]>({
    queryKey: ['user-bidangs', userId, page, perPage],
    queryFn: () => userBidangApi.getByUserId(userId, page, perPage),
    select: (response) => response.data.data,
    enabled: !!userId,
  });
};

/**
 * Hook untuk fetch user's primary bidang
 */
export const useUserPrimaryBidang = (userId: number) => {
  const { data: userBidangs, isLoading } = useUserBidangs(userId);
  const primaryBidang = (userBidangs || []).find((ub: UserBidang) => ub.is_primary);
  
  return {
    data: primaryBidang?.bidang || null,
    isLoading,
  };
};

/**
 * Hook untuk fetch current user's bidangs
 * Gunakan ini di component yang perlu tahu bidang user yang login
 */
export const useCurrentUserBidangs = () => {
  const { user } = useAuth();

  return useQuery<any, Error, UserBidang[]>({
    queryKey: ['current-user-bidangs', user?.id],
    queryFn: () => {
      if (!user?.id) return Promise.resolve([]);
      return userBidangApi.getByUserId(user.id, 1, 100).then(res => res.data.data);
    },
    enabled: !!user?.id,
  });
};

/**
 * Hook untuk assign bidang ke user
 */
export const useAssignBidang = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      data,
    }: {
      userId: number;
      data: AssignBidangPayload;
    }) => userBidangApi.assign(userId, data),
    onSuccess: (response, { userId }) => {
      queryClient.invalidateQueries({
        queryKey: ['user-bidangs', userId],
      });
      toast.success(response.data.message || 'Bidang berhasil di-assign');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Gagal assign bidang'
      );
    },
  });
};

/**
 * Hook untuk update bidang assignment (e.g., set primary)
 */
export const useUpdateUserBidang = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      bidangId,
      data,
    }: {
      userId: number;
      bidangId: number;
      data: UpdateUserBidangPayload;
    }) => userBidangApi.update(userId, bidangId, data),
    onSuccess: (response, { userId }) => {
      queryClient.invalidateQueries({
        queryKey: ['user-bidangs', userId],
      });
      toast.success(response.data.message || 'Bidang berhasil diupdate');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Gagal update bidang'
      );
    },
  });
};

/**
 * Hook untuk set bidang sebagai primary
 */
export const useSetPrimaryBidang = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      bidangId,
    }: {
      userId: number;
      bidangId: number;
    }) => userBidangApi.setPrimary(userId, bidangId),
    onSuccess: (response, { userId }) => {
      queryClient.invalidateQueries({
        queryKey: ['user-bidangs', userId],
      });
      toast.success(
        response.data.message || 'Bidang primary berhasil diubah'
      );
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Gagal set primary bidang'
      );
    },
  });
};

/**
 * Hook untuk revoke bidang access dari user
 */
export const useRevokeBidang = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      bidangId,
    }: {
      userId: number;
      bidangId: number;
    }) => userBidangApi.revoke(userId, bidangId),
    onSuccess: (response, { userId }) => {
      queryClient.invalidateQueries({
        queryKey: ['user-bidangs', userId],
      });
      toast.success(response.data.message || 'Akses bidang berhasil dicabut');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Gagal cabut akses bidang'
      );
    },
  });
};

/**
 * Hook untuk check apakah user memiliki akses ke bidang tertentu
 */
export const useCanAccessBidang = (userId: number, bidangId: number) => {
  const { data: userBidangs, isLoading } = useUserBidangs(userId);

  return {
    canAccess: (userBidangs || []).some((ub: UserBidang) => ub.bidang_id === bidangId),
    isLoading,
  };
};

/**
 * Hook untuk get bidang yang tersedia (belum di-assign)
 */
export const useAvailableBidangs = (userId: number, allBidangs: any[]) => {
  const { data: userBidangs } = useUserBidangs(userId);

  return allBidangs?.filter(
    (b) => !(userBidangs || []).some((ub: UserBidang) => ub.bidang_id === b.id)
  ) || [];
};
