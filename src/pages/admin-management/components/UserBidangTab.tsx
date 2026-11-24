import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Star, Loader } from 'lucide-react';
import { toast } from 'sonner';

import { userBidangApi, bidangApi } from '../../../api';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { SelectSearchComponent } from '../../../components/ui/SelectSearchComponent';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

interface UserBidangTabProps {
  userId: number;
}

const UserBidangTab: React.FC<UserBidangTabProps> = ({ userId }) => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBidangId, setSelectedBidangId] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  // Fetch user's bidangs
  const { data: userBidangsData, isLoading: isLoadingBidangs } = useQuery<any, Error, any[]>({
    queryKey: ['user-bidangs', userId],
    queryFn: () =>
      userBidangApi
        .getByUserId(userId)
        .then((res) => res.data.data),
  });

  // Fetch all available bidangs
  const { data: allBidangsData, isLoading: isLoadingAllBidangs } = useQuery<any, Error, any[]>({
    queryKey: ['bidang-list-all'],
    queryFn: () =>
      bidangApi
        .getAll(1, 100)
        .then((res) => res.data.data),
  });

  // Filter bidangs that are not yet assigned
  const availableBidangs =
    (allBidangsData || []).filter(
      (b: any) => !(userBidangsData || []).some((ub: any) => ub.bidang_id === b.id)
    );

  // Mutations
  const assignMutation = useMutation({
    mutationFn: (bidangId: number) =>
      userBidangApi.assign(userId, { bidang_id: bidangId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bidangs', userId] });
      toast.success('Bidang berhasil di-assign');
      setIsModalOpen(false);
      setSelectedBidangId(null);
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || 'Gagal assign bidang'),
  });

  const setPrimaryMutation = useMutation({
    mutationFn: (bidangId: number) =>
      userBidangApi.setPrimary(userId, bidangId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bidangs', userId] });
      toast.success('Bidang primary berhasil diubah');
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || 'Gagal update bidang primary'),
  });

  const revokeMutation = useMutation({
    mutationFn: (bidangId: number) =>
      userBidangApi.revoke(userId, bidangId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bidangs', userId] });
      toast.success('Akses bidang berhasil dicabut');
      setConfirmDelete(null);
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || 'Gagal cabut akses bidang'),
  });

  const handleAssign = async () => {
    if (!selectedBidangId) return;
    await assignMutation.mutateAsync(selectedBidangId);
  };

  if (isLoadingBidangs) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Bidang yang Di-assign</h3>
        <Button
          onClick={() => setIsModalOpen(true)}
          disabled={availableBidangs.length === 0 || isLoadingAllBidangs}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Assign Bidang
        </Button>
      </div>

      {/* Bidang List */}
      <div className="grid gap-4">
        {(userBidangsData || []).length > 0 ? (
          (userBidangsData || []).map((ub: any) => (
            <div
              key={ub.id}
              className="border border-gray-200 rounded-lg p-4 flex items-center justify-between hover:shadow-md transition"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-gray-900">
                    {ub.bidang?.nama}
                  </h4>
                  {ub.is_primary && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 text-sm font-medium">
                      <Star className="w-3 h-3" />
                      Primary
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Assigned on{' '}
                  {new Date(ub.created_at).toLocaleDateString('id-ID')}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!ub.is_primary && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPrimaryMutation.mutate(ub.bidang_id)}
                    disabled={setPrimaryMutation.isPending}
                    className="flex items-center gap-1"
                  >
                    {setPrimaryMutation.isPending ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : (
                      <Star className="w-4 h-4" />
                    )}
                    Set Primary
                  </Button>
                )}
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmDelete(ub.bidang_id)}
                  disabled={revokeMutation.isPending}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500 border border-dashed border-gray-200 rounded-lg">
            Belum ada bidang yang di-assign ke user ini
          </div>
        )}
      </div>

      {/* Modal Assign */}
      <Modal
        isOpen={isModalOpen}
        title="Assign Bidang ke User"
        onClose={() => {
          setIsModalOpen(false);
          setSelectedBidangId(null);
        }}
      >
        <div className="space-y-4">
          <SelectSearchComponent
            label="Pilih Bidang"
            options={availableBidangs.map((b: any) => ({
              id: b.id,
              label: b.nama,
            }))}
            value={selectedBidangId || undefined}
            onChange={(value: string | number) => setSelectedBidangId(value as number)}
            placeholder="Cari bidang..."
            isLoading={isLoadingAllBidangs}
          />

          {availableBidangs.length === 0 && !isLoadingAllBidangs && (
            <div className="p-3 bg-blue-50 text-blue-700 rounded text-sm">
              Semua bidang sudah di-assign ke user ini
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setIsModalOpen(false);
                setSelectedBidangId(null);
              }}
            >
              Batal
            </Button>
            <Button
              onClick={handleAssign}
              disabled={!selectedBidangId || assignMutation.isPending}
            >
              {assignMutation.isPending && (
                <Loader className="w-4 h-4 mr-2 animate-spin" />
              )}
              Assign
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={confirmDelete !== null}
        title="Cabut Akses Bidang"
        message="Apakah Anda yakin ingin mencabut akses bidang ini dari user? User harus memiliki minimal 1 bidang."
        onConfirm={() => {
          if (confirmDelete) {
            revokeMutation.mutate(confirmDelete);
          }
        }}
        onClose={() => setConfirmDelete(null)}
        loading={revokeMutation.isPending}
      />
    </div>
  );
};

export default UserBidangTab;
