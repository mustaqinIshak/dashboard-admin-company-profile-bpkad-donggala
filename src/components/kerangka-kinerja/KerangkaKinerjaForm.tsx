import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState } from 'react';
import IntegerInput from '../ui/IntegerInput';
import CurrencyInput from '../ui/CurrencyInput';
import { SelectSearchComponent } from '../ui/SelectSearchComponent';
import type {
  KerangkaKinerja,
  Bidang,
  Program,
  Kegiatan,
  SubKegiatan,
  Indikator,
  UpdateKerangkaKinerjaPayload,
} from '../../types';

const toNullableId = (val: unknown): number | null => {
  if (val === '' || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isNaN(num) || num <= 0 ? null : num;
};

const nullableIdSchema = z.preprocess(toNullableId, z.number().int().positive().nullable().optional());

const kerangkaKinerjaSchema = z
  .object({
    tahun_anggaran: z.coerce.number().int().min(2000, 'Tahun anggaran minimal 2000').max(2100, 'Tahun anggaran maksimal 2100'),
    bidang_id: z.coerce.number().int().min(1, 'Bidang wajib dipilih'),
    program_id: z.coerce.number().int().min(1, 'Program wajib dipilih'),
    kegiatan_id: nullableIdSchema,
    sub_kegiatan_id: nullableIdSchema,
    jenis_level: z.enum(['program', 'kegiatan', 'sub_kegiatan']),
    indikator_id: nullableIdSchema,
    sifat_indikator: z.enum(['kumulatif', 'non_kumulatif']),
    target_capaian: z.coerce.number().min(0, 'Target capaian harus >= 0'),
    satuan: z.string().max(50, 'Satuan maksimal 50 karakter').nullable().optional(),
    pagu_indikatif: z.coerce.number().min(0, 'Pagu indikatif harus >= 0'),
    dasar_perubahan: z.string().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if ((data.jenis_level === 'kegiatan' || data.jenis_level === 'sub_kegiatan') && !data.kegiatan_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['kegiatan_id'],
        message: 'Kegiatan wajib dipilih',
      });
    }
    if (data.jenis_level === 'sub_kegiatan' && !data.sub_kegiatan_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sub_kegiatan_id'],
        message: 'Sub Kegiatan wajib dipilih',
      });
    }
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
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm<KerangkaKinerjaFormData>({
    resolver: zodResolver(kerangkaKinerjaSchema) as any,
    defaultValues: {
      tahun_anggaran: initialData?.tahun_anggaran || new Date().getFullYear(),
      bidang_id: initialData?.bidang_id ?? 0,
      program_id: initialData?.program_id ?? 0,
      kegiatan_id: initialData?.kegiatan_id ?? null,
      sub_kegiatan_id: initialData?.sub_kegiatan_id ?? null,
      jenis_level: initialData?.jenis_level || 'program',
      indikator_id: initialData?.indikator_id ?? null,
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
        kegiatan_id: initialData.kegiatan_id ?? null,
        sub_kegiatan_id: initialData.sub_kegiatan_id ?? null,
        jenis_level: initialData.jenis_level,
        indikator_id: initialData.indikator_id ?? null,
        sifat_indikator: initialData.sifat_indikator || 'kumulatif',
        target_capaian: getInitialTarget(initialData),
        satuan: initialData.satuan || '',
        pagu_indikatif: getInitialPagu(initialData),
        dasar_perubahan: '',
      });
      setSubmitError(null);
      if (initialData.bidang_id && onBidangChange) onBidangChange(initialData.bidang_id);
      if (initialData.program_id && onProgramChange) onProgramChange(initialData.program_id);
      if (initialData.kegiatan_id && onKegiatanChange) onKegiatanChange(initialData.kegiatan_id);
    }
  }, [initialData, reset]);

  const jenis_level = watch('jenis_level');
  const bidang_id = watch('bidang_id');
  const program_id = watch('program_id');
  const kegiatan_id = watch('kegiatan_id');
  const sub_kegiatan_id = watch('sub_kegiatan_id');

  const bidangRegister = register('bidang_id');
  const programRegister = register('program_id');
  const kegiatanRegister = register('kegiatan_id');
  const jenisLevelRegister = register('jenis_level');

  const handleFormSubmit = async (data: KerangkaKinerjaFormData) => {
    setSubmitError(null);
    try {
      const parsedTarget = Number(data.target_capaian);
      const parsedPagu = Number(data.pagu_indikatif);
      const normalizedKegiatanId =
        data.jenis_level === 'program' ? null : toNullableId(data.kegiatan_id);
      const normalizedSubKegiatanId =
        data.jenis_level === 'sub_kegiatan' ? toNullableId(data.sub_kegiatan_id) : null;
      const normalizedIndikatorId = toNullableId(data.indikator_id);

      if (isEditMode) {
        const payload: UpdateKerangkaKinerjaPayload = {
          tahun_anggaran: Number(data.tahun_anggaran),
          bidang_id: Number(data.bidang_id),
          program_id: Number(data.program_id),
          kegiatan_id: normalizedKegiatanId,
          sub_kegiatan_id: normalizedSubKegiatanId,
          jenis_level: data.jenis_level,
          indikator_id: normalizedIndikatorId,
          sifat_indikator: data.sifat_indikator,
          target_capaian: Number.isNaN(parsedTarget) ? 0 : parsedTarget,
          satuan: data.satuan && data.satuan.trim() !== '' ? data.satuan.trim() : null,
          pagu_indikatif: Number.isNaN(parsedPagu) ? 0 : parsedPagu,
          dasar_perubahan:
            data.dasar_perubahan && data.dasar_perubahan.trim() !== ''
              ? data.dasar_perubahan.trim()
              : null,
        };
        await onSubmit(payload);
        return;
      }

      // Create mode: clean up fields not relevant to the selected level
      const cleanedData = {
        ...data,
        tahun_anggaran: Number(data.tahun_anggaran),
        bidang_id: Number(data.bidang_id),
        program_id: Number(data.program_id),
        kegiatan_id: normalizedKegiatanId ?? undefined,
        sub_kegiatan_id: normalizedSubKegiatanId ?? undefined,
        indikator_id: normalizedIndikatorId ?? undefined,
        target_capaian: Number.isNaN(parsedTarget) ? 0 : parsedTarget,
        pagu_indikatif: Number.isNaN(parsedPagu) ? 0 : parsedPagu,
      };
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

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tahun Anggaran <span className="text-red-500">*</span>
          </label>
          <input
            {...register('tahun_anggaran')}
            type="number"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
          {errors.tahun_anggaran && (
            <p className="mt-1 text-sm text-red-600">{errors.tahun_anggaran.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Jenis Level <span className="text-red-500">*</span>
          </label>
          <select
            {...jenisLevelRegister}
            value={jenis_level}
            onChange={(e) => {
              jenisLevelRegister.onChange(e);
              const nextLevel = e.target.value as KerangkaKinerjaFormData['jenis_level'];
              if (nextLevel === 'program') {
                setValue('kegiatan_id', null);
                setValue('sub_kegiatan_id', null);
              } else if (nextLevel === 'kegiatan') {
                setValue('sub_kegiatan_id', null);
              }
            }}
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
          {...bidangRegister}
          value={bidang_id ? String(bidang_id) : ''}
          onChange={(e) => {
            bidangRegister.onChange(e);
            const nextBidangId = Number(e.target.value);
            onBidangChange?.(Number.isNaN(nextBidangId) ? 0 : nextBidangId);
            setValue('program_id', 0);
            setValue('kegiatan_id', null);
            setValue('sub_kegiatan_id', null);
          }}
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
          {...programRegister}
          value={program_id ? String(program_id) : ''}
          onChange={(e) => {
            programRegister.onChange(e);
            const nextProgramId = Number(e.target.value);
            onProgramChange?.(Number.isNaN(nextProgramId) ? 0 : nextProgramId);
            setValue('kegiatan_id', null);
            setValue('sub_kegiatan_id', null);
          }}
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
            {...kegiatanRegister}
            value={kegiatan_id ? String(kegiatan_id) : ''}
            onChange={(e) => {
              kegiatanRegister.onChange(e);
              const nextKegiatanId = Number(e.target.value);
              onKegiatanChange?.(Number.isNaN(nextKegiatanId) ? 0 : nextKegiatanId);
              setValue('sub_kegiatan_id', null);
            }}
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
            value={sub_kegiatan_id ? String(sub_kegiatan_id) : ''}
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
          <Controller
            name="indikator_id"
            control={control}
            render={({ field }) => (
              <SelectSearchComponent
                options={indikators.map((i) => ({ id: i.id, label: i.nama }))}
                value={field.value ?? undefined}
                onChange={(value) => field.onChange(value ?? null)}
                placeholder="Pilih Indikator"
                searchPlaceholder="Cari indikator..."
                error={errors.indikator_id?.message}
              />
            )}
          />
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
          {errors.sifat_indikator && (
            <p className="mt-1 text-sm text-red-600">{errors.sifat_indikator.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Target Capaian <span className="text-red-500">*</span>
          </label>
          <Controller
            name="target_capaian"
            control={control}
            render={({ field }) => (
              <IntegerInput
                name={field.name}
                ref={field.ref}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="0"
              />
            )}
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

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Pagu Indikatif <span className="text-red-500">*</span>
        </label>
        <Controller
          name="pagu_indikatif"
          control={control}
          render={({ field }) => (
            <CurrencyInput
              name={field.name}
              ref={field.ref}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              leftIcon={<span className="text-gray-500 text-sm">Rp</span>}
              placeholder="0"
            />
          )}
        />
        {errors.pagu_indikatif && (
          <p className="mt-1 text-sm text-red-600">{errors.pagu_indikatif.message}</p>
        )}
        {jenis_level !== 'sub_kegiatan' && (
          <p className="mt-1.5 text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded px-2.5 py-1.5">
            Catatan: Pagu indikatif pada level {jenis_level === 'program' ? 'Program' : 'Kegiatan'} dapat ter-overwrite otomatis apabila terdapat perubahan pada Sub Kegiatan di bawahnya.
          </p>
        )}
      </div>

      {isEditMode && (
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
