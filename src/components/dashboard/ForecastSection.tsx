import { useEffect, useState } from 'react';
import type { ForecastQueryParams, SifatIndikator } from '@/types';
import { useForecastPaginated } from '@/hooks/useDashboard';
import { ForecastPagination } from './ForecastPagination';
import { ForecastSummary, ForecastTable } from './ForecastTable';

interface ForecastSectionProps {
  tahun: number;
  bidangId?: number;
}

const PER_PAGE_OPTIONS = [10, 25, 50, 100];

export function ForecastSection({ tahun, bidangId }: ForecastSectionProps) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sifat, setSifat] = useState<'' | SifatIndikator>('');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  // Debounce 400 ms: request pencarian hanya dikirim setelah pengguna berhenti mengetik.
  useEffect(() => {
    const trimmedSearch = searchInput.trim();
    if (trimmedSearch === appliedSearch) {
      return;
    }

    const timer = setTimeout(() => {
      setAppliedSearch(trimmedSearch);
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, appliedSearch]);

  const queryParams: ForecastQueryParams = {
    tahun,
    page,
    per_page: perPage,
  };

  if (bidangId) {
    queryParams.bidang_id = bidangId;
  }
  if (appliedSearch) {
    queryParams.search = appliedSearch;
  }
  if (sifat) {
    queryParams.sifat_indikator = sifat;
  }

  const query = useForecastPaginated(queryParams);

  const currentPageFromServer = query.data?.pagination.current_page;
  const lastPageFromServer = query.data?.pagination.last_page;

  // Jika halaman aktif berada di luar last_page (mis. data berkurang), kembali ke halaman terakhir.
  // Disesuaikan saat render (derived state) agar tidak memicu render/effect tambahan.
  const correctedPage =
    currentPageFromServer !== undefined &&
    lastPageFromServer !== undefined &&
    currentPageFromServer > lastPageFromServer
      ? Math.max(1, lastPageFromServer)
      : null;

  if (correctedPage !== null && page !== correctedPage) {
    setPage(correctedPage);
  }

  const handleSifatChange = (value: '' | SifatIndikator) => {
    setSifat(value);
    setPage(1);
  };

  const handlePerPageChange = (value: number) => {
    setPerPage(value);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    const lastPage = query.data?.pagination.last_page ?? 1;
    setPage(Math.min(Math.max(1, nextPage), Math.max(1, lastPage)));
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900">Forecasting TW 3-4</h2>

      {query.data && (
        <ForecastSummary
          summary={query.data.summary}
          title="Ringkasan Status Risiko"
        />
      )}

      {/* Toolbar selalu ter-mount agar fokus input tidak hilang saat query fetching. */}
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="forecast-search"
              className="block text-sm font-medium text-gray-700"
            >
              Pencarian
            </label>
            <input
              id="forecast-search"
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Cari indikator, program, kegiatan, atau sub kegiatan..."
              aria-label="Cari forecast"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="forecast-sifat"
              className="block text-sm font-medium text-gray-700"
            >
              Sifat Indikator
            </label>
            <select
              id="forecast-sifat"
              value={sifat}
              onChange={(event) =>
                handleSifatChange(event.target.value as '' | SifatIndikator)
              }
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="">Semua</option>
              <option value="kumulatif">Kumulatif</option>
              <option value="non_kumulatif">Non-Kumulatif</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="forecast-per-page"
              className="block text-sm font-medium text-gray-700"
            >
              Baris per halaman
            </label>
            <select
              id="forecast-per-page"
              value={perPage}
              onChange={(event) =>
                handlePerPageChange(Number(event.target.value))
              }
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            >
              {PER_PAGE_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {query.isError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700"
        >
          <h3 className="font-semibold">Gagal memuat data forecasting</h3>
          <p className="text-sm">
            {(query.error as Error)?.message ?? 'Terjadi kesalahan'}
          </p>
          <button
            type="button"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
            className="mt-3 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Coba Lagi
          </button>
        </div>
      ) : query.data ? (
        <>
          <div
            aria-busy={query.isFetching}
            className={query.isFetching ? 'opacity-60 transition-opacity' : undefined}
          >
            <ForecastTable
              data={query.data.items}
              title="Detail Proyeksi Capaian TW 3-4"
            />
          </div>
          <ForecastPagination
            currentPage={query.data.pagination.current_page}
            lastPage={query.data.pagination.last_page}
            total={query.data.pagination.total}
            from={query.data.pagination.from}
            to={query.data.pagination.to}
            perPage={perPage}
            hasMore={query.data.pagination.has_more_pages}
            disabled={query.isFetching}
            onPageChange={handlePageChange}
            onPerPageChange={handlePerPageChange}
          />
        </>
      ) : (
        <div className="rounded-lg border bg-white p-6 text-center text-gray-500">
          Memuat data forecasting...
        </div>
      )}
    </section>
  );
}
