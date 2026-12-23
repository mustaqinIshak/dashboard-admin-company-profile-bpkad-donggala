import { useState, useEffect } from 'react';
import { Plus, Eye, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ColumnDef } from '@tanstack/react-table';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import PermissionGate from '../../components/ui/PermissionGate';
import { DataTable } from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import DeleteConfirmationModal from '../../components/ui/DeleteConfirmationModal';
import RealisasiInputForm from '../../components/realisasi-kinerja/RealisasiInputForm';
import LaporanRealisasiPage from '../../components/realisasi-kinerja/LaporanRealisasiPage';
import { RealisasiDetailModal } from '../../components/realisasi-kinerja/RealisasiDetailModal';
import {
  useKerangkaKinerjaList,
  useLaporanRealisasiTahunan,
  useRealisasiMyBidang,
  useCreateRealisasi,
  useDeleteRealisasi,
  useExportLaporanExcel,
} from '../../hooks/useRealisasiKinerja';
import { useAuthStore } from '../../stores/authStore';
import { useUserPrimaryBidang } from '../../hooks/useUserBidang';
import { usePermission } from '../../hooks/usePermission';
import { bidangApi } from '../../api';
import {
  VIEW_REALISASI_KINERJA,
  CREATE_REALISASI_KINERJA,
  EDIT_REALISASI_KINERJA,
  DELETE_REALISASI_KINERJA,
  VIEW_LAPORAN_REALISASI,
} from '../../lib/permissions';
import type { Bidang, CreateRealisasiKinerjaPayload, RealisasiKinerja } from '../../types';

const TRIWULAN_LABELS: Record<number, string> = {
  1: 'TW1 (Jan-Mar)',
  2: 'TW2 (Apr-Jun)',
  3: 'TW3 (Jul-Sep)',
  4: 'TW4 (Oct-Dec)',
};

const formatNumber = (value?: string | number): string => {
  const num = parseFloat(String(value ?? '0'));
  if (Number.isNaN(num)) return '0';
  return num.toLocaleString('id-ID', { maximumFractionDigits: 2 });
};

const formatCurrency = (value?: string | number): string => {
  const num = parseFloat(String(value ?? '0'));
  if (Number.isNaN(num)) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  const message = (error as { response?: { data?: { message?: string } } })?.response?.data
    ?.message;
  if (message) return message;
  return error instanceof Error ? error.message : fallback;
};

