import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Satuan } from '../../../types';

const satuanFormSchema = z.object({
  nama: z.string().min(1, 'Nama satuan harus diisi').min(2, 'Minimal 2 karakter'),
});

type SatuanFormData = z.infer<typeof satuanFormSchema>;

interface SatuanFormProps {
  onSubmit: (data: SatuanFormData) => Promise<void>;
  initialData?: Satuan;
  isLoading?: boolean;
}

export const SatuanForm = ({
  onSubmit,
  initialData,
  isLoading = false,
}: SatuanFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SatuanFormData>({
    resolver: zodResolver(satuanFormSchema),
    defaultValues: {
      nama: initialData?.nama || '',
    },
  });

  useEffect(() => {
    reset({
      nama: initialData?.nama || '',
    });
  }, [initialData, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Nama Satuan <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          {...register('nama')}
          placeholder="Contoh: Orang, Dokumen, Persen, dll"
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
