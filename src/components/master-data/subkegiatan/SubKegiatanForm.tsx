import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { SubKegiatan, Kegiatan } from '../../../types';
import { SelectSearchComponent } from '../../ui/SelectSearchComponent';

const subKegiatanFormSchema = z.object({
  kegiatan_id: z.number().min(1, 'Kegiatan harus dipilih'),
  kode: z.string().min(1, 'Kode harus diisi').max(20, 'Maksimal 20 karakter'),
  nama: z.string().min(1, 'Nama sub kegiatan harus diisi').min(3, 'Minimal 3 karakter'),
});

type SubKegiatanFormData = z.infer<typeof subKegiatanFormSchema>;

interface SubKegiatanFormProps {
  onSubmit: (data: SubKegiatanFormData) => Promise<void>;
  initialData?: SubKegiatan;
  isLoading?: boolean;
  kegiatans: Kegiatan[];
  isKegiatansLoading?: boolean;
}

export const SubKegiatanForm = ({
  onSubmit,
  initialData,
  isLoading = false,
  kegiatans,
  isKegiatansLoading = false,
}: SubKegiatanFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<SubKegiatanFormData>({
    resolver: zodResolver(subKegiatanFormSchema),
    defaultValues: {
      kegiatan_id: initialData?.kegiatan_id,
      kode: initialData?.kode || '',
      nama: initialData?.nama || '',
    },
  });

  const kegiatanId = watch('kegiatan_id');

  useEffect(() => {
    reset({
      kegiatan_id: initialData?.kegiatan_id,
      kode: initialData?.kode || '',
      nama: initialData?.nama || '',
    });
  }, [initialData, reset]);

  const kegiatanOptions = kegiatans.map((k) => ({
    id: k.id,
    label: `${k.kode} - ${k.nama}`,
  }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <SelectSearchComponent
        label="Kegiatan"
        options={kegiatanOptions}
        value={kegiatanId}
        onChange={(value) => setValue('kegiatan_id', value as number)}
        placeholder="Pilih Kegiatan"
        searchPlaceholder="Cari kegiatan..."
        isLoading={isKegiatansLoading}
        error={errors.kegiatan_id?.message}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Kode Sub Kegiatan <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          {...register('kode')}
          placeholder="Contoh: SKT-001"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          disabled={isLoading}
        />
        {errors.kode && (
          <p className="mt-1 text-sm text-red-500">{errors.kode.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Nama Sub Kegiatan <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          {...register('nama')}
          placeholder="Contoh: Sub Kegiatan Analisis Situasi"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          disabled={isLoading}
        />
        {errors.nama && (
          <p className="mt-1 text-sm text-red-500">{errors.nama.message}</p>
        )}
      </div>

      <div className="flex gap-3 justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {isLoading ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>
    </form>
  );
};
