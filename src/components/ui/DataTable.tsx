import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  type ColumnDef,
} from '@tanstack/react-table';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useState } from 'react';

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  isLoading?: boolean;
  pageIndex?: number;
  pageSize?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  pageCount?: number;
}

export const DataTable = ({
  columns,
  data,
  isLoading = false,
  pageIndex = 0,
  pageSize = 10,
  pageCount,
  onPageChange,
}: DataTableProps<any>) => {
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting,
      pagination: {
        pageIndex,
        pageSize,
      },
    },
    onSortingChange: setSorting,
    manualPagination: Boolean(pageCount),
    pageCount,
  });

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-gray-200 overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 whitespace-nowrap"
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={header.column.getCanSort() ? 'cursor-pointer select-none' : ''}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-8 text-center text-gray-500">
                    Memuat data...
                  </td>
                </tr>
              ) : table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-8 text-center text-gray-500">
                    Tidak ada data
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-6 py-4 text-sm text-gray-700">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="text-sm text-gray-600">
          Halaman <span className="font-medium">{pageIndex + 1}</span>
          {pageCount && <span> dari <span className="font-medium">{pageCount}</span></span>}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange?.(Math.max(0, pageIndex - 1))}
            disabled={pageIndex === 0}
            className={clsx(
              'inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg',
              'transition-colors',
              pageIndex === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            )}
          >
            <ChevronLeft size={16} />
            Sebelumnya
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: pageCount || 1 }).map((_, i) => (
              <button
                key={i}
                onClick={() => onPageChange?.(i)}
                className={clsx(
                  'w-8 h-8 text-sm font-medium rounded-lg transition-colors',
                  i === pageIndex
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <button
            onClick={() => onPageChange?.(Math.min((pageCount || 1) - 1, pageIndex + 1))}
            disabled={pageIndex >= (pageCount || 1) - 1}
            className={clsx(
              'inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg',
              'transition-colors',
              pageIndex >= (pageCount || 1) - 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            )}
          >
            Selanjutnya
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
