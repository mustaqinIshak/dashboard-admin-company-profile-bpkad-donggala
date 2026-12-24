import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2} from 'lucide-react';
import Modal from '../../components/ui/Modal';
import DeleteConfirmationModal from '../../components/ui/DeleteConfirmationModal';
import PermissionGate from '../../components/ui/PermissionGate';
import { DataTable } from '../../components/ui/DataTable';
import { SelectDropdownSearch } from '../../components/ui/SelectDropdownSearch';
import type { SelectDropdownSearchOption } from '../../components/ui/SelectDropdownSearch';
import Pagination from '../../components/ui/Pagination';
import { TahapanAnggaranForm, KerangkaKinerjaForm } from '../../components/kerangka-kinerja';
import {
  useTahapanAnggarans,
  useKerangkaKinerjaBidangs,
  useKerangkaKinerjaPrograms,
  useKerangkaKinerjaKegiatans,
  useKerangkaKinerjaSubkegiatans,
  useCreateTahapanAnggaran,
  useUpdateTahapanAnggaran,
  useDeleteTahapanAnggaran,
  useKerangkaKinerjas,
  useCreateKerangkaKinerja,
  useUpdateKerangkaKinerja,
  useDeleteKerangkaKinerja,
} from '../../hooks/useKerangkaKinerja';
import { useIndikators } from '../../hooks/useMasterData';
import { usePermission } from '../../hooks/usePermission';
import {
  MANAGE_TAHAPAN_ANGGARAN,
  CREATE_KERANGKA_KINERJA,
  EDIT_KERANGKA_KINERJA,
  DELETE_KERANGKA_KINERJA,
} from '../../lib/permissions';
import type { ColumnDef } from '@tanstack/react-table';
import type { TahapanAnggaran, KerangkaKinerja, CreateTahapanAnggaranPayload, CreateKerangkaKinerjaPayload, UpdateKerangkaKinerjaPayload } from '../../types';

const getKerangkaSearchOption = (
  k: KerangkaKinerja
): SelectDropdownSearchOption => {
  const levelLabel =
    k.jenis_level === 'program'
      ? 'Program'
      : k.jenis_level === 'kegiatan'
      ? 'Kegiatan'
      : 'Sub Kegiatan';

  const kode =
    k.jenis_level === 'program'
      ? k.program?.kode
      : k.jenis_level === 'kegiatan'
      ? k.kegiatan?.kode
      : k.sub_kegiatan?.kode;

  const nama =
    k.jenis_level === 'program'
      ? k.program?.nama
      : k.jenis_level === 'kegiatan'
      ? k.kegiatan?.nama
      : k.sub_kegiatan?.nama;

  const indikator = k.indikator_nama ? ` • Indikator: ${k.indikator_nama}` : '';

  return {
    id: k.id,
    label: `[${levelLabel}] ${kode ? `${kode} - ` : ''}${nama || '-'}${indikator}`,
    searchKeyword: kode || nama || '',
    meta: k,
  };
};

