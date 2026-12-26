import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ForecastPaginationProps {
  currentPage: number;
  lastPage: number;
  total: number;
  from: number | null;
  to: number | null;
  perPage: number;
  hasMore?: boolean;
  disabled?: boolean;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
}

/**
 * Footer pagination untuk tabel forecast.
 * Kontrol "Baris per halaman" dirender di toolbar ForecastSection (satu kontrol saja),
 * sehingga props perPage/onPerPageChange dipertahankan untuk kontrak komponen.
 */
export function ForecastPagination({
  currentPage,
  lastPage,
  total,
  from,
  to,
  hasMore,
  disabled = false,
  onPageChange,
}: ForecastPaginationProps) {
  const isPrevDisabled = disabled || currentPage <= 1;
  const isNextDisabled =
    disabled || currentPage >= lastPage || hasMore === false;

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="text-sm text-gray-600">
        {total === 0 ? (
          <span>Tidak ada data</span>
        ) : (
          <span>
            Menampilkan {from ?? 0}–{to ?? 0} dari {total} data
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-gray-600">
          Halaman {currentPage} dari {lastPage}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={isPrevDisabled}
            aria-label="Halaman sebelumnya"
            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </button>
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={isNextDisabled}
            aria-label="Halaman berikutnya"
            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