export const RealisasiKinerjaPage = () => {
  const currentYear = new Date().getFullYear();
  const { user } = useAuthStore();
  const { can } = usePermission();
  const hasLaporanPermission = can(VIEW_LAPORAN_REALISASI);
  const canViewRealisasi = can(VIEW_REALISASI_KINERJA);
  const canEditRealisasi = can(EDIT_REALISASI_KINERJA);
  const canDeleteRealisasi = can(DELETE_REALISASI_KINERJA);
  const isSuperAdmin = user?.roles?.some((r) => r.name === 'super_admin') ?? false;

  const [tahun, setTahun] = useState(currentYear);
  const [selectedBidangId, setSelectedBidangId] = useState<number | undefined>();
  const [inputPage, setInputPage] = useState(1);
  const [laporanPage, setLaporanPage] = useState(1);
  const [isInputModalOpen, setIsInputModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState<{
    id: number;
    mode: 'detail' | 'edit';
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RealisasiKinerja | null>(null);
  const [activeTab, setActiveTab] = useState<'input' | 'laporan'>('input');
  const [bidangList, setBidangList] = useState<Bidang[]>([]);

  // Get user's primary bidang
  const userBidangResult = useUserPrimaryBidang(user?.id || 0);
  const userPrimaryBidang = userBidangResult?.data;
  const isLoadingUserBidang = userBidangResult?.isLoading;

  // Bidang untuk kerangka/input form: fallback ke bidang utama pengguna
  const effectiveBidangId = selectedBidangId ?? userPrimaryBidang?.id;
  // Bidang untuk laporan: super_admin boleh melihat semua bidang (undefined)
  const laporanBidangId = isSuperAdmin ? selectedBidangId : effectiveBidangId;

  // Fetch bidang list (all users can see bidang list for filtering)
  useEffect(() => {
    const fetchBidang = async () => {
      try {
        const response = await bidangApi.getAll(1, 100);
        setBidangList(response.data.data?.data || []);
      } catch (error) {
        console.error('Error fetching bidang:', error);
      }
    };
    fetchBidang();
  }, []);

  // Hooks
  const { data: kerangkaResponse } = useKerangkaKinerjaList(tahun, effectiveBidangId);
  const kerangkaList = kerangkaResponse || [];
  // Only fetch laporan if user has permission to view it
  const { data: laporanData } = useLaporanRealisasiTahunan(
    tahun,
    laporanBidangId,
    laporanPage,
    50,
    hasLaporanPermission
  );
  const {
    data: realisasiData,
    isLoading: isRealisasiLoading,
    isError: isRealisasiError,
  } = useRealisasiMyBidang(tahun, inputPage, 10, canViewRealisasi && !!userPrimaryBidang);
  const realisasiList = realisasiData?.items || [];
  const realisasiPagination = realisasiData?.pagination;
  const createRealisasi = useCreateRealisasi();
  const deleteRealisasi = useDeleteRealisasi();
  const exportExcel = useExportLaporanExcel();

  const handleSaveRealisasi = async (payload: CreateRealisasiKinerjaPayload) => {
    try {
      await createRealisasi.mutateAsync(payload);
      toast.success('Realisasi kinerja berhasil disimpan');
      setIsInputModalOpen(false);
      return Promise.resolve();
    } catch (error) {
      return Promise.reject(error);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteRealisasi.mutateAsync(deleteTarget.id);
      toast.success('Realisasi kinerja berhasil dihapus');
      if (realisasiList.length === 1 && inputPage > 1) {
        setInputPage((prev) => prev - 1);
      }
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Gagal menghapus realisasi kinerja'));
    }
  };

  const handleExportExcel = async (exportTahun: number, exportBidangId?: number) => {
    try {
      const response = await exportExcel.mutateAsync({
        tahun: exportTahun,
        bidangId: exportBidangId,
      });

      // Create blob download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `Laporan_Realisasi_Kinerja_${exportTahun}_${exportBidangId ? `Bidang_${exportBidangId}` : 'Semua'}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  };

  const realisasiColumns: ColumnDef<RealisasiKinerja>[] = [
    {
      id: 'sub_kegiatan',
      header: 'Sub Kegiatan',
      cell: ({ row }) => {
        const kerangka = row.original.kerangka_kinerja;
        return (
          <div className="min-w-[220px]">
            <p className="font-medium text-gray-900">
              {kerangka?.sub_kegiatan_nama || '-'}
            </p>
            <p className="text-xs text-gray-500">
              Target: {formatNumber(kerangka?.target_capaian)} {kerangka?.satuan || ''}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: 'triwulan',
      header: 'Triwulan',
      cell: ({ row }) => (
        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium whitespace-nowrap">
          {TRIWULAN_LABELS[row.original.triwulan] || `TW ${row.original.triwulan}`}
        </span>
      ),
    },
    {
      accessorKey: 'realisasi_capaian',
      header: 'Realisasi Capaian',
      cell: ({ row }) => (
        <span className="font-medium text-gray-900 whitespace-nowrap">
          {formatNumber(row.original.realisasi_capaian)}{' '}
          <span className="text-xs font-normal text-gray-500">
            {row.original.kerangka_kinerja?.satuan || ''}
          </span>
        </span>
      ),
    },
    {
      accessorKey: 'persentase_capaian',
      header: '% Capaian',
      cell: ({ row }) => {
        const persen = parseFloat(row.original.persentase_capaian || '0');
        return (
          <span
            className={`font-medium whitespace-nowrap ${
              persen > 100 ? 'text-red-600' : 'text-green-600'
            }`}
          >
            {formatNumber(row.original.persentase_capaian)}%
          </span>
        );
      },
    },
    {
      accessorKey: 'realisasi_anggaran',
      header: 'Realisasi Anggaran',
      cell: ({ row }) => (
        <span className="font-medium text-gray-900 whitespace-nowrap">
          {formatCurrency(row.original.realisasi_anggaran)}
        </span>
      ),
    },
    {
      accessorKey: 'keterangan',
      header: 'Keterangan',
      cell: ({ row }) => (
        <span className="text-sm text-gray-600 line-clamp-2 max-w-[200px]">
          {row.original.keterangan || '-'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDetailModal({ id: row.original.id, mode: 'detail' })}
            className="text-blue-600 hover:text-blue-900 p-1"
            title="Detail"
          >
            <Eye size={18} />
          </button>
          {canEditRealisasi && (
            <button
              type="button"
              onClick={() => setDetailModal({ id: row.original.id, mode: 'edit' })}
              className="text-amber-600 hover:text-amber-900 p-1"
              title="Edit"
            >
              <Edit2 size={18} />
            </button>
          )}
          {canDeleteRealisasi && (
            <button
              type="button"
              onClick={() => setDeleteTarget(row.original)}
              className="text-red-600 hover:text-red-900 p-1"
              title="Hapus"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      ),
    },
  ];

  const tahunOptions = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="bg-gray-50 min-h-screen py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Realisasi Kinerja & Anggaran</h1>
            <p className="text-sm text-gray-600 mt-2">
              Kelola input realisasi fisik dan anggaran per triwulan, serta lihat laporan konsolidasi tahunan
            </p>
          </div>
          {activeTab === 'input' && (
            <PermissionGate permission={CREATE_REALISASI_KINERJA}>
              <Button
                variant="primary"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => setIsInputModalOpen(true)}
              >
                Input Realisasi
              </Button>
            </PermissionGate>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200 bg-white rounded-t-lg px-6">
          <button
            onClick={() => { setActiveTab('input'); setInputPage(1); }}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'input'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Input Realisasi
          </button>
          {hasLaporanPermission && (
            <button
              onClick={() => { setActiveTab('laporan'); setLaporanPage(1); }}
              className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'laporan'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Eye className="w-4 h-4 inline mr-2" />
              Laporan Konsolidasi
            </button>
          )}
        </div>

        {/* Content */}
        <div className="bg-white rounded-b-lg">
          {activeTab === 'input' && (
            <div className="p-6 space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">Panduan Input Realisasi</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>✓ Pilih Sub Kegiatan yang ingin diinput realisasinya</li>
                  <li>✓ Masukkan realisasi capaian fisik untuk setiap triwulan yang sudah selesai</li>
                  <li>✓ Masukkan realisasi anggaran yang telah digunakan</li>
                  <li>✓ Sistem otomatis menghitung persentase capaian dan serapan anggaran</li>
                  <li>✓ Tambahkan keterangan jika diperlukan</li>
                </ul>
              </div>

              {/* Filter Tahun */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tahun Anggaran
                  </label>
                  <select
                    value={tahun}
                    onChange={(e) => {
                      setTahun(parseInt(e.target.value, 10));
                      setInputPage(1);
                      setLaporanPage(1);
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {tahunOptions.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    Bidang:{' '}
                    <span className="font-medium text-gray-900">
                      {userPrimaryBidang?.nama || '-'}
                    </span>
                  </p>
                </div>
              </div>

              {/* Data Table Realisasi */}
              <div>
                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Daftar Realisasi Kinerja</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Data realisasi kinerja berdasarkan bidang utama Anda. Gunakan aksi pada tabel untuk
                    melihat detail, mengedit, atau menghapus data.
                  </p>
                </div>

                {isLoadingUserBidang ? (
                  <div className="text-center py-10 text-gray-600">
                    Memuat data bidang pengguna...
                  </div>
                ) : !userPrimaryBidang ? (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
                    Akun Anda belum terhubung ke bidang utama. Hubungi administrator untuk
                    mengatur bidang pengguna.
                  </div>
                ) : isRealisasiError ? (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
                    Gagal memuat data realisasi kinerja. Silakan muat ulang halaman.
                  </div>
                ) : (
                  <>
                    <DataTable
                      columns={realisasiColumns}
                      data={realisasiList}
                      isLoading={isRealisasiLoading}
                    />
                    {realisasiPagination && realisasiPagination.total > 0 && (
                      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <p className="text-sm text-gray-600">
                          Menampilkan halaman {realisasiPagination.current_page} dari{' '}
                          {realisasiPagination.last_page} ({realisasiPagination.total} data)
                        </p>
                        {realisasiPagination.last_page > 1 && (
                          <Pagination
                            currentPage={realisasiPagination.current_page}
                            lastPage={realisasiPagination.last_page}
                            onPageChange={setInputPage}
                          />
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === 'laporan' && (
            <div className="p-6">
              <LaporanRealisasiPage
                tahun={tahun}
                bidangList={bidangList}
                laporanData={laporanData?.items || []}
                summary={laporanData?.summary}
                pagination={laporanData?.pagination}
                isLoading={false}
                isSuperAdmin={isSuperAdmin}
                onBidangChange={(bidangId) => {
                  setSelectedBidangId(bidangId);
                  setLaporanPage(1);
                }}
                onTahunChange={(newTahun) => {
                  setTahun(newTahun);
                  setInputPage(1);
                  setLaporanPage(1);
                }}
                onExportExcel={handleExportExcel}
                onPageChange={(page) => setLaporanPage(page)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Modal Input Realisasi */}
      {isInputModalOpen && (
        <Modal
          isOpen={isInputModalOpen}
          onClose={() => setIsInputModalOpen(false)}
          title="Input Realisasi Kinerja"
          size="lg"
        >
          <RealisasiInputForm
            kerangkaKinerjaList={kerangkaList}
            existingRealisasi={[]}
            onSave={handleSaveRealisasi}
            onClose={() => setIsInputModalOpen(false)}
            userBidangId={effectiveBidangId}
            tahun={tahun}
            isSuperAdmin={isSuperAdmin}
          />
        </Modal>
      )}

      {/* Modal Detail / Edit Realisasi */}
      {detailModal && (
        <RealisasiDetailModal
          realisasiId={detailModal.id}
          isOpen={!!detailModal}
          initialViewMode={detailModal.mode}
          onClose={() => setDetailModal(null)}
          onSuccess={() => setDetailModal(null)}
          canEdit={canEditRealisasi}
          canDelete={canDeleteRealisasi}
        />
      )}

      {/* Modal Konfirmasi Hapus */}
      <DeleteConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => {
          if (!deleteRealisasi.isPending) {
            setDeleteTarget(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        title="Hapus Realisasi Kinerja"
        message={`Apakah Anda yakin ingin menghapus realisasi ${
          deleteTarget ? TRIWULAN_LABELS[deleteTarget.triwulan] || `TW ${deleteTarget.triwulan}` : ''
        }?`}
        itemName={deleteTarget?.kerangka_kinerja?.sub_kegiatan_nama}
        isLoading={deleteRealisasi.isPending}
      />
    </div>
  );
};

export default RealisasiKinerjaPage;
