import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState } from 'react';
import type {
  KerangkaKinerja,
  Bidang,
  Program,
  Kegiatan,
  SubKegiatan,
  Indikator,
  UpdateKerangkaKinerjaPayload,
} from '../../types';

const kerangkaKinerjaSchema = z.object({
  tahun_anggaran: z.coerce.number().min(2000).max(2100),
  bidang_id: z.coerce.number().min(1),
  program_id: z.coerce.number().min(1),
  kegiatan_id: z.coerce.number().optional(),
  sub_kegiatan_id: z.coerce.number().optional(),
  jenis_level: z.enum(['program', 'kegiatan', 'sub_kegiatan']),
  indikator_id: z.coerce.number().optional(),
  sifat_indikator: z.enum(['kumulatif', 'non_kumulatif']),
  target_capaian: z.coerce.number().min(0, 'Target capaian harus >= 0'),
  satuan: z.string().max(50, 'Satuan maksimal 50 karakter').nullable().optional(),
  pagu_indikatif: z.coerce.number().min(0, 'Pagu indikatif harus >= 0'),
  dasar_perubahan: z.string().nullable().optional(),
});

const editKerangkaKinerjaSchema = z.object({
  sifat_indikator: z.enum(['kumulatif', 'non_kumulatif']),
  target_capaian: z.coerce.number().min(0, 'Target capaian harus >= 0'),
  satuan: z.string().max(50, 'Satuan maksimal 50 karakter').nullable().optional(),
  pagu_indikatif: z.coerce.number().min(0, 'Pagu indikatif harus >= 0').optional(),
  dasar_perubahan: z.string().nullable().optional(),
});

type KerangkaKinerjaFormData = z.infer<typeof kerangkaKinerjaSchema>;

interface KerangkaKinerjaFormProps {
  initialData?: KerangkaKinerja;
  bidangs: Bidang[];
  programs?: Program[];
  kegiatans?: Kegiatan[];
  subKegiatans?: SubKegiatan[];
  indikators?: Indikator[];
  onSubmit: (data: any) => Promise<void>;
  isLoading?: boolean;
  onBidangChange?: (bidangId: number) => void;
  onProgramChange?: (programId: number) => void;
  onKegiatanChange?: (kegiatanId: number) => void;
}

const getInitialPagu = (data?: KerangkaKinerja): number => {
  if (!data) return 0;
  const raw = data.pagu_akhir ?? data.pagu_indikatif;
  const parsed = raw !== undefined && raw !== null ? Number(raw) : 0;
  return Number.isNaN(parsed) ? 0 : parsed;
};

const getInitialTarget = (data?: KerangkaKinerja): number => {
  if (!data) return 0;
  const parsed = data.target_capaian !== undefined && data.target_capaian !== null ? Number(data.target_capaian) : 0;
  return Number.isNaN(parsed) ? 0 : parsed;
};

const formatLevelLabel = (level: string): string => {
  if (level === 'program') return 'Program';
  if (level === 'kegiatan') return 'Kegiatan';
  if (level === 'sub_kegiatan') return 'Sub Kegiatan';
  return level;
};

