import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { TahapanAnggaran } from '../../types';

const tahapanAnggaranSchema = z.object({
  tahun_anggaran: z.coerce.number().min(2000).max(2100),
  nama_tahapan: z.string().min(1, 'Nama tahapan harus diisi').max(255),
  urutan: z.coerce.number().min(1).max(3),
  berlaku_mulai_triwulan: z.coerce.number().min(1).max(4),
  is_active: z.boolean().default(false).catch(false),
});

type TahapanAnggaranFormData = z.infer<typeof tahapanAnggaranSchema>;

interface TahapanAnggaranFormProps {
  initialData?: TahapanAnggaran;
  onSubmit: (data: TahapanAnggaranFormData) => Promise<void>;
  isLoading?: boolean;
}

export const TahapanAnggaranForm = ({
  initialData,
  onSubmit,
  isLoading = false,
}: TahapanAnggaranFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<TahapanAnggaranFormData>({
    resolver: zodResolver(tahapanAnggaranSchema) as any,
    shouldUnregister: false,
    defaultValues: {
      tahun_anggaran: initialData?.tahun_anggaran || new Date().getFullYear(),
      nama_tahapan: initialData?.nama_tahapan || '',
      urutan: initialData?.urutan || 1,
      berlaku_mulai_triwulan: initialData?.berlaku_mulai_triwulan || 1,
      is_active: initialData?.is_active || false,
    },
  });

  const isActiveValue = watch('is_active');

  return (
    <form onSubmit={handleSubmit((data) => {
      console.log('Form submitted with data:', data);
      console.log('is_active value at submit:', isActiveValue);
      return onSubmit(data as unknown as TahapanAnggaranFormData);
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
            placeholder="2026"
            min="2000"
            max="2100"
          />
          {errors.tahun_anggaran && (
            <p className="mt-1 text-sm text-red-600">{errors.tahun_anggaran.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Urutan Tahapan <span className="text-red-500">*</span>
          </label>
          <select
            {...register('urutan')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="1">1 - Murni</option>
            <option value="2">2 - Pergeseran</option>
            <option value="3">3 - Perubahan APBD</option>
          </select>
          {errors.urutan && (
            <p className="mt-1 text-sm text-red-600">{errors.urutan.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nama Tahapan <span className="text-red-500">*</span>
        </label>
        <input
          {...register('nama_tahapan')}
          type="text"
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="e.g., Rancangan Awal / Murni"
        />
        {errors.nama_tahapan && (
          <p className="mt-1 text-sm text-red-600">{errors.nama_tahapan.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Berlaku Mulai Triwulan <span className="text-red-500">*</span>
        </label>
        <select
          {...register('berlaku_mulai_triwulan')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="1">Triwulan 1 (Jan-Mar)</option>
          <option value="2">Triwulan 2 (Apr-Jun)</option>
          <option value="3">Triwulan 3 (Jul-Sep)</option>
          <option value="4">Triwulan 4 (Okt-Des)</option>
        </select>
        {errors.berlaku_mulai_triwulan && (
          <p className="mt-1 text-sm text-red-600">{errors.berlaku_mulai_triwulan.message}</p>
        )}
      </div>

      <div className="flex items-center">
        <input
          {...register('is_active')}
          type="checkbox"
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label className="ml-2 block text-sm text-gray-700">
          Aktifkan tahapan ini (akan menonaktifkan tahapan lain di tahun yang sama)
        </label>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition-colors"
      >
        {isLoading ? 'Menyimpan...' : initialData ? 'Update Tahapan' : 'Buat Tahapan'}
      </button>
    </form>
  );
};
