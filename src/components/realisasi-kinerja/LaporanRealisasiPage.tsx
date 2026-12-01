import { useState } from 'react';
import { Download, Printer, Loader2, AlertCircle } from 'lucide-react';
import Button from '../ui/Button';
import { SelectSearchComponent } from '../ui/SelectSearchComponent';
import { DataTable } from '../ui/DataTable';
import Pagination from '../ui/Pagination';
import { LaporanDetailModal } from './LaporanDetailModal';
import type { ColumnDef } from '@tanstack/react-table';
import type { LaporanRealisasiItem, LaporanRealisasiSummary, Bidang } from '../../types';

interface LaporanRealisasiPageProps {
  tahun: number;
  bidangList: Bidang[];
  laporanData: LaporanRealisasiItem[];
  summary?: LaporanRealisasiSummary;
  pagination?: {
    current_page?: number;
    total?: number;
    per_page?: number;
  };
  isLoading?: boolean;
  onBidangChange?: (bidangId?: number) => void;
  onTahunChange?: (tahun: number) => void;
  onExportExcel?: (tahun: number, bidangId?: number) => Promise<void>;
  onPageChange?: (page: number) => void;
  isSuperAdmin?: boolean;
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

export const LaporanRealisasiPage = ({
  tahun,
  bidangList = [],
  laporanData = [],
  summary,
  pagination = {},
  isLoading = false,
  onBidangChange,
  onTahunChange,
  onExportExcel,
  onPageChange,
  isSuperAdmin = false,
}: LaporanRealisasiPageProps) => {
  const [selectedBidangId, setSelectedBidangId] = useState<number | undefined>();
  const [selectedTahun, setSelectedTahun] = useState(tahun);
  const [isExporting, setIsExporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(pagination.current_page || 1);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedLaporan, setSelectedLaporan] = useState<LaporanRealisasiItem | null>(null);

  const handleBidangChange = (value?: number) => {
    setSelectedBidangId(value);
    setCurrentPage(1);
    onBidangChange?.(value);
  };

  const handleTahunChange = (value: string) => {
    const year = parseInt(value, 10);
    setSelectedTahun(year);
    setCurrentPage(1);
    onTahunChange?.(year);
  };

  const handleExportExcel = async () => {
    if (!onExportExcel) return;

    try {
      setIsExporting(true);
      await onExportExcel(selectedTahun, selectedBidangId);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    onPageChange?.(newPage);
  };

  const handlePrint = () => {
    window.print();
  };

  const getTextClass = (item: LaporanRealisasiItem): string => {
    if (item.jenis_level === 'program' || item.jenis_level === 'kegiatan') {
      return 'font-semibold';
    }
    return '';
  };

  const columns: ColumnDef<LaporanRealisasiItem>[] = [
    {
      accessorKey: 'kode',
      header: 'Kode',
      size: 100,
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>{row.original.kode}</span>
      ),
    },
    {
      accessorKey: 'nama',
      header: 'Nama',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {row.original.nama}
        </span>
      ),
    },
    {
      accessorKey: 'indikator',
      header: 'Indikator',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>{row.original.indikator}</span>
      ),
    },
    {
      accessorKey: 'target_capaian',
      header: 'Target',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatNumber(row.original.target_capaian)}
        </span>
      ),
    },
    {
      accessorKey: 'pagu_murni',
      header: 'Pagu Murni',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatCurrency(row.original.pagu_murni)}
        </span>
      ),
    },
    {
      accessorKey: 'pagu_akhir',
      header: 'Pagu Akhir',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatCurrency(row.original.pagu_akhir)}
        </span>
      ),
    },
    {
      accessorKey: 'realisasi_tw1_kinerja',
      header: 'TW1 Kinerja',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatNumber(row.original.realisasi_tw1_kinerja)}
        </span>
      ),
    },
    {
      accessorKey: 'realisasi_tw1_anggaran',
      header: 'TW1 Anggaran',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatCurrency(row.original.realisasi_tw1_anggaran)}
        </span>
      ),
    },
    {
      accessorKey: 'realisasi_tw2_kinerja',
      header: 'TW2 Kinerja',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatNumber(row.original.realisasi_tw2_kinerja)}
        </span>
      ),
    },
    {
      accessorKey: 'realisasi_tw2_anggaran',
      header: 'TW2 Anggaran',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatCurrency(row.original.realisasi_tw2_anggaran)}
        </span>
      ),
    },
    {
      accessorKey: 'realisasi_tw3_kinerja',
      header: 'TW3 Kinerja',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatNumber(row.original.realisasi_tw3_kinerja)}
        </span>
      ),
    },
    {
      accessorKey: 'realisasi_tw3_anggaran',
      header: 'TW3 Anggaran',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatCurrency(row.original.realisasi_tw3_anggaran)}
        </span>
      ),
    },
    {
      accessorKey: 'realisasi_tw4_kinerja',
      header: 'TW4 Kinerja',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatNumber(row.original.realisasi_tw4_kinerja)}
        </span>
      ),
    },
    {
      accessorKey: 'realisasi_tw4_anggaran',
      header: 'TW4 Anggaran',
      cell: ({ row }) => (
        <span className={getTextClass(row.original)}>
          {formatCurrency(row.original.realisasi_tw4_anggaran)}
        </span>
      ),
    },
    {
      accessorKey: 'total_realisasi_kinerja',
      header: 'Total Kinerja',
      cell: ({ row }) => (
        <span className={`${getTextClass(row.original)} text-blue-600`}>
          {formatNumber(row.original.total_realisasi_kinerja)}
        </span>
      ),
    },
    {
      accessorKey: 'total_realisasi_anggaran',
      header: 'Total Anggaran',
      cell: ({ row }) => (
        <span className={`${getTextClass(row.original)} text-blue-600`}>
          {formatCurrency(row.original.total_realisasi_anggaran)}
        </span>
      ),
    },
    {
      accessorKey: 'persentase_capaian_kinerja',
      header: '% Capaian',
      cell: ({ row }) => {
        const persen = parseFloat(row.original.persentase_capaian_kinerja);
        return (
          <span className={`${getTextClass(row.original)} ${persen > 100 ? 'text-red-600' : 'text-green-600'}`}>
            {formatNumber(row.original.persentase_capaian_kinerja)}%
          </span>
        );
      },
    },
    {
      accessorKey: 'persentase_serapan_anggaran',
      header: '% Serapan',
      cell: ({ row }) => {
        const persen = parseFloat(row.original.persentase_serapan_anggaran);
        return (
          <span className={`${getTextClass(row.original)} ${persen > 100 ? 'text-red-600' : 'text-green-600'}`}>
            {formatNumber(row.original.persentase_serapan_anggaran)}%
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => (
        <button
          onClick={() => {
            setSelectedLaporan(row.original);
            setShowDetailModal(true);
          }}
          className="text-blue-600 hover:text-blue-800 font-medium text-sm"
        >
          Detail
        </button>
      ),
    },
  ];

  const bidangOptions = bidangList.map((b) => ({
    id: b.id,
    label: b.nama,
  }));

  const tahunOptions = Array.from({ length: 5 }, (_, i) => {
    const year = new Date().getFullYear() - i;
    return { id: year.toString(), label: year.toString() };
  });

  return (
    <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Laporan Evaluasi Realisasi Kinerja & Anggaran</h1>
        <p className="text-sm text-gray-600 mt-2">Konsolidasi data realisasi fisik dan anggaran per triwulan</p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pilih Tahun <span className="text-red-500">*</span>
          </label>
          <select
            value={selectedTahun.toString()}
            onChange={(e) => handleTahunChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {tahunOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {isSuperAdmin && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pilih Bidang (Opsional)
            </label>
            <SelectSearchComponent
              options={bidangOptions}
              value={selectedBidangId}
              onChange={(value) => handleBidangChange(value as number)}
              placeholder="Semua Bidang"
              searchPlaceholder="Cari bidang..."
              isClearable
            />
          </div>
        )}
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
            <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Total Pagu Murni</p>
            <p className="text-xl font-bold text-blue-900 mt-1">
              {formatCurrency(summary.total_pagu_murni)}
            </p>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-lg p-4">
            <p className="text-xs font-medium text-indigo-600 uppercase tracking-wide">Total Pagu Akhir</p>
            <p className="text-xl font-bold text-indigo-900 mt-1">
              {formatCurrency(summary.total_pagu_akhir)}
            </p>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-4">
            <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Total Realisasi Anggaran</p>
            <p className="text-xl font-bold text-green-900 mt-1">
              {formatCurrency(summary.total_realisasi_anggaran)}
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-4">
            <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">% Serapan Anggaran</p>
            <p className="text-xl font-bold text-purple-900 mt-1">
              {formatNumber(summary.persentase_serapan_total)}%
            </p>
            <p className="text-xs text-purple-700 mt-1">
              Kelengkapan Data: {summary.data_completeness?.persentase_input || '0'}%
            </p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 flex-wrap">
        <Button
          variant="success"
          icon={<Download className="w-4 h-4" />}
          onClick={handleExportExcel}
          loading={isExporting}
          disabled={isLoading || isExporting || laporanData.length === 0}
        >
          {isExporting ? 'Mengunduh...' : 'Unduh Excel'}
        </Button>
        <Button
          variant="outline"
          icon={<Printer className="w-4 h-4" />}
          onClick={handlePrint}
          disabled={isLoading || laporanData.length === 0}
        >
          Cetak
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
            <p className="text-gray-600">Memuat data laporan...</p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && laporanData.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-yellow-900">Tidak ada data</h3>
            <p className="text-sm text-yellow-700 mt-1">
              Belum ada data realisasi untuk tahun dan bidang yang dipilih. Silakan input realisasi kinerja terlebih dahulu.
            </p>
          </div>
        </div>
      )}

      {/* Data Table */}
      {!isLoading && laporanData.length > 0 && (
        <>
          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <DataTable
              columns={columns}
              data={laporanData}
            />
          </div>

          {/* Pagination */}
          {pagination.total && pagination.total > (pagination.per_page || 50) && (
            <Pagination
              currentPage={currentPage}
              lastPage={Math.ceil((pagination.total || 0) / (pagination.per_page || 50))}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}

      {/* Footer Info */}
      <div className="bg-gray-50 p-4 rounded-lg text-xs text-gray-600 border border-gray-200">
        <p>
          <strong>Catatan:</strong> Laporan ini menampilkan konsolidasi realisasi kinerja dan anggaran berdasarkan sifat indikator (kumulatif/non-kumulatif).
          Total realisasi kinerja dihitung dengan mempertimbangkan sifat indikator masing-masing Sub Kegiatan.
        </p>
      </div>

      {/* Detail Modal */}
      <LaporanDetailModal
        laporan={selectedLaporan}
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedLaporan(null);
        }}
      />
    </div>
  );
};

export default LaporanRealisasiPage;
