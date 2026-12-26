import { useState } from 'react';
import { Check, AlertTriangle, X } from 'lucide-react';
import Button from '../ui/Button';
import IntegerInput from '../ui/IntegerInput';
import CurrencyInput from '../ui/CurrencyInput';
import { SelectDropdownSearch } from '../ui/SelectDropdownSearch';
import { useKerangkaKinerjaList } from '../../hooks/useRealisasiKinerja';
import type {
  RealisasiKinerja,
  KerangkaKinerja,
  CreateRealisasiKinerjaPayload,
  UpdateRealisasiKinerjaPayload,
} from '../../types';

interface RealisasiInputFormProps {
  kerangkaKinerjaList?: KerangkaKinerja[];
  existingRealisasi: RealisasiKinerja[];
  onSave: (data: CreateRealisasiKinerjaPayload) => Promise<void>;
  onUpdate?: (id: number, data: UpdateRealisasiKinerjaPayload) => Promise<void>;
  onClose?: () => void;
  editId?: number;
  editMode?: boolean;
  userBidangId?: number;
  isSuperAdmin?: boolean;
  tahun?: number;
}

type TriwulanType = 1 | 2 | 3 | 4;

type RealisasiFormData = Record<
  TriwulanType,
  { realisasi_capaian: string; realisasi_anggaran: string; keterangan: string }
>;

const ALL_TRIWULAN: TriwulanType[] = [1, 2, 3, 4];

const TRIWULAN_MONTHS: Record<TriwulanType, { start: number; end: number; label: string }> = {
  1: { start: 1, end: 3, label: 'TW1 (Jan-Mar)' },
  2: { start: 4, end: 6, label: 'TW2 (Apr-Jun)' },
  3: { start: 7, end: 9, label: 'TW3 (Jul-Sep)' },
  4: { start: 10, end: 12, label: 'TW4 (Oct-Dec)' },
};

const createEmptyFormData = (): RealisasiFormData => ({
  1: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
  2: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
  3: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
  4: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
});

// Backend menyimpan angka sebagai string desimal (mis. "100.00" atau "1000000.00").
// Input kita hanya menerima digit mentah, jadi normalisasi ke integer string.
const toIntegerString = (value: string | number | undefined | null): string => {
  if (value === undefined || value === null || value === '') return '';
  const parsed = parseFloat(String(value));
  if (!Number.isFinite(parsed)) return '';
  return String(Math.max(0, Math.trunc(parsed)));
};

const getSubKegiatanKode = (k: KerangkaKinerja): string =>
  k.sub_kegiatan?.kode ??
  (k as unknown as { subKegiatan?: { kode?: string } }).subKegiatan?.kode ??
  '';

