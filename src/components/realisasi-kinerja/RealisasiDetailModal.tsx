import { useMemo, useState } from 'react';
import { Edit2, Trash2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { RealisasiInputForm } from './RealisasiInputForm';
import {
  useRealisasiDetail,
  useDeleteRealisasi,
  useUpdateRealisasi,
} from '../../hooks/useRealisasiKinerja';
import type { KerangkaKinerja, RealisasiKinerja } from '../../types';

export type RealisasiDetailViewMode = 'detail' | 'edit' | 'delete-confirm';

interface RealisasiDetailModalProps {
  realisasiId: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialViewMode?: RealisasiDetailViewMode;
  canEdit?: boolean;
  canDelete?: boolean;
}

type ViewMode = RealisasiDetailViewMode;

export const RealisasiDetailModal = ({
  realisasiId,
  isOpen,
  onClose,
  onSuccess,
  initialViewMode = 'detail',
  canEdit = true,
  canDelete = true,
}: RealisasiDetailModalProps) => {
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);

  const { data: realisasi, isLoading } = useRealisasiDetail(realisasiId, isOpen);
  const deleteRealisasi = useDeleteRealisasi();

  const handleEditClick = () => {
    setViewMode('edit');
  };

  const handleEditCancel = () => {
    setViewMode('detail');
  };

  const handleEditSuccess = () => {
    setViewMode('detail');
    onSuccess?.();
  };

  const handleDeleteClick = async () => {
    if (!realisasi) return;

    try {
      await deleteRealisasi.mutateAsync(realisasi.id);
      toast.success('Realisasi kinerja berhasil dihapus');
      onClose();
      onSuccess?.();
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error(
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Gagal menghapus realisasi kinerja'
      );
    }
  };

  const handleClose = () => {
    setViewMode('detail');
    onClose();
  };

  if (!isOpen) return null;

  if (viewMode === 'delete-confirm' && realisasi) {
    return (
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title="Konfirmasi Penghapusan"
        size="sm"
      >
        <div className="space-y-6">
          <div className="flex gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-gray-900">Hapus Realisasi?</h3>
              <p className="text-sm text-gray-600 mt-1">
                Apakah Anda yakin ingin menghapus realisasi untuk triwulan {realisasi.triwulan}?
                Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => setViewMode('detail')}
              disabled={deleteRealisasi.isPending}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteClick}
              loading={deleteRealisasi.isPending}
              disabled={deleteRealisasi.isPending}
            >
              {deleteRealisasi.isPending ? 'Menghapus...' : 'Hapus'}
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={viewMode === 'edit' ? 'Edit Realisasi Kinerja' : 'Detail Realisasi Kinerja'}
      size="lg"
    >
      {isLoading ? (
        <div className="p-6 text-center text-gray-600">Memuat detail...</div>
      ) : !realisasi ? (
        <div className="p-6 text-center text-red-600">Data realisasi tidak ditemukan</div>
      ) : viewMode === 'edit' ? (
        <EditView
          realisasi={realisasi}
          onCancel={handleEditCancel}
          onSuccess={handleEditSuccess}
        />
      ) : (
        <DetailView
          realisasi={realisasi}
          canEdit={canEdit}
          canDelete={canDelete}
          onEdit={handleEditClick}
          onDelete={() => setViewMode('delete-confirm')}
        />
      )}
    </Modal>
  );
};

