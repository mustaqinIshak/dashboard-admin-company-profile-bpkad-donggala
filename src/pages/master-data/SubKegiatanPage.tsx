import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import DeleteConfirmationModal from '../../components/ui/DeleteConfirmationModal';
import { DataTable } from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import PermissionGate from '../../components/ui/PermissionGate';
import { SubKegiatanForm } from '../../components/master-data/subkegiatan/SubKegiatanForm';
import {
  useSubKegiatans,
  useKegiatans,
  useCreateSubKegiatan,
  useUpdateSubKegiatan,
  useDeleteSubKegiatan,
} from '../../hooks/useMasterData';
import { usePermission } from '../../hooks/usePermission';
import { MANAGE_SUBKEGIATAN } from '../../lib/permissions';
import type { ColumnDef } from '@tanstack/react-table';
import type { SubKegiatan } from '../../types';

export const SubKegiatanPage = () => {
  const { can } = usePermission();
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSubKegiatan, setSelectedSubKegiatan] = useState<SubKegiatan | null>(null);

  const { data: subKegiatansData, isLoading: isSubKegiatansLoading } = useSubKegiatans(undefined, currentPage, perPage, searchQuery);
  const { data: kegiatansData, isLoading: isKegiatansLoading } = useKegiatans(undefined, 1, 100);
  const createSubKegiatan = useCreateSubKegiatan();
  const updateSubKegiatan = useUpdateSubKegiatan();
  const deleteSubKegiatan = useDeleteSubKegiatan();

  // Extract pagination metadata and data array
  const subKegiatansList = subKegiatansData?.data || [];
  const currentPageNum = subKegiatansData?.current_page || 1;
  const lastPageNum = subKegiatansData?.last_page || 1;
  const totalItems = subKegiatansData?.total || 0;

  // Extract kegiatans data array
  const kegiatansList = kegiatansData?.data || [];

  const handleCreateSubmit = async (data: { kegiatan_id: number; kode: string; nama: string }) => {
    await createSubKegiatan.mutateAsync(data);
    setIsCreateModalOpen(false);
  };

  const handleEditSubmit = async (data: { kegiatan_id: number; kode: string; nama: string }) => {
    if (selectedSubKegiatan) {
      await updateSubKegiatan.mutateAsync({ id: selectedSubKegiatan.id, data });
      setIsEditModalOpen(false);
      setSelectedSubKegiatan(null);
    }
  };

  const handleDeleteClick = (subKegiatan: SubKegiatan) => {
    setSelectedSubKegiatan(subKegiatan);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedSubKegiatan) {
      await deleteSubKegiatan.mutateAsync(selectedSubKegiatan.id);
      setIsDeleteModalOpen(false);
      setSelectedSubKegiatan(null);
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

  const columns: ColumnDef<SubKegiatan>[] = [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ getValue }) => <span className="font-medium">#{getValue() as number}</span>,
    },
    {
      accessorKey: 'kode',
      header: 'Kode',
      cell: ({ getValue }) => <span className="font-mono text-sm">{getValue() as string}</span>,
    },
    {
      accessorKey: 'nama',
      header: 'Nama Sub Kegiatan',
      cell: ({ getValue }) => <span>{getValue() as string}</span>,
    },
    {
      accessorKey: 'kegiatan.nama',
      header: 'Kegiatan',
      cell: ({ row }) => <span>{row.original.kegiatan?.nama}</span>,
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => can(MANAGE_SUBKEGIATAN) ? (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSelectedSubKegiatan(row.original);
              setIsEditModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-sm bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition"
          >
            <Edit2 size={14} />
            Edit
          </button>
          <button
            onClick={() => handleDeleteClick(row.original)}
            disabled={deleteSubKegiatan.isPending}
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Master Data - Sub Kegiatan</h1>
        <p className="text-gray-600">Kelola sub kegiatan dalam sistem</p>
      </div>

      {/* Search and Action Bar */}
      <div className="mb-6 flex gap-4 items-end">
        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari sub kegiatan..."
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

        <PermissionGate permission={MANAGE_SUBKEGIATAN}>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            <Plus size={20} />
            Tambah Sub Kegiatan
          </button>
        </PermissionGate>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {isSubKegiatansLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500">Loading...</div>
          </div>
        ) : subKegiatansList.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500">Tidak ada data sub kegiatan</div>
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              data={subKegiatansList}
              isLoading={isSubKegiatansLoading}
            />
            
            {/* Pagination Info and Controls */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-gray-600">
                  Menampilkan <span className="font-medium">{subKegiatansList.length}</span> dari{' '}
                  <span className="font-medium">{totalItems}</span> sub kegiatan
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="per-page" className="text-sm text-gray-600">
                    Per Halaman:
                  </label>
                  <select
                    id="per-page"
                    value={perPage}
                    onChange={(e) => handlePerPageChange(parseInt(e.target.value))}
                    disabled={isSubKegiatansLoading}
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
        title="Tambah Sub Kegiatan Baru"
        size="md"
      >
        <SubKegiatanForm
          onSubmit={handleCreateSubmit}
          isLoading={createSubKegiatan.isPending}
          kegiatans={kegiatansList}
          isKegiatansLoading={isKegiatansLoading}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedSubKegiatan(null);
        }}
        title="Edit Sub Kegiatan"
        size="md"
      >
        <SubKegiatanForm
          onSubmit={handleEditSubmit}
          initialData={selectedSubKegiatan || undefined}
          isLoading={updateSubKegiatan.isPending}
          kegiatans={kegiatansList}
          isKegiatansLoading={isKegiatansLoading}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedSubKegiatan(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Hapus Sub Kegiatan"
        message="Apakah Anda yakin ingin menghapus sub kegiatan ini?"
        itemName={selectedSubKegiatan?.nama}
        isLoading={deleteSubKegiatan.isPending}
      />
    </div>
  );
};