export const KerangkaKinerjaPage = () => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedBidangId, setSelectedBidangId] = useState<number | undefined>();
  const [formBidangId, setFormBidangId] = useState<number | undefined>();
  const [formProgramId, setFormProgramId] = useState<number | undefined>();
  const [formKegiatanId, setFormKegiatanId] = useState<number | undefined>();
  
  // Permission-based access control
  const { can } = usePermission();
  
  // Tahapan Anggaran state
  const [isTahapanModalOpen, setIsTahapanModalOpen] = useState(false);
  const [isEditTahapanModalOpen, setIsEditTahapanModalOpen] = useState(false);
  const [isDeleteTahapanModalOpen, setIsDeleteTahapanModalOpen] = useState(false);
  const [selectedTahapan, setSelectedTahapan] = useState<TahapanAnggaran | null>(null);

  // Kerangka Kinerja state
  const [isKerangkaModalOpen, setIsKerangkaModalOpen] = useState(false);
  const [isEditKerangkaModalOpen, setIsEditKerangkaModalOpen] = useState(false);
  const [isDeleteKerangkaModalOpen, setIsDeleteKerangkaModalOpen] = useState(false);
  const [selectedKerangka, setSelectedKerangka] = useState<KerangkaKinerja | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchDisplay, setSearchDisplay] = useState('');

  // API queries
  const { data: tahapansData, isLoading: isTahapanLoading } = useTahapanAnggarans(selectedYear, 1, 100);
  const { data: bidangsResponseData } = useKerangkaKinerjaBidangs();
  const { data: programsData } = useKerangkaKinerjaPrograms(formBidangId);
  const { data: kegiatansData } = useKerangkaKinerjaKegiatans(formProgramId);
  const { data: subKegiatansData } = useKerangkaKinerjaSubkegiatans(formKegiatanId);
  const { data: indikatorsList } = useIndikators(1, 1000);
  const {
    data: kerangkaData,
    isLoading: isKerangkaLoading,
    isFetching: isKerangkaFetching,
  } = useKerangkaKinerjas(selectedYear, selectedBidangId, currentPage, 50, search);

  const kerangkaOptions = (kerangkaData?.data || []).map(getKerangkaSearchOption);
  
  // API mutations
  const createTahapan = useCreateTahapanAnggaran();
  const updateTahapan = useUpdateTahapanAnggaran();
  const deleteTahapan = useDeleteTahapanAnggaran();
  const createKerangka = useCreateKerangkaKinerja();
  const updateKerangka = useUpdateKerangkaKinerja();
  const deleteKerangka = useDeleteKerangkaKinerja();

  const tahapanList = Array.isArray(tahapansData) ? tahapansData : [];
  
  // Bidang list is already in the correct format from the hook's select function
  const bidangList = Array.isArray(bidangsResponseData) 
    ? bidangsResponseData.map(b => ({ 
        id: b.id, 
        nama: b.name || `Bidang ${b.id}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      }))
    : [];
  
  // Convert option format to Program format for form compatibility
  // KerangkaKinerjaOptionResponse has { value, label } but form needs Program with { id, kode, nama }
  const programList: any[] = Array.isArray(programsData) 
    ? programsData.map(p => ({
        id: p.value,
        kode: '',
        nama: p.label,
        bidangs: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      }))
    : [];

  // Convert Kegiatan option format to Kegiatan format
  const kegiatanList: any[] = Array.isArray(kegiatansData)
    ? kegiatansData.map(k => ({
        id: k.value,
        kode: '',
        nama: k.label,
        program_id: formProgramId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      }))
    : [];

  // Convert Sub Kegiatan option format
  const subKegiatanList: any[] = Array.isArray(subKegiatansData)
    ? subKegiatansData.map(sk => ({
        id: sk.value,
        kode: '',
        nama: sk.label,
        kegiatan_id: formKegiatanId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      }))
    : [];

  // Convert Indikator list
  const indikatorList = Array.isArray(indikatorsList?.data) 
    ? indikatorsList.data 
    : [];

  // Auto-select single bidang if user has only one
  useEffect(() => {
    if (Array.isArray(bidangsResponseData) && bidangsResponseData.length === 1 && !selectedBidangId) {
      setSelectedBidangId(bidangsResponseData[0].id);
    }
  }, [bidangsResponseData, selectedBidangId]);

  // Tahapan Handlers
  const handleCreateTahapan = async (data: CreateTahapanAnggaranPayload) => {
    await createTahapan.mutateAsync(data);
    setIsTahapanModalOpen(false);
  };

  const handleEditTahapan = (tahapan: TahapanAnggaran) => {
    setSelectedTahapan(tahapan);
    setIsEditTahapanModalOpen(true);
  };

  const handleUpdateTahapan = async (data: CreateTahapanAnggaranPayload) => {
    if (selectedTahapan) {
      await updateTahapan.mutateAsync({ id: selectedTahapan.id, data });
      setIsEditTahapanModalOpen(false);
      setSelectedTahapan(null);
    }
  };

  const handleDeleteTahapan = (tahapan: TahapanAnggaran) => {
    setSelectedTahapan(tahapan);
    setIsDeleteTahapanModalOpen(true);
  };

  const handleConfirmDeleteTahapan = async () => {
    if (selectedTahapan) {
      await deleteTahapan.mutateAsync(selectedTahapan.id);
      setIsDeleteTahapanModalOpen(false);
      setSelectedTahapan(null);
    }
  };

  // Kerangka Handlers
  const handleFormBidangChange = (bidangId: number) => {
    setFormBidangId(bidangId > 0 ? bidangId : undefined);
    setFormProgramId(undefined);
    setFormKegiatanId(undefined);
  };

  const handleFormProgramChange = (programId: number) => {
    setFormProgramId(programId > 0 ? programId : undefined);
    setFormKegiatanId(undefined);
  };

  const handleFormKegiatanChange = (kegiatanId: number) => {
    setFormKegiatanId(kegiatanId > 0 ? kegiatanId : undefined);
  };

  const handleOpenCreateKerangka = () => {
    setFormBidangId(selectedBidangId);
    setFormProgramId(undefined);
    setFormKegiatanId(undefined);
    setIsKerangkaModalOpen(true);
  };

  const handleCreateKerangka = async (data: CreateKerangkaKinerjaPayload) => {
    await createKerangka.mutateAsync(data);
    setIsKerangkaModalOpen(false);
  };

  const handleEditKerangka = (kerangka: KerangkaKinerja) => {
    setSelectedKerangka(kerangka);
    setFormBidangId(kerangka.bidang_id || undefined);
    setFormProgramId(kerangka.program_id || undefined);
    setFormKegiatanId(kerangka.kegiatan_id || undefined);
    setIsEditKerangkaModalOpen(true);
  };

  const handleUpdateKerangka = async (data: UpdateKerangkaKinerjaPayload) => {
    if (selectedKerangka) {
      await updateKerangka.mutateAsync({ id: selectedKerangka.id, data });
      setIsEditKerangkaModalOpen(false);
      setSelectedKerangka(null);
    }
  };

  const handleConfirmDeleteKerangka = async () => {
    if (selectedKerangka) {
      await deleteKerangka.mutateAsync(selectedKerangka.id);
      setIsDeleteKerangkaModalOpen(false);
      setSelectedKerangka(null);
    }
  };

  // Table columns for Tahapan Anggaran
  const tahapanColumns: ColumnDef<TahapanAnggaran>[] = [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ getValue }) => <span className="font-medium">#{getValue() as number}</span>,
    },
    {
      accessorKey: 'nama_tahapan',
      header: 'Nama Tahapan',
      cell: ({ getValue }) => <span>{getValue() as string}</span>,
    },
    {
      accessorKey: 'urutan',
      header: 'Urutan',
      cell: ({ getValue }) => {
        const urutan = getValue() as number;
        const labels: Record<number, string> = { 1: 'Murni', 2: 'Pergeseran', 3: 'Perubahan APBD' };
        return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">{labels[urutan]}</span>;
      },
    },
    {
      accessorKey: 'berlaku_mulai_triwulan',
      header: 'Berlaku Mulai',
      cell: ({ getValue }) => <span>Triwulan {getValue() as number}</span>,
    },
    {
      accessorKey: 'is_active',
      header: 'Status',
      cell: ({ getValue }) => (
        <span className={getValue() ? 'bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-semibold' : 'bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm'}>
          {getValue() ? '✓ Aktif' : 'Tidak Aktif'}
        </span>
      ),
    },
    {
      accessorKey: 'kerangka_kinerjas_count',
      header: 'Total Kerangka',
      cell: ({ getValue }): React.ReactNode => <span>{(getValue() as number) || 0}</span>,
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        return (
          <div className="flex gap-2">
            {can(EDIT_KERANGKA_KINERJA) && (
              <button
                onClick={() => handleEditTahapan(row.original)}
                className="text-blue-600 hover:text-blue-900 p-1 disabled:opacity-50"
                title="Edit"
              >
                <Edit2 size={18} />
              </button>
            )}
            {can(DELETE_KERANGKA_KINERJA) && (
              <button
                onClick={() => handleDeleteTahapan(row.original)}
                className="text-red-600 hover:text-red-900 p-1 disabled:opacity-50"
                title="Delete"
              >
                <Trash2 size={18} />
              </button>
            )}
            {!can(MANAGE_TAHAPAN_ANGGARAN) && (
              <span className="text-xs text-gray-400 italic">No access</span>
            )}
          </div>
        );
      },
    },
  ];

  // Table columns for Kerangka Kinerja
  const kerangkaColumns: ColumnDef<KerangkaKinerja>[] = [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ getValue }) => <span className="font-medium">#{getValue() as number}</span>,
    },
    {
      accessorKey: 'jenis_level',
      header: 'Level',
      cell: ({ getValue }) => {
        const level = getValue() as string;
        const labels: Record<string, string> = {
          program: 'Program',
          kegiatan: 'Kegiatan',
          sub_kegiatan: 'Sub Kegiatan',
        };
        return <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm">{labels[level]}</span>;
      },
    },
    {
      accessorKey: 'kode_dan_nama',
      header: 'Kode & Nama',
      cell: ({ row }) => {
        const level = row.original.jenis_level;
        let kode = '';
        let nama = '';

        if (level === 'program' && row.original.program) {
          kode = row.original.program.kode || '';
          nama = row.original.program.nama || '';
        } else if (level === 'kegiatan' && row.original.kegiatan) {
          kode = row.original.kegiatan.kode || '';
          nama = row.original.kegiatan.nama || '';
        } else if (level === 'sub_kegiatan' && row.original.sub_kegiatan) {
          kode = row.original.sub_kegiatan.kode || '';
          nama = row.original.sub_kegiatan.nama || '';
        }

        return (
          <div className="flex flex-col">
            <span className="font-mono text-sm text-gray-600">{kode || '-'}</span>
            <span className="text-sm font-medium text-gray-900">{nama || '-'}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'indikator_nama',
      header: 'Indikator',
      cell: ({ getValue }) => (
        <span className="text-sm">{getValue() as string || '-'}</span>
      ),
    },
    {
      accessorKey: 'target_capaian',
      header: 'Target',
      cell: ({ getValue, row }): React.ReactNode => (
        <span>{getValue() as string} {row.original.satuan}</span>
      ),
    },
    {
      accessorKey: 'pagu_indikatif',
      header: 'Pagu Indikatif',
      cell: ({ getValue }) => {
        const value = parseFloat(getValue() as string);
        return <span>Rp {value.toLocaleString('id-ID')}</span>;
      },
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        return (
          <div className="flex gap-2">
            <button
              onClick={() => handleEditKerangka(row.original)}
              className="text-blue-600 hover:text-blue-900 p-1"
              title="Edit"
            >
              <Edit2 size={18} />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">📊 Kerangka Kinerja</h1>
        <p className="text-gray-600">Kelola tahapan anggaran dan kerangka kinerja organisasi</p>
      </div>

      {/* Year Selection */}
      <div className="mb-6 flex gap-4 items-center">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tahun Anggaran</label>
          <select
            value={selectedYear}
            onChange={(e) => {
              setSelectedYear(parseInt(e.target.value));
              setCurrentPage(1);
            }}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {[2024, 2025, 2026, 2027, 2028].map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
        
        {/* Show "Buat Tahapan" button only if user has manage_tahapan_anggaran permission */}
        <PermissionGate permission={MANAGE_TAHAPAN_ANGGARAN}>
          <button
            onClick={() => setIsTahapanModalOpen(true)}
            className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md flex items-center gap-2 transition-colors"
          >
            <Plus size={20} /> Buat Tahapan
          </button>
          <div className="mt-6 p-3 bg-yellow-50 border border-yellow-200 rounded-md text-sm text-yellow-700 flex items-center gap-2">
            <span>⚠️ Anda tidak memiliki akses untuk membuat tahapan anggaran.</span>
          </div>
        </PermissionGate>
      </div>

      {/* Tahapan Anggaran Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Tahapan Anggaran</h2>
        {isTahapanLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <div className="mb-4 inline-block">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
              <p className="text-gray-600 text-sm">Memuat data tahapan anggaran...</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <DataTable columns={tahapanColumns} data={tahapanList} />
          </div>
        )}
      </div>

      {/* Bidang Selection - Only show if user has multiple bidangs */}
      {bidangList.length > 1 && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Filter Bidang</label>
          <select
            value={selectedBidangId || ''}
            onChange={(e) => {
              setSelectedBidangId(e.target.value ? parseInt(e.target.value) : undefined);
              setCurrentPage(1);
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Bidang</option>
            {bidangList.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nama}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Show selected bidang info when only 1 bidang */}
      {bidangList.length === 1 && selectedBidangId && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <p className="text-sm text-blue-900 font-medium">
            Bidang Aktif: <span className="font-bold">{bidangList.find(b => b.id === selectedBidangId)?.nama}</span>
          </p>
        </div>
      )}

      {/* Kerangka Kinerja Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Kerangka Kinerja</h2>
          <PermissionGate permission={CREATE_KERANGKA_KINERJA}>
            <button
              onClick={handleOpenCreateKerangka}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md flex items-center gap-2 transition-colors"
            >
              <Plus size={20} /> Buat Kerangka
            </button>
          </PermissionGate>
        </div>
        <div className="mb-6">
          <SelectDropdownSearch
            label="Cari Kerangka Kinerja"
            options={kerangkaOptions}
            value={undefined}
            onSearchChange={(value) => {
              setSearch(value);
              setSearchDisplay(value);
              setCurrentPage(1);
            }}
            onChange={(value, option) => {
              if (value === undefined || !option) {
                setSearch('');
                setSearchDisplay('');
              } else {
                setSearch(option.searchKeyword || '');
                setSearchDisplay(option.label);
              }
              setCurrentPage(1);
            }}
            displayValue={searchDisplay}
            placeholder="Cari kode atau nama..."
            searchPlaceholder="Ketik kode/nama program, kegiatan, sub kegiatan, indikator..."
            isLoading={isKerangkaLoading || isKerangkaFetching}
            isClearable
            emptyMessage={search ? 'Tidak ada hasil pencarian' : 'Belum ada data'}
          />
        </div>
        {search && !isKerangkaLoading && !isKerangkaFetching && (kerangkaData?.data?.length ?? 0) === 0 && (
          <div className="mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
            Tidak ada kerangka kinerja yang cocok dengan pencarian "{search}".
          </div>
        )}
        <div className="overflow-x-auto">
          <DataTable columns={kerangkaColumns} data={kerangkaData?.data || []} />
        </div>
        {kerangkaData && (
          <div className="mt-6 flex flex-col gap-4">
            {/* Pagination Info */}
            <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="text-sm text-gray-700">
                <span className="font-medium">Total Data:</span> {kerangkaData.total} | 
                <span className="font-medium ml-3">Halaman:</span> {kerangkaData.current_page} dari {kerangkaData.last_page} | 
                <span className="font-medium ml-3">Per Halaman:</span> {kerangkaData.per_page}
              </div>
            </div>
            
            {/* Pagination Controls */}
            <Pagination
              currentPage={currentPage}
              lastPage={kerangkaData.last_page}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      {/* Create Tahapan Modal */}
      <Modal isOpen={isTahapanModalOpen} onClose={() => setIsTahapanModalOpen(false)} title="Buat Tahapan Anggaran">
        <TahapanAnggaranForm
          onSubmit={handleCreateTahapan}
          isLoading={createTahapan.isPending}
        />
      </Modal>

      {/* Edit Tahapan Modal */}
      <Modal isOpen={isEditTahapanModalOpen} onClose={() => setIsEditTahapanModalOpen(false)} title="Edit Tahapan Anggaran">
        {selectedTahapan && (
          <TahapanAnggaranForm
            initialData={selectedTahapan}
            onSubmit={handleUpdateTahapan}
            isLoading={updateTahapan.isPending}
          />
        )}
      </Modal>

      {/* Delete Tahapan Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteTahapanModalOpen}
        onClose={() => setIsDeleteTahapanModalOpen(false)}
        onConfirm={handleConfirmDeleteTahapan}
        title="Hapus Tahapan Anggaran"
        message={`Apakah Anda yakin ingin menghapus tahapan "${selectedTahapan?.nama_tahapan}"?`}
        isLoading={deleteTahapan.isPending}
      />

      {/* Create Kerangka Modal */}
      <Modal isOpen={isKerangkaModalOpen} onClose={() => setIsKerangkaModalOpen(false)} title="Buat Kerangka Kinerja" size="lg">
        <KerangkaKinerjaForm
          onSubmit={handleCreateKerangka}
          isLoading={createKerangka.isPending}
          bidangs={bidangList}
          programs={programList}
          kegiatans={kegiatanList}
          subKegiatans={subKegiatanList}
          indikators={indikatorList}
          onBidangChange={handleFormBidangChange}
          onProgramChange={handleFormProgramChange}
          onKegiatanChange={handleFormKegiatanChange}
        />
      </Modal>

      {/* Edit Kerangka Modal */}
      <Modal isOpen={isEditKerangkaModalOpen} onClose={() => setIsEditKerangkaModalOpen(false)} title="Edit Kerangka Kinerja" size="lg">
        {selectedKerangka && (
          <KerangkaKinerjaForm
            initialData={selectedKerangka}
            onSubmit={handleUpdateKerangka}
            isLoading={updateKerangka.isPending}
            bidangs={bidangList}
            programs={programList}
            kegiatans={kegiatanList}
            subKegiatans={subKegiatanList}
            indikators={indikatorList}
            onBidangChange={handleFormBidangChange}
            onProgramChange={handleFormProgramChange}
            onKegiatanChange={handleFormKegiatanChange}
          />
        )}
      </Modal>

      {/* Delete Kerangka Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteKerangkaModalOpen}
        onClose={() => setIsDeleteKerangkaModalOpen(false)}
        onConfirm={handleConfirmDeleteKerangka}
        title="Hapus Kerangka Kinerja"
        message={`Apakah Anda yakin ingin menghapus kerangka kinerja ini?`}
        isLoading={deleteKerangka.isPending}
      />
    </div>
  );
};
