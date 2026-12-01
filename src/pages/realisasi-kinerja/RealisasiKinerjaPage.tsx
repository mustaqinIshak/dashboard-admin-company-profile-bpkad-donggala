import { useState, useEffect } from 'react';
import { Plus, Eye } from 'lucide-react';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import PermissionGate from '../../components/ui/PermissionGate';
import RealisasiInputForm from '../../components/realisasi-kinerja/RealisasiInputForm';
import LaporanRealisasiPage from '../../components/realisasi-kinerja/LaporanRealisasiPage';
import { 
  useKerangkaKinerjaList,
  useLaporanRealisasiTahunan,
  useCreateRealisasi,
  useExportLaporanExcel,
} from '../../hooks/useRealisasiKinerja';
import { useAuthStore } from '../../stores/authStore';
import { useUserPrimaryBidang } from '../../hooks/useUserBidang';
import { usePermission } from '../../hooks/usePermission';
import { bidangApi } from '../../api';
import {
  CREATE_REALISASI_KINERJA,
  VIEW_LAPORAN_REALISASI,
} from '../../lib/permissions';
import type { Bidang } from '../../types';

export const RealisasiKinerjaPage = () => {
  const currentYear = new Date().getFullYear();
  const { user } = useAuthStore();
  const { can: canViewLaporan } = usePermission();
  const hasLaporanPermission = canViewLaporan(VIEW_LAPORAN_REALISASI);
  const isSuperAdmin = user?.roles?.some((r) => r.name === 'super_admin') ?? false;
  
  const [tahun, setTahun] = useState(currentYear);
  const [selectedBidangId, setSelectedBidangId] = useState<number | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [isInputModalOpen, setIsInputModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'input' | 'laporan'>('input');
  const [bidangList, setBidangList] = useState<Bidang[]>([]);

  // Get user's primary bidang
  const userBidangResult = useUserPrimaryBidang(user?.id || 0);
  const userPrimaryBidang = userBidangResult?.data;

  // Auto-select user's primary bidang when available
  useEffect(() => {
    if (userPrimaryBidang?.id && !selectedBidangId) {
      setSelectedBidangId(userPrimaryBidang.id);
    }
  }, [userPrimaryBidang, selectedBidangId]);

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
  const { data: kerangkaResponse } = useKerangkaKinerjaList(tahun, selectedBidangId);
  const kerangkaList = kerangkaResponse || [];
  // Only fetch laporan if user has permission to view it
  const { data: laporanData } = useLaporanRealisasiTahunan(tahun, selectedBidangId, currentPage, 50, hasLaporanPermission);
  const createRealisasi = useCreateRealisasi();
  const exportExcel = useExportLaporanExcel();

  const handleSaveRealisasi = async (payload: any) => {
    try {
      await createRealisasi.mutateAsync(payload);
      setIsInputModalOpen(false);
      return Promise.resolve();
    } catch (error) {
      return Promise.reject(error);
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
            onClick={() => { setActiveTab('input'); setCurrentPage(1); }}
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
              onClick={() => { setActiveTab('laporan'); setCurrentPage(1); }}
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
            <div className="p-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-medium text-blue-900 mb-2">Panduan Input Realisasi</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>✓ Pilih Sub Kegiatan yang ingin diinput realisasinya</li>
                  <li>✓ Masukkan realisasi capaian fisik untuk setiap triwulan yang sudah selesai</li>
                  <li>✓ Masukkan realisasi anggaran yang telah digunakan</li>
                  <li>✓ Sistem otomatis menghitung persentase capaian dan serapan anggaran</li>
                  <li>✓ Tambahkan keterangan jika diperlukan</li>
                </ul>
              </div>

              {isInputModalOpen && (
                <Modal
                  isOpen={isInputModalOpen}
                  onClose={() => setIsInputModalOpen(false)}
                  title="Input Realisasi Kinerja"
                >
                  <RealisasiInputForm
                    kerangkaKinerjaList={kerangkaList}
                    existingRealisasi={[]}
                    onSave={handleSaveRealisasi}
                    onClose={() => setIsInputModalOpen(false)}
                    userBidangId={selectedBidangId || userPrimaryBidang?.id}
                    tahun={tahun}
                    isSuperAdmin={isSuperAdmin}
                  />
                </Modal>
              )}

              {!isInputModalOpen && (
                <div className="text-center py-12">
                  <p className="text-gray-600 mb-4">Klik tombol "Input Realisasi" untuk mulai menginput data</p>
                </div>
              )}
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
                onBidangChange={(bidangId) => {
                  setSelectedBidangId(bidangId);
                  setCurrentPage(1);
                }}
                onTahunChange={(newTahun) => {
                  setTahun(newTahun);
                  setCurrentPage(1);
                }}
                onExportExcel={handleExportExcel}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RealisasiKinerjaPage;
