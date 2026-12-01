import { AlertCircle } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useRealisasiByKerangka } from '../../hooks/useRealisasiKinerja';
import type { LaporanRealisasiItem, RealisasiKinerja } from '../../types';

interface LaporanDetailModalProps {
  laporan: LaporanRealisasiItem | null;
  isOpen: boolean;
  onClose: () => void;
}

const formatCurrency = (value: string | number): string => {
  const num = parseFloat(value.toString());
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

const formatNumber = (value: string | number, decimals = 2): string => {
  const num = parseFloat(value.toString());
  return num.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export const LaporanDetailModal = ({
  laporan,
  isOpen,
  onClose,
}: LaporanDetailModalProps) => {
  if (!isOpen || !laporan) return null;

  const { data: realisasiData, isLoading } = useRealisasiByKerangka(laporan.id);
  const realisasiList = realisasiData?.data || [];

  const triwulanLabel = {
    1: 'TW1 (Jan-Mar)',
    2: 'TW2 (Apr-Jun)',
    3: 'TW3 (Jul-Sep)',
    4: 'TW4 (Oct-Dec)',
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Detail Laporan Realisasi Kinerja"
      size="lg"
    >
      {isLoading ? (
        <div className="p-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 mt-2">Memuat data...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Info */}
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {laporan.sub_kegiatan_nama || laporan.kegiatan_nama || laporan.program_nama}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Kode: {laporan.kode}
            </p>
          </div>

          {/* Kerangka Info Card */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-blue-600 uppercase">Bidang</p>
                <p className="text-sm text-blue-900 font-semibold mt-1">
                  {laporan.bidang_nama}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-blue-600 uppercase">Program</p>
                <p className="text-sm text-blue-900 font-semibold mt-1">
                  {laporan.program_nama}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-blue-600 uppercase">Indikator</p>
                <p className="text-sm text-blue-900 font-semibold mt-1">
                  {laporan.indikator}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-blue-600 uppercase">Satuan</p>
                <p className="text-sm text-blue-900 font-semibold mt-1">
                  {laporan.satuan}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-blue-600 uppercase">Sifat Indikator</p>
                <p className="text-sm text-blue-900 font-semibold mt-1 capitalize">
                  {laporan.sifat_indikator}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-blue-600 uppercase">Target Capaian</p>
                <p className="text-sm text-blue-900 font-semibold mt-1">
                  {formatNumber(laporan.target_capaian)}
                </p>
              </div>
            </div>
          </div>

          {/* Budget Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-xs font-medium text-green-600 uppercase">Pagu Murni</p>
              <p className="text-lg font-bold text-green-900 mt-2">
                {formatCurrency(laporan.pagu_murni)}
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-xs font-medium text-green-600 uppercase">Pagu Akhir</p>
              <p className="text-lg font-bold text-green-900 mt-2">
                {formatCurrency(laporan.pagu_akhir)}
              </p>
            </div>
          </div>

          {/* Total Summary */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <p className="text-xs font-medium text-purple-600 uppercase">Total Realisasi Kinerja</p>
              <p className="text-lg font-bold text-purple-900 mt-2">
                {formatNumber(laporan.total_realisasi_kinerja)}
              </p>
              <p className="text-xs text-purple-700 mt-1">
                {laporan.persentase_capaian_kinerja}% dari target
              </p>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <p className="text-xs font-medium text-purple-600 uppercase">Total Realisasi Anggaran</p>
              <p className="text-lg font-bold text-purple-900 mt-2">
                {formatCurrency(laporan.total_realisasi_anggaran)}
              </p>
              <p className="text-xs text-purple-700 mt-1">
                {laporan.persentase_serapan_anggaran}% dari pagu
              </p>
            </div>
          </div>

          {/* Quarterly Details */}
          <div className="border-t pt-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">Detail Per Triwulan</h3>
            
            {realisasiList.length > 0 ? (
              <div className="space-y-3">
                {realisasiList.map((realisasi: RealisasiKinerja) => (
                  <div
                    key={realisasi.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {(triwulanLabel as Record<number, string>)[realisasi.triwulan]}
                        </p>
                        <p className="text-xs text-gray-600">ID: {realisasi.id}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs font-medium text-gray-600 uppercase">Capaian Kinerja</p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {formatNumber(realisasi.realisasi_capaian)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-600 uppercase">Realisasi Anggaran</p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {formatCurrency(realisasi.realisasi_anggaran)}
                        </p>
                      </div>
                    </div>

                    {realisasi.keterangan && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-xs font-medium text-gray-600 uppercase">Keterangan</p>
                        <p className="text-sm text-gray-700 mt-1">{realisasi.keterangan}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-yellow-900">Tidak ada data realisasi</p>
                  <p className="text-xs text-yellow-800 mt-1">
                    Belum ada pencatatan realisasi untuk kerangka ini.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t pt-6">
            <Button variant="outline" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default LaporanDetailModal;