export const KerangkaKinerjaForm = ({
  initialData,
  bidangs,
  programs = [],
  kegiatans = [],
  subKegiatans = [],
  indikators = [],
  onSubmit,
  isLoading = false,
  onBidangChange,
  onProgramChange,
  onKegiatanChange,
}: KerangkaKinerjaFormProps) => {
  const isEditMode = !!initialData;
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm<KerangkaKinerjaFormData>({
    resolver: zodResolver(isEditMode ? editKerangkaKinerjaSchema : kerangkaKinerjaSchema) as any,
    defaultValues: {
      tahun_anggaran: initialData?.tahun_anggaran || new Date().getFullYear(),
      bidang_id: initialData?.bidang_id,
      program_id: initialData?.program_id,
      kegiatan_id: initialData?.kegiatan_id,
      sub_kegiatan_id: initialData?.sub_kegiatan_id,
      jenis_level: initialData?.jenis_level || 'program',
      indikator_id: initialData?.indikator_id,
      sifat_indikator: initialData?.sifat_indikator || 'kumulatif',
      target_capaian: getInitialTarget(initialData),
      satuan: initialData?.satuan || '',
      pagu_indikatif: getInitialPagu(initialData),
      dasar_perubahan: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        tahun_anggaran: initialData.tahun_anggaran,
        bidang_id: initialData.bidang_id,
        program_id: initialData.program_id,
        kegiatan_id: initialData.kegiatan_id,
        sub_kegiatan_id: initialData.sub_kegiatan_id,
        jenis_level: initialData.jenis_level,
        indikator_id: initialData.indikator_id,
        sifat_indikator: initialData.sifat_indikator || 'kumulatif',
        target_capaian: getInitialTarget(initialData),
        satuan: initialData.satuan || '',
        pagu_indikatif: getInitialPagu(initialData),
        dasar_perubahan: '',
      });
      setSubmitError(null);
    }
  }, [initialData, reset]);

  const jenis_level = isEditMode ? initialData.jenis_level : watch('jenis_level');
  const isSubKegiatan = jenis_level === 'sub_kegiatan';
  const bidang_id = watch('bidang_id');
  const program_id = watch('program_id');
  const kegiatan_id = watch('kegiatan_id');

  useEffect(() => {
    if (!isEditMode && bidang_id && onBidangChange) {
      onBidangChange(bidang_id);
      setValue('program_id', 0);
      setValue('kegiatan_id', 0);
      setValue('sub_kegiatan_id', 0);
    }
  }, [bidang_id, isEditMode]);

  useEffect(() => {
    if (!isEditMode && program_id && onProgramChange) {
      onProgramChange(program_id);
      setValue('kegiatan_id', 0);
      setValue('sub_kegiatan_id', 0);
    }
  }, [program_id, isEditMode]);

  useEffect(() => {
    if (!isEditMode && kegiatan_id && onKegiatanChange) {
      onKegiatanChange(kegiatan_id);
      setValue('sub_kegiatan_id', 0);
    }
  }, [kegiatan_id, isEditMode]);

  const handleFormSubmit = async (data: KerangkaKinerjaFormData) => {
    setSubmitError(null);
    try {
      if (isEditMode) {
        const payload: UpdateKerangkaKinerjaPayload = {
          sifat_indikator: data.sifat_indikator,
          target_capaian: Number(data.target_capaian),
          satuan: data.satuan && data.satuan.trim() !== '' ? data.satuan.trim() : null,
        };
        if (isSubKegiatan) {
          payload.pagu_indikatif = Number(data.pagu_indikatif);
          payload.dasar_perubahan =
            data.dasar_perubahan && data.dasar_perubahan.trim() !== ''
              ? data.dasar_perubahan.trim()
              : null;
        }
        await onSubmit(payload);
        return;
      }

      // Create mode: clean up fields not relevant to the selected level
      const cleanedData = { ...data };
      if (data.jenis_level === 'program') {
        cleanedData.kegiatan_id = undefined;
        cleanedData.sub_kegiatan_id = undefined;
      } else if (data.jenis_level === 'kegiatan') {
        cleanedData.sub_kegiatan_id = undefined;
      }
      await onSubmit(cleanedData);
    } catch (error: any) {
      const responseData = error?.response?.data;
      if (responseData?.errors && typeof responseData.errors === 'object') {
        const firstErrors = Object.values(responseData.errors)
          .flat()
          .filter(Boolean)
          .join(' ');
        setSubmitError(firstErrors || responseData.message || 'Gagal menyimpan perubahan.');
      } else {
        setSubmitError(responseData?.message || error?.message || 'Gagal menyimpan perubahan.');
      }
    }
  };

  const bidangDisplay =
    initialData?.bidang_nama ||
    initialData?.bidang?.nama ||
    bidangs.find((b) => b.id === initialData?.bidang_id)?.nama ||
    '-';

  const programDisplay =
    initialData?.program_nama ||
    initialData?.program?.nama ||
    programs.find((p) => p.id === initialData?.program_id)?.nama ||
    '-';

  const kegiatanDisplay =
    initialData?.kegiatan_nama ||
    initialData?.kegiatan?.nama ||
    kegiatans.find((k) => k.id === initialData?.kegiatan_id)?.nama ||
    '-';

  const subKegiatanDisplay =
    initialData?.sub_kegiatan_nama ||
    initialData?.sub_kegiatan?.nama ||
    subKegiatans.find((sk) => sk.id === initialData?.sub_kegiatan_id)?.nama ||
    '-';

  const indikatorDisplay =
    initialData?.indikator_nama ||
    initialData?.indikator?.nama ||
    indikators.find((i) => i.id === initialData?.indikator_id)?.nama ||
    '-';

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit, (formErrors) => {
        const messages = Object.values(formErrors)
          .map((err: any) => err?.message)
          .filter(Boolean);
        setSubmitError(
          messages.length > 0
            ? messages.join(' ')
            : 'Periksa kembali input form yang belum valid.'
        );
      })}
      className="space-y-4"
    >
      {submitError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
          {submitError}
        </div>
      )}

      {isEditMode ? (
        <div className="space-y-3 p-4 bg-gray-50 border border-gray-200 rounded-md">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Tahun Anggaran
              </label>
              <input
                type="text"
                value={initialData.tahun_anggaran}
                disabled
                className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Jenis Level
              </label>
              <input
                type="text"
                value={formatLevelLabel(initialData.jenis_level)}
                disabled
                className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Bidang
            </label>
            <input
              type="text"
              value={bidangDisplay}
              disabled
              className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Program
            </label>
            <input
              type="text"
              value={programDisplay}
              disabled
              className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700"
            />
          </div>

          {(jenis_level === 'kegiatan' || jenis_level === 'sub_kegiatan') && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Kegiatan
              </label>
              <input
                type="text"
                value={kegiatanDisplay}
                disabled
                className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700"
              />
            </div>
          )}

          {jenis_level === 'sub_kegiatan' && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Sub Kegiatan
              </label>
              <input
                type="text"
                value={subKegiatanDisplay}
                disabled
                className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700"
              />
            </div>
          )}

          {initialData.indikator_id && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Indikator
              </label>
              <input
                type="text"
                value={indikatorDisplay}
                disabled
                className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700"
              />
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tahun Anggaran <span className="text-red-500">*</span>
              </label>
              <input
                {...register('tahun_anggaran')}
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                disabled
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jenis Level <span className="text-red-500">*</span>
              </label>
              <select
                {...register('jenis_level')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="program">Program</option>
                <option value="kegiatan">Kegiatan</option>
                <option value="sub_kegiatan">Sub Kegiatan</option>
              </select>
              {errors.jenis_level && (
                <p className="mt-1 text-sm text-red-600">{errors.jenis_level.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bidang <span className="text-red-500">*</span>
            </label>
            <select
              {...register('bidang_id')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Pilih Bidang</option>
              {bidangs.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nama}
                </option>
              ))}
            </select>
            {errors.bidang_id && (
              <p className="mt-1 text-sm text-red-600">{errors.bidang_id.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Program <span className="text-red-500">*</span>
            </label>
            <select
              {...register('program_id')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Pilih Program</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama}
                </option>
              ))}
            </select>
            {errors.program_id && (
              <p className="mt-1 text-sm text-red-600">{errors.program_id.message}</p>
            )}
          </div>

          {(jenis_level === 'kegiatan' || jenis_level === 'sub_kegiatan') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kegiatan <span className="text-red-500">*</span>
              </label>
              <select
                {...register('kegiatan_id')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Pilih Kegiatan</option>
                {kegiatans.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>
              {errors.kegiatan_id && (
                <p className="mt-1 text-sm text-red-600">{errors.kegiatan_id.message}</p>
              )}
            </div>
          )}

          {jenis_level === 'sub_kegiatan' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sub Kegiatan <span className="text-red-500">*</span>
              </label>
              <select
                {...register('sub_kegiatan_id')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Pilih Sub Kegiatan</option>
                {subKegiatans.map((sk) => (
                  <option key={sk.id} value={sk.id}>
                    {sk.nama}
                  </option>
                ))}
              </select>
              {errors.sub_kegiatan_id && (
                <p className="mt-1 text-sm text-red-600">{errors.sub_kegiatan_id.message}</p>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Indikator
            </label>
            <select
              {...register('indikator_id')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Pilih Indikator</option>
              {indikators.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.nama}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Sifat Indikator <span className="text-red-500">*</span>
        </label>
        <select
          {...register('sifat_indikator')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="kumulatif">Kumulatif</option>
          <option value="non_kumulatif">Non-Kumulatif</option>
        </select>
        {errors.sifat_indikator && (
          <p className="mt-1 text-sm text-red-600">{errors.sifat_indikator.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Target Capaian <span className="text-red-500">*</span>
          </label>
          <input
            {...register('target_capaian')}
            type="number"
            step="0.01"
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="0"
          />
          {errors.target_capaian && (
            <p className="mt-1 text-sm text-red-600">{errors.target_capaian.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Satuan
          </label>
          <input
            {...register('satuan')}
            type="text"
            maxLength={50}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., %, Dokumen, Laporan"
          />
          {errors.satuan && (
            <p className="mt-1 text-sm text-red-600">{errors.satuan.message}</p>
          )}
        </div>
      </div>

      {isEditMode && !isSubKegiatan ? (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
          <p className="text-xs font-medium text-blue-900 mb-1">Pagu Indikatif (Otomatis)</p>
          <p className="text-sm font-semibold text-blue-950">
            Rp {getInitialPagu(initialData).toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-blue-700 mt-1">
            Pagu pada level {formatLevelLabel(jenis_level)} dihitung otomatis dari total Sub Kegiatan di bawahnya.
          </p>
        </div>
      ) : (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pagu Indikatif <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-500">Rp</span>
              <input
                {...register('pagu_indikatif')}
                type="number"
                step="1"
                min="0"
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="0"
              />
            </div>
            {errors.pagu_indikatif && (
              <p className="mt-1 text-sm text-red-600">{errors.pagu_indikatif.message}</p>
            )}
          </div>

          {isEditMode && isSubKegiatan && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dasar Perubahan
              </label>
              <textarea
                {...register('dasar_perubahan')}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Alasan perubahan pagu/target (opsional)"
              />
            </div>
          )}
        </>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition-colors"
      >
        {isLoading ? 'Menyimpan...' : isEditMode ? 'Update Kerangka' : 'Buat Kerangka'}
      </button>
    </form>
  );
};
