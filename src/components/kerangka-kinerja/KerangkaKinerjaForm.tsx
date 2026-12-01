import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect } from 'react';
import type { KerangkaKinerja, Bidang, Program, Kegiatan, SubKegiatan, Indikator } from '../../types';

const kerangkaKinerjaSchema = z.object({
  tahun_anggaran: z.coerce.number().min(2000).max(2100),
  bidang_id: z.coerce.number().min(1),
  program_id: z.coerce.number().min(1),
  kegiatan_id: z.coerce.number().optional(),
  sub_kegiatan_id: z.coerce.number().optional(),
  jenis_level: z.enum(['program', 'kegiatan', 'sub_kegiatan']),
  indikator_id: z.coerce.number().optional(),
  sifat_indikator: z.enum(['kumulatif', 'non_kumulatif']),
  target_capaian: z.coerce.number().min(0),
  satuan: z.string().min(1, 'Satuan harus diisi').max(255),
  pagu_indikatif: z.coerce.number().min(0),
});

type KerangkaKinerjaFormData = z.infer<typeof kerangkaKinerjaSchema>;

interface KerangkaKinerjaFormProps {
  initialData?: KerangkaKinerja;
  bidangs: Bidang[];
  programs?: Program[];
  kegiatans?: Kegiatan[];
  subKegiatans?: SubKegiatan[];
  indikators?: Indikator[];
  onSubmit: (data: KerangkaKinerjaFormData) => Promise<void>;
  isLoading?: boolean;
  onBidangChange?: (bidangId: number) => void;
  onProgramChange?: (programId: number) => void;
  onKegiatanChange?: (kegiatanId: number) => void;
}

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
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<KerangkaKinerjaFormData>({
    resolver: zodResolver(kerangkaKinerjaSchema) as any,
    defaultValues: {
      tahun_anggaran: initialData?.tahun_anggaran || new Date().getFullYear(),
      bidang_id: initialData?.bidang_id,
      program_id: initialData?.program_id,
      kegiatan_id: initialData?.kegiatan_id,
      sub_kegiatan_id: initialData?.sub_kegiatan_id,
      jenis_level: initialData?.jenis_level || 'program',
      indikator_id: initialData?.indikator_id,
      sifat_indikator: initialData?.sifat_indikator || 'kumulatif',
      target_capaian: initialData?.target_capaian ? parseFloat(initialData.target_capaian) : 0,
      satuan: initialData?.satuan || '',
      pagu_indikatif: initialData?.pagu_indikatif ? parseFloat(initialData.pagu_indikatif) : 0,
    },
  });

  const jenis_level = watch('jenis_level');
  const bidang_id = watch('bidang_id');
  const program_id = watch('program_id');
  const kegiatan_id = watch('kegiatan_id');

  useEffect(() => {
    if (bidang_id && onBidangChange) {
      onBidangChange(bidang_id);
      setValue('program_id', 0);
      setValue('kegiatan_id', 0);
      setValue('sub_kegiatan_id', 0);
    }
  }, [bidang_id]);

  useEffect(() => {
    if (program_id && onProgramChange) {
      onProgramChange(program_id);
      setValue('kegiatan_id', 0);
      setValue('sub_kegiatan_id', 0);
    }
  }, [program_id]);

  useEffect(() => {
    if (kegiatan_id && onKegiatanChange) {
      onKegiatanChange(kegiatan_id);
      setValue('sub_kegiatan_id', 0);
    }
  }, [kegiatan_id]);

  return (
    <form onSubmit={handleSubmit((data) => {
      // Clean up fields not relevant to the selected level
      const cleanedData = { ...data };
      if (data.jenis_level === 'program') {
        cleanedData.kegiatan_id = undefined;
        cleanedData.sub_kegiatan_id = undefined;
      } else if (data.jenis_level === 'kegiatan') {
        cleanedData.sub_kegiatan_id = undefined;
      }
      return onSubmit(cleanedData as unknown as KerangkaKinerjaFormData);
    })} className="space-y-4">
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

      <div className="grid grid-cols-2 gap-4">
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
        </div>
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
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="0"
          />
          {errors.target_capaian && (
            <p className="mt-1 text-sm text-red-600">{errors.target_capaian.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Satuan <span className="text-red-500">*</span>
          </label>
          <input
            {...register('satuan')}
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., orang, dokumen, %"
          />
          {errors.satuan && (
            <p className="mt-1 text-sm text-red-600">{errors.satuan.message}</p>
          )}
        </div>
      </div>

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
            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="0"
          />
        </div>
        {errors.pagu_indikatif && (
          <p className="mt-1 text-sm text-red-600">{errors.pagu_indikatif.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition-colors"
      >
        {isLoading ? 'Menyimpan...' : initialData ? 'Update Kerangka' : 'Buat Kerangka'}
      </button>
    </form>
  );
};
