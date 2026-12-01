import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import DeleteConfirmationModal from '../../components/ui/DeleteConfirmationModal';
import { DataTable } from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import PermissionGate from '../../components/ui/PermissionGate';
import { ProgramFormM2M } from '../../components/master-data/program/ProgramFormM2M';
import {
  usePrograms,
  useBidangs,
  useCreateProgram,
  useUpdateProgram,
  useDeleteProgram,
  useAttachBidang,
  useDetachBidang,
} from '../../hooks/useMasterData';
import { usePermission } from '../../hooks/usePermission';
import { MANAGE_PROGRAM } from '../../lib/permissions';
import type { ColumnDef } from '@tanstack/react-table';
import type { Program } from '../../types';

export const ProgramPage = () => {
  const { can } = usePermission();
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);

  const { data: programsData, isLoading: isProgramsLoading } = usePrograms(undefined, currentPage, perPage, searchQuery);
  const { data: bidangsData, isLoading: isBidangsLoading } = useBidangs(1, 100);
  const createProgram = useCreateProgram();
  const updateProgram = useUpdateProgram();
  const deleteProgram = useDeleteProgram();
  const attachBidang = useAttachBidang();
  const detachBidang = useDetachBidang();

  // Extract pagination metadata and data array
  const programsList = programsData?.data || [];
  const currentPageNum = programsData?.current_page || 1;
  const lastPageNum = programsData?.last_page || 1;
  const totalItems = programsData?.total || 0;

  // Extract bidangs data array
  const bidangsList = bidangsData?.data || [];

  const handleCreateSubmit = async (data: { kode: string; nama: string; bidang_ids: number[] }) => {
    try {
      // Step 1: Create program
      const response = await createProgram.mutateAsync({
        kode: data.kode,
        nama: data.nama,
      });

      const programId = response.data?.data?.id;
      if (!programId) {
        throw new Error('Program ID not found in response');
      }

      // Step 2: Attach bidangs
      const attachPromises = data.bidang_ids.map(bidangId =>
        attachBidang.mutateAsync({ programId, bidangId })
      );

      await Promise.all(attachPromises);
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error('Error creating program:', error);
    }
  };

  const handleEditSubmit = async (data: { kode: string; nama: string; bidang_ids: number[] }) => {
    if (!selectedProgram) return;

    try {
      // Step 1: Update program info
      await updateProgram.mutateAsync({
        id: selectedProgram.id,
        data: {
          kode: data.kode,
          nama: data.nama,
        },
      });

      // Step 2: Get current bidang associations
      const currentBidangIds = selectedProgram.bidangs?.map(b => b.id) || [];

      // Step 3: Detach removed bidangs
      const toRemove = currentBidangIds.filter(id => !data.bidang_ids.includes(id));
      const detachPromises = toRemove.map(bidangId =>
        detachBidang.mutateAsync({ programId: selectedProgram.id, bidangId })
      );

      // Step 4: Attach new bidangs
      const toAdd = data.bidang_ids.filter(id => !currentBidangIds.includes(id));
      const attachPromises = toAdd.map(bidangId =>
        attachBidang.mutateAsync({ programId: selectedProgram.id, bidangId })
      );

      await Promise.all([...detachPromises, ...attachPromises]);
      setIsEditModalOpen(false);
      setSelectedProgram(null);
    } catch (error) {
      console.error('Error updating program:', error);
    }
  };

  const handleDeleteClick = (program: Program) => {
    setSelectedProgram(program);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedProgram) {
      await deleteProgram.mutateAsync(selectedProgram.id);
      setIsDeleteModalOpen(false);
      setSelectedProgram(null);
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

  const columns: ColumnDef<Program>[] = [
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
      header: 'Nama Program',
      cell: ({ getValue }) => <span>{getValue() as string}</span>,
    },
    {
      accessorKey: 'bidangs',
      header: 'Bidang',
      cell: ({ row }) => {
        const bidangs = row.original.bidangs;
        if (!bidangs || bidangs.length === 0) {
          return <span className="text-gray-400 text-sm">Belum ada bidang</span>;
        }
        return (
          <ul className="text-sm space-y-1">
            {bidangs.map(bidang => (
              <li key={bidang.id} className="text-blue-600">
                • {bidang.nama}
              </li>
            ))}
          </ul>
        );
      },
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => can(MANAGE_PROGRAM) ? (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSelectedProgram(row.original);
              setIsEditModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-sm bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition"
          >
            <Edit2 size={14} />
            Edit
          </button>
          <button
            onClick={() => handleDeleteClick(row.original)}
            disabled={deleteProgram.isPending}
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Master Data - Program</h1>
        <p className="text-gray-600">Kelola program dan asosiasi bidang dalam sistem (Many-to-Many)</p>
      </div>

      {/* Search and Action Bar */}
      <div className="mb-6 flex gap-4 items-end">
        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari program..."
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

        <PermissionGate permission={MANAGE_PROGRAM}>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            <Plus size={20} />
            Tambah Program
          </button>
        </PermissionGate>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {isProgramsLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500">Loading...</div>
          </div>
        ) : programsList.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500">Tidak ada data program</div>
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              data={programsList}
              isLoading={isProgramsLoading}
            />
            
            {/* Pagination Info and Controls */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-gray-600">
                  Menampilkan <span className="font-medium">{programsList.length}</span> dari{' '}
                  <span className="font-medium">{totalItems}</span> program
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="per-page" className="text-sm text-gray-600">
                    Per Halaman:
                  </label>
                  <select
                    id="per-page"
                    value={perPage}
                    onChange={(e) => handlePerPageChange(parseInt(e.target.value))}
                    disabled={isProgramsLoading}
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
        title="Tambah Program Baru"
        size="md"
      >
        <ProgramFormM2M
          onSubmit={handleCreateSubmit}
          isLoading={createProgram.isPending || attachBidang.isPending}
          bidangs={bidangsList}
          isBidangsLoading={isBidangsLoading}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedProgram(null);
        }}
        title="Edit Program"
        size="md"
      >
        <ProgramFormM2M
          onSubmit={handleEditSubmit}
          initialData={selectedProgram || undefined}
          isLoading={updateProgram.isPending || attachBidang.isPending || detachBidang.isPending}
          bidangs={bidangsList}
          isBidangsLoading={isBidangsLoading}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedProgram(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Hapus Program"
        message="Apakah Anda yakin ingin menghapus program ini?"
        itemName={selectedProgram?.nama}
        isLoading={deleteProgram.isPending}
      />
    </div>
  );
};