interface DetailViewProps {
  realisasi: RealisasiKinerja;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

const DetailView = ({
  realisasi,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: DetailViewProps) => {
  const kerangka = realisasi.kerangka_kinerja;
  if (!kerangka) {
    return <div className="p-6 text-center text-red-600">Data kerangka tidak ditemukan</div>;
  }

  const triwulanLabel = {
    1: 'TW1 (Jan-Mar)',
    2: 'TW2 (Apr-Jun)',
    3: 'TW3 (Jul-Sep)',
    4: 'TW4 (Oct-Dec)',
  }[realisasi.triwulan as 1 | 2 | 3 | 4] || `Triwulan ${realisasi.triwulan}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-gray-900">
          {kerangka.sub_kegiatan_nama || kerangka.kegiatan_nama || kerangka.program_nama}
        </h2>
        <p className="text-sm text-gray-600 mt-1">{triwulanLabel}</p>
      </div>

      {/* Kerangka Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-medium text-blue-600 uppercase">Bidang</p>
            <p className="text-sm text-blue-900 font-semibold mt-1">
              {kerangka.bidang?.nama}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-blue-600 uppercase">Program</p>
            <p className="text-sm text-blue-900 font-semibold mt-1">
              {kerangka.program_nama}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-blue-600 uppercase">Indikator</p>
            <p className="text-sm text-blue-900 font-semibold mt-1">
              {kerangka.indikator_nama}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-blue-600 uppercase">Satuan</p>
            <p className="text-sm text-blue-900 font-semibold mt-1">
              {kerangka.satuan}
            </p>
          </div>
        </div>
      </div>

      {/* Realisasi Data */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-gray-600 font-medium uppercase">Target Capaian</p>
          <p className="text-lg font-bold text-gray-900 mt-1">
            {parseFloat(kerangka.target_capaian).toLocaleString('id-ID')}
            <span className="text-sm text-gray-600 ml-1">{kerangka.satuan}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-600 font-medium uppercase">Realisasi Capaian</p>
          <p className="text-lg font-bold text-blue-600 mt-1">
            {parseFloat(realisasi.realisasi_capaian).toLocaleString('id-ID')}
            <span className="text-sm text-gray-600 ml-1">{kerangka.satuan}</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Persentase: {realisasi.persentase_capaian}%
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-600 font-medium uppercase">Pagu Akhir</p>
          <p className="text-lg font-bold text-gray-900 mt-1">
            Rp {parseFloat(kerangka.pagu_akhir || kerangka.pagu_indikatif).toLocaleString('id-ID')}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-600 font-medium uppercase">Realisasi Anggaran</p>
          <p className="text-lg font-bold text-blue-600 mt-1">
            Rp {parseFloat(realisasi.realisasi_anggaran).toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Serapan: {realisasi.persentase_serapan}%
          </p>
        </div>
      </div>

      {/* Keterangan */}
      {realisasi.keterangan && (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Keterangan</p>
          <div className="bg-gray-50 border border-gray-200 rounded p-3">
            <p className="text-sm text-gray-700">{realisasi.keterangan}</p>
          </div>
        </div>
      )}

      {/* Timestamps */}
      <div className="border-t pt-4 text-xs text-gray-500 space-y-1">
        <p>Dibuat: {new Date(realisasi.created_at).toLocaleString('id-ID')}</p>
        <p>Diperbarui: {new Date(realisasi.updated_at).toLocaleString('id-ID')}</p>
      </div>

      {/* Action Buttons */}
      {(canEdit || canDelete) && (
        <div className="flex gap-3 justify-end border-t pt-4">
          {canDelete && (
            <Button
              variant="outline"
              icon={<Trash2 className="w-4 h-4" />}
              onClick={onDelete}
              className="text-red-600 hover:text-red-700"
            >
              Hapus
            </Button>
          )}
          {canEdit && (
            <Button
              variant="primary"
              icon={<Edit2 className="w-4 h-4" />}
              onClick={onEdit}
            >
              Edit
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

interface EditViewProps {
  realisasi: RealisasiKinerja;
  onCancel: () => void;
  onSuccess: () => void;
}

const EditView = ({ realisasi, onCancel, onSuccess }: EditViewProps) => {
  const updateRealisasi = useUpdateRealisasi();

  const kerangkaList = useMemo(
    () =>
      realisasi.kerangka_kinerja
        ? [realisasi.kerangka_kinerja as unknown as KerangkaKinerja]
        : [],
    [realisasi.kerangka_kinerja]
  );

  const existingRealisasi = useMemo(() => [realisasi], [realisasi]);

  return (
    <div>
      <RealisasiInputForm
        kerangkaKinerjaList={kerangkaList}
        existingRealisasi={existingRealisasi}
        editId={realisasi.id}
        editMode={true}
        onSave={async () => Promise.resolve()}
        onUpdate={async (id, payload) => {
          await updateRealisasi.mutateAsync({ id, ...payload });
          toast.success('Realisasi kinerja berhasil diperbarui');
          onSuccess();
        }}
        onClose={onCancel}
      />
    </div>
  );
};

export default RealisasiDetailModal;
