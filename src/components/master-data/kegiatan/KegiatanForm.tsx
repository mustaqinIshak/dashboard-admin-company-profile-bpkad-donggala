import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Kegiatan, Program } from '../../../types';
import { SelectSearchComponent } from '../../ui/SelectSearchComponent';

const kegiatanFormSchema = z.object({
  program_id: z.number().min(1, 'Program harus dipilih'),
  kode: z.string().min(1, 'Kode harus diisi').max(20, 'Maksimal 20 karakter'),
  nama: z.string().min(1, 'Nama kegiatan harus diisi').min(3, 'Minimal 3 karakter'),
});

type KegiatanFormData = z.infer<typeof kegiatanFormSchema>;

interface KegiatanFormProps {
  onSubmit: (data: KegiatanFormData) => Promise<void>;
  initialData?: Kegiatan;
  isLoading?: boolean;
  programs: Program[];
  isProgramsLoading?: boolean;
}

export const KegiatanForm = ({
  onSubmit,
  initialData,
  isLoading = false,
  programs,
  isProgramsLoading = false,
}: KegiatanFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<KegiatanFormData>({
    resolver: zodResolver(kegiatanFormSchema),
    defaultValues: {
      program_id: initialData?.program_id,
      kode: initialData?.kode || '',
      nama: initialData?.nama || '',
    },
  });

  const programId = watch('program_id');

  useEffect(() => {
    reset({
      program_id: initialData?.program_id,
      kode: initialData?.kode || '',
      nama: initialData?.nama || '',
    });
  }, [initialData, reset]);

  const programOptions = programs.map((p) => ({
    id: p.id,
    label: `${p.kode} - ${p.nama}`,
  }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <SelectSearchComponent
        label="Program"
        options={programOptions}
        value={programId}
        onChange={(value) => setValue('program_id', value as number)}
        placeholder="Pilih Program"
        searchPlaceholder="Cari program..."
        isLoading={isProgramsLoading}
        error={errors.program_id?.message}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Kode Kegiatan <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          {...register('kode')}
          placeholder="Contoh: KGT-001"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          disabled={isLoading}
        />
        {errors.kode && (
          <p className="mt-1 text-sm text-red-500">{errors.kode.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Nama Kegiatan <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          {...register('nama')}
          placeholder="Contoh: Kegiatan Penyusunan Strategi"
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
