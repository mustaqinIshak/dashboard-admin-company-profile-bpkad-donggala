import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import DeleteConfirmationModal from '../../components/ui/DeleteConfirmationModal';
import { DataTable } from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import PermissionGate from '../../components/ui/PermissionGate';
import { SatuanForm } from '../../components/master-data/satuan/SatuanForm';
import {
  useSatuans,
  useCreateSatuan,
  useUpdateSatuan,
  useDeleteSatuan,
} from '../../hooks/useMasterData';
import { usePermission } from '../../hooks/usePermission';
import { MANAGE_SATUAN } from '../../lib/permissions';
import type { ColumnDef } from '@tanstack/react-table';
import type { Satuan } from '../../types';

export const SatuanPage = () => {
  const { can } = usePermission();
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSatuan, setSelectedSatuan] = useState<Satuan | null>(null);

  const { data: satuansData, isLoading: isSatuansLoading } = useSatuans(currentPage, perPage, searchQuery);
  const createSatuan = useCreateSatuan();
  const updateSatuan = useUpdateSatuan();
  const deleteSatuan = useDeleteSatuan();

  // Extract pagination metadata and data array
  const satuansList = satuansData?.data || [];
  const currentPageNum = satuansData?.current_page || 1;
  const lastPageNum = satuansData?.last_page || 1;
  const totalItems = satuansData?.total || 0;

  const handleCreateSubmit = async (data: { nama: string }) => {
    await createSatuan.mutateAsync(data);
    setIsCreateModalOpen(false);
  };

  const handleEditSubmit = async (data: { nama: string }) => {
    if (selectedSatuan) {
      await updateSatuan.mutateAsync({ id: selectedSatuan.id, data });
      setIsEditModalOpen(false);
      setSelectedSatuan(null);
    }
  };

  const handleDeleteClick = (satuan: Satuan) => {
    setSelectedSatuan(satuan);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedSatuan) {
      await deleteSatuan.mutateAsync(selectedSatuan.id);
      setIsDeleteModalOpen(false);
      setSelectedSatuan(null);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page when searching
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePerPageChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const columns: ColumnDef<Satuan>[] = [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ getValue }) => <span className="font-medium">#{getValue() as number}</span>,
    },
    {
      accessorKey: 'nama',
      header: 'Nama Satuan',
      cell: ({ getValue }) => <span>{getValue() as string}</span>,
    },
    {
      accessorKey: 'created_at',
      header: 'Tanggal Dibuat',
      cell: ({ getValue }) => {
        const date = new Date(getValue() as string | number);
        return <span>{date.toLocaleDateString('id-ID')}</span>;
      },
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => can(MANAGE_SATUAN) ? (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSelectedSatuan(row.original);
              setIsEditModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-sm bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition"
          >
            <Edit2 size={14} />
            Edit
          </button>
          <button
            onClick={() => handleDeleteClick(row.original)}
            disabled={deleteSatuan.isPending}
            className="inline-flex items-center gap-1 px-2 py-1 text-sm bg-red-50 text-red-700 rounded hover:bg-red-100 transition disabled:opacity-50"
          >
            <Trash2 size={14} />
            Hapus
          </button>
        </div>
      ) : null,
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Master Data - Satuan</h1>
        <p className="text-gray-600">Kelola satuan pengukuran dalam sistem</p>
      </div>

      {/* Search and Action Bar */}
      <div className="mb-6 flex gap-4 items-end">
        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari satuan..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
            >
              Cari
            </button>
          </div>
        </form>

        <PermissionGate permission={MANAGE_SATUAN}>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            <Plus size={20} />
            Tambah Satuan
          </button>
        </PermissionGate>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {isSatuansLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500">Loading...</div>
          </div>
        ) : satuansList.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500">Tidak ada data satuan</div>
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              data={satuansList}
              isLoading={isSatuansLoading}
            />
            
            {/* Pagination Info and Controls */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-gray-600">
                  Menampilkan <span className="font-medium">{satuansList.length}</span> dari{' '}
                  <span className="font-medium">{totalItems}</span> satuan
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="per-page" className="text-sm text-gray-600">
                    Per Halaman:
                  </label>
                  <select
                    id="per-page"
                    value={perPage}
                    onChange={(e) => handlePerPageChange(parseInt(e.target.value))}
                    disabled={isSatuansLoading}
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:opacity-50"
                  >
                    <option value="5">5</option>
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                  </select>
                </div>
              </div>

              {lastPageNum > 1 && (
                <div className="flex items-center justify-center">
                  <Pagination
                    currentPage={currentPageNum}
                    lastPage={lastPageNum}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Tambah Satuan Baru"
        size="md"
      >
        <SatuanForm
          onSubmit={handleCreateSubmit}
          isLoading={createSatuan.isPending}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedSatuan(null);
        }}
        title="Edit Satuan"
        size="md"
      >
        <SatuanForm
          onSubmit={handleEditSubmit}
          initialData={selectedSatuan || undefined}
          isLoading={updateSatuan.isPending}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedSatuan(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Hapus Satuan"
        message="Apakah Anda yakin ingin menghapus satuan ini?"
        itemName={selectedSatuan?.nama}
        isLoading={deleteSatuan.isPending}
      />
    </div>
  );
};


