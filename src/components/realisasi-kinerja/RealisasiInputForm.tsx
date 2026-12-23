import { useState, useEffect } from 'react';
import { Check, AlertTriangle, X } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { SelectSearchComponent } from '../ui/SelectSearchComponent';
import { useAvailableTriwulanByTahapan } from '../../hooks/useTahapanAnggaran';
import { usePermission } from '../../hooks/usePermission';
import { VIEW_TAHAPAN_ANGGARAN, MANAGE_TAHAPAN_ANGGARAN } from '../../lib/permissions';
import type { RealisasiKinerja, KerangkaKinerja, CreateRealisasiKinerjaPayload } from '../../types';

interface RealisasiInputFormProps {
  kerangkaKinerjaList: KerangkaKinerja[];
  existingRealisasi: RealisasiKinerja[];
  onSave: (data: CreateRealisasiKinerjaPayload) => Promise<void>;
  onClose?: () => void;
  editId?: number;
  editMode?: boolean;
  userBidangId?: number;
  isSuperAdmin?: boolean;
  tahun?: number;
}

type TriwulanType = 1 | 2 | 3 | 4;

const TRIWULAN_MONTHS: Record<TriwulanType, { start: number; end: number; label: string }> = {
  1: { start: 1, end: 3, label: 'TW1 (Jan-Mar)' },
  2: { start: 4, end: 6, label: 'TW2 (Apr-Jun)' },
  3: { start: 7, end: 9, label: 'TW3 (Jul-Sep)' },
  4: { start: 10, end: 12, label: 'TW4 (Oct-Dec)' },
};

export const RealisasiInputForm = ({
  kerangkaKinerjaList,
  existingRealisasi = [],
  onSave,
  onClose,
  editId,
  editMode = false,
  userBidangId,
  isSuperAdmin = false,
  tahun = new Date().getFullYear(),
}: RealisasiInputFormProps) => {
  const [selectedKerangkaId, setSelectedKerangkaId] = useState<number | undefined>();
  const [activeTriwulan, setActiveTriwulan] = useState<TriwulanType>(1);
  
  const { canAny } = usePermission();
  const canViewTahapan = canAny([VIEW_TAHAPAN_ANGGARAN, MANAGE_TAHAPAN_ANGGARAN]);
  
  // Get available triwulan from tahapan_anggaran only if user has permission
  const { availableTriwulan } = useAvailableTriwulanByTahapan(tahun, canViewTahapan);

  useEffect(() => {
    if (!editMode && !availableTriwulan.includes(activeTriwulan)) {
      setActiveTriwulan(availableTriwulan[0]);
    }
  }, [editMode, availableTriwulan, activeTriwulan]);
  
  // Filter kerangka based on user's bidang if not super_admin
  // AND only show sub_kegiatan level
  const filteredKerangkaList = (isSuperAdmin 
    ? kerangkaKinerjaList 
    : kerangkaKinerjaList.filter(k => k.bidang_id === userBidangId)
  ).filter(k => k.jenis_level === 'sub_kegiatan');
  
  // Debug logging
  useEffect(() => {
    console.log('DEBUG: kerangkaKinerjaList', kerangkaKinerjaList);
    console.log('DEBUG: filteredKerangkaList', filteredKerangkaList);
    console.log('DEBUG: isSuperAdmin', isSuperAdmin);
    console.log('DEBUG: userBidangId', userBidangId);
  }, [kerangkaKinerjaList, filteredKerangkaList, isSuperAdmin, userBidangId]);
  const [formData, setFormData] = useState<Record<TriwulanType, {
    realisasi_capaian: string;
    realisasi_anggaran: string;
    keterangan: string;
  }>>({
    1: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
    2: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
    3: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
    4: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
  });
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const selectedKerangka = filteredKerangkaList.find((k) => k.id === selectedKerangkaId);

  useEffect(() => {
    if (editMode && editId && existingRealisasi.length > 0) {
      const editingRealisasi = existingRealisasi.find((r) => r.id === editId);
      if (editingRealisasi) {
        setSelectedKerangkaId(editingRealisasi.kerangka_kinerja_id);
        const tw = editingRealisasi.triwulan as TriwulanType;
        setActiveTriwulan(tw);
        setFormData((prev) => ({
          ...prev,
          [tw]: {
            realisasi_capaian: editingRealisasi.realisasi_capaian.toString(),
            realisasi_anggaran: editingRealisasi.realisasi_anggaran.toString(),
            keterangan: editingRealisasi.keterangan || '',
          },
        }));
      }
    }
  }, [editMode, editId, existingRealisasi]);

  useEffect(() => {
    if (!editMode && selectedKerangkaId) {
      const kerangkaRealisasi = existingRealisasi.filter(
        (r) => r.kerangka_kinerja_id === selectedKerangkaId
      );

      const newFormData = { ...formData };
      kerangkaRealisasi.forEach((r) => {
        const tw = r.triwulan as TriwulanType;
        newFormData[tw] = {
          realisasi_capaian: r.realisasi_capaian.toString(),
          realisasi_anggaran: r.realisasi_anggaran.toString(),
          keterangan: r.keterangan || '',
        };
      });
      setFormData(newFormData);
    }
  }, [!editMode && selectedKerangkaId]);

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

      const payload: CreateRealisasiKinerjaPayload = {
        kerangka_kinerja_id: selectedKerangkaId,
        triwulan: tw,
        realisasi_capaian: parseFloat(data.realisasi_capaian),
        realisasi_anggaran: parseFloat(data.realisasi_anggaran),
        keterangan: data.keterangan || undefined,
      };

      await onSave(payload);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menyimpan data');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      1: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
      2: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
      3: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
      4: { realisasi_capaian: '', realisasi_anggaran: '', keterangan: '' },
    });
    setSelectedKerangkaId(undefined);
    onClose?.();
  };

  const selectOptions = filteredKerangkaList.map((k) => ({
    id: k.id,
    label: `${k.sub_kegiatan_nama} (Target: ${k.target_capaian} ${k.satuan})`,
  }));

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

      {/* Debug Info */}
      {typeof window !== 'undefined' && (window as any).__DEV__ && (
        <div className="bg-gray-100 border border-gray-300 rounded-lg p-3 text-xs font-mono">
          <p>Total kerangka: {kerangkaKinerjaList.length}</p>
          <p>Filtered kerangka: {filteredKerangkaList.length}</p>
          <p>Select options: {selectOptions.length}</p>
        </div>
      )}

      {/* Kerangka Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Pilih Sub Kegiatan <span className="text-red-500">*</span>
        </label>
        <SelectSearchComponent
          options={selectOptions}
          value={selectedKerangkaId}
          onChange={(value) => setSelectedKerangkaId(value as number)}
          placeholder="Cari Sub Kegiatan..."
          searchPlaceholder="Cari nama atau kode..."
        />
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

          {/* Input Fields */}
          <div className="space-y-4">
            <div>
              <Input
                label="Realisasi Capaian"
                type="number"
                step="0.01"
                min="0"
                value={data.realisasi_capaian}
                onChange={(e) => handleInputChange(activeTriwulan, 'realisasi_capaian', e.target.value)}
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
              <Input
                label="Realisasi Anggaran (Rp)"
                type="number"
                step="0.01"
                min="0"
                value={data.realisasi_anggaran}
                onChange={(e) => handleInputChange(activeTriwulan, 'realisasi_anggaran', e.target.value)}
                placeholder="Masukkan jumlah anggaran"
                helpText="Format: Rupiah (tanpa separator)"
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
              {isSaving ? 'Menyimpan...' : 'Simpan'}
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