export const RealisasiInputForm = ({
  kerangkaKinerjaList = [],
  existingRealisasi = [],
  onSave,
  onUpdate,
  onClose,
  editId,
  editMode = false,
  userBidangId,
  isSuperAdmin = false,
  tahun,
}: RealisasiInputFormProps) => {
  const editingRealisasi =
    editMode && editId
      ? existingRealisasi.find((r) => r.id === editId)
      : undefined;

  const [selectedKerangkaId, setSelectedKerangkaId] = useState<number | undefined>(
    () => editingRealisasi?.kerangka_kinerja_id
  );
  const [selectedKerangka, setSelectedKerangka] = useState<KerangkaKinerja | undefined>(
    () => {
      if (!editingRealisasi) return undefined;
      return (
        kerangkaKinerjaList.find((k) => k.id === editingRealisasi.kerangka_kinerja_id) ??
        (editingRealisasi.kerangka_kinerja as unknown as KerangkaKinerja | undefined)
      );
    }
  );
  const [search, setSearch] = useState('');

  const {
    data: searchedKerangka = [],
    isLoading: isKerangkaSearchLoading,
  } = useKerangkaKinerjaList(
    tahun ?? 0,
    userBidangId,
    editMode ? '' : search,
    !editMode && !!tahun
  );
  const [activeTriwulan, setActiveTriwulan] = useState<TriwulanType>(
    () => (editingRealisasi?.triwulan as TriwulanType) || 1
  );
  // Tampilkan semua TW agar bidang yang ketinggalan input TW sebelumnya tetap bisa mengisi
  const availableTriwulan = ALL_TRIWULAN;

  // Filter kerangka based on user's bidang if not super_admin
  // AND only show sub_kegiatan level (kecuali edit mode: kerangka sudah terikat ke realisasi)
  const availableKerangka = editMode
    ? kerangkaKinerjaList
    : (isSuperAdmin
        ? searchedKerangka
        : searchedKerangka.filter((k) => k.bidang_id === userBidangId)
      ).filter((k) => k.jenis_level === 'sub_kegiatan');

  const [formData, setFormData] = useState<RealisasiFormData>(() => {
    const initial = createEmptyFormData();
    if (editingRealisasi) {
      const tw = editingRealisasi.triwulan as TriwulanType;
      initial[tw] = {
        realisasi_capaian: toIntegerString(editingRealisasi.realisasi_capaian),
        realisasi_anggaran: toIntegerString(editingRealisasi.realisasi_anggaran),
        keterangan: editingRealisasi.keterangan || '',
      };
    }
    return initial;
  });
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleKerangkaChange = (value: number | string | undefined) => {
    const kerangkaId =
      value === undefined || value === '' ? undefined : Number(value);
    setSelectedKerangkaId(kerangkaId);

    if (!kerangkaId) {
      setSelectedKerangka(undefined);
      if (!editMode) setSearch('');
      return;
    }

    const nextKerangka = availableKerangka.find((k) => k.id === kerangkaId);
    setSelectedKerangka(nextKerangka);

    if (!editMode) setSearch('');
    if (editMode) return;

    const newFormData = createEmptyFormData();
    existingRealisasi
      .filter((r) => r.kerangka_kinerja_id === kerangkaId)
      .forEach((r) => {
        const tw = r.triwulan as TriwulanType;
        newFormData[tw] = {
          realisasi_capaian: toIntegerString(r.realisasi_capaian),
          realisasi_anggaran: toIntegerString(r.realisasi_anggaran),
          keterangan: r.keterangan || '',
        };
      });
    setFormData(newFormData);
  };

  const handleInputChange = (tw: TriwulanType, field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [tw]: { ...prev[tw], [field]: value },
    }));
  };

  const calculatePersentase = (capaian: number, target: number): number => {
    if (target === 0) return 0;
    return (capaian / target) * 100;
  };

  const calculateSerapan = (anggaran: number, pagu: number): number => {
    if (pagu === 0) return 0;
    return (anggaran / pagu) * 100;
  };

  const getWarnings = (tw: TriwulanType) => {
    const warnings: string[] = [];
    if (!selectedKerangka) return warnings;

    const data = formData[tw];
    const capaian = parseFloat(data.realisasi_capaian) || 0;
    const anggaran = parseFloat(data.realisasi_anggaran) || 0;

    const persentaseCapaian = calculatePersentase(capaian, parseFloat(selectedKerangka.target_capaian));
    const persentaseSerapan = calculateSerapan(anggaran, parseFloat(selectedKerangka.pagu_akhir || selectedKerangka.pagu_indikatif || '0'));

    if (persentaseCapaian > 100) {
      warnings.push(`Realisasi capaian (${capaian}) melebihi target (${selectedKerangka.target_capaian}). Persentase: ${persentaseCapaian.toFixed(2)}%`);
    }
    if (persentaseSerapan > 100) {
      warnings.push(`Realisasi anggaran melebihi pagu akhir. Serapan: ${persentaseSerapan.toFixed(2)}%`);
    }

    return warnings;
  };

  const handleSave = async (tw: TriwulanType) => {
    if (!selectedKerangkaId) {
      setErrorMessage('Pilih Sub Kegiatan terlebih dahulu');
      return;
    }

    const data = formData[tw];
    if (!data.realisasi_capaian || !data.realisasi_anggaran) {
      setErrorMessage('Realisasi capaian dan anggaran harus diisi');
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage('');

      if (editMode && editId) {
        if (!onUpdate) {
          throw new Error('Fungsi update realisasi tidak tersedia');
        }

        await onUpdate(editId, {
          realisasi_capaian: Number(data.realisasi_capaian),
          realisasi_anggaran: Number(data.realisasi_anggaran),
          keterangan: data.keterangan,
        });
      } else {
        const payload: CreateRealisasiKinerjaPayload = {
          kerangka_kinerja_id: selectedKerangkaId,
          triwulan: tw,
          realisasi_capaian: Number(data.realisasi_capaian),
          realisasi_anggaran: Number(data.realisasi_anggaran),
          keterangan: data.keterangan || undefined,
        };

        await onSave(payload);
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menyimpan data');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(createEmptyFormData());
    setSelectedKerangkaId(undefined);
    setSelectedKerangka(undefined);
    setSearch('');
    onClose?.();
  };

  const selectOptions = availableKerangka.map((k) => {
    const kode = getSubKegiatanKode(k);
    return {
      id: k.id,
      label: `${kode ? `${kode} - ` : ''}${k.sub_kegiatan_nama || '-'} (Target: ${k.target_capaian} ${k.satuan})`,
      meta: k,
    };
  });

  const data = formData[activeTriwulan];
  const paguAkhir = selectedKerangka?.pagu_akhir || selectedKerangka?.pagu_indikatif || '0';
  const persentaseCapaian = selectedKerangka ? calculatePersentase(parseFloat(data.realisasi_capaian) || 0, parseFloat(selectedKerangka.target_capaian)) : 0;
  const persentaseSerapan = selectedKerangka ? calculateSerapan(parseFloat(data.realisasi_anggaran) || 0, parseFloat(paguAkhir)) : 0;
  const warnings = getWarnings(activeTriwulan);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
          <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-medium text-green-900">Tersimpan Sukses</h3>
            <p className="text-sm text-green-700">Data realisasi telah disimpan</p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-medium text-red-900">Error</h3>
            <p className="text-sm text-red-700">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Kerangka Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {editMode ? 'Sub Kegiatan' : 'Pilih Sub Kegiatan'}{' '}
          {!editMode && <span className="text-red-500">*</span>}
        </label>
        {editMode ? (
          <div className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-700">
            {selectedKerangka?.sub_kegiatan_nama || '-'}
          </div>
        ) : (
          <SelectDropdownSearch
            options={selectOptions}
            value={selectedKerangkaId}
            onChange={(value) => handleKerangkaChange(value)}
            onSearchChange={(value) => setSearch(value)}
            onClear={() => setActiveTriwulan(1)}
            placeholder="Cari Sub Kegiatan..."
            searchPlaceholder="Cari nama atau kode..."
            isLoading={isKerangkaSearchLoading}
            isClearable
            emptyMessage="Tidak ada sub kegiatan ditemukan"
          />
        )}
      </div>

      {/* Target & Pagu Info */}
      {selectedKerangka && (
        <div className="grid grid-cols-2 gap-4 bg-blue-50 p-4 rounded-lg">
          <div>
            <p className="text-xs text-gray-600">Target Capaian</p>
            <p className="text-lg font-semibold text-gray-900">
              {selectedKerangka.target_capaian} {selectedKerangka.satuan}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600">Pagu Akhir</p>
            <p className="text-lg font-semibold text-gray-900">
              Rp {parseFloat(paguAkhir).toLocaleString('id-ID')}
            </p>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-gray-600">Sifat Indikator</p>
            <p className="text-sm font-medium text-gray-900 capitalize">
              {selectedKerangka.sifat_indikator}
            </p>
          </div>
        </div>
      )}

      {/* Triwulan Tabs */}
      {selectedKerangka && (
        <>
          {editMode ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
              <span className="text-xs font-medium text-gray-600 uppercase">Triwulan</span>
              <p className="text-sm font-semibold text-gray-900 mt-0.5">
                {TRIWULAN_MONTHS[activeTriwulan].label}
              </p>
            </div>
          ) : (
            <div className="flex gap-2 border-b border-gray-200">
              {availableTriwulan.map((tw) => (
                <button
                  key={tw}
                  onClick={() => setActiveTriwulan(tw)}
                  className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                    activeTriwulan === tw
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {TRIWULAN_MONTHS[tw].label}
                </button>
              ))}
            </div>
          )}

          {/* Input Fields */}
          <div className="space-y-4">
            <div>
              <IntegerInput
                label="Realisasi Capaian"
                value={data.realisasi_capaian}
                onChange={(value) =>
                  handleInputChange(activeTriwulan, 'realisasi_capaian', value)
                }
                placeholder="Masukkan jumlah capaian"
                helpText={`Satuan: ${selectedKerangka.satuan}`}
              />
              {data.realisasi_capaian && (
                <p className="text-sm text-blue-600 mt-2">
                  Persentase Capaian: <span className="font-semibold">{persentaseCapaian.toFixed(2)}%</span>
                </p>
              )}
            </div>

            <div>
              <CurrencyInput
                label="Realisasi Anggaran (Rp)"
                value={data.realisasi_anggaran}
                onChange={(value) =>
                  handleInputChange(activeTriwulan, 'realisasi_anggaran', value)
                }
                placeholder="Masukkan jumlah anggaran"
                helpText="Contoh: 1.000.000"
              />
              {data.realisasi_anggaran && (
                <p className="text-sm text-blue-600 mt-2">
                  Persentase Serapan: <span className="font-semibold">{persentaseSerapan.toFixed(2)}%</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Keterangan
              </label>
              <textarea
                value={data.keterangan}
                onChange={(e) => handleInputChange(activeTriwulan, 'keterangan', e.target.value)}
                placeholder="Tambahkan keterangan (opsional)"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Warnings */}
            {warnings.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 space-y-2">
                {warnings.map((warning, idx) => (
                  <div key={idx} className="flex gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-yellow-700">{warning}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
            >
              Batal
            </Button>
            <Button
              onClick={() => handleSave(activeTriwulan)}
              loading={isSaving}
              disabled={isSaving || !data.realisasi_capaian || !data.realisasi_anggaran}
            >
              {isSaving ? 'Menyimpan...' : editMode ? 'Perbarui' : 'Simpan'}
            </Button>
          </div>
        </>
      )}

      {!selectedKerangka && selectedKerangkaId !== undefined && (
        <div className="text-center py-8 text-gray-500">
          Memuat data Sub Kegiatan...
        </div>
      )}
    </div>
  );
};

export default RealisasiInputForm;
