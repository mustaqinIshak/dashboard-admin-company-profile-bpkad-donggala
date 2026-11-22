import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Program, Bidang } from '../../../types';
import { Check } from 'lucide-react';

const programFormSchema = z.object({
  kode: z.string().min(1, 'Kode harus diisi').max(20, 'Maksimal 20 karakter'),
  nama: z.string().min(1, 'Nama program harus diisi').min(3, 'Minimal 3 karakter'),
  bidang_ids: z.array(z.number()).min(1, 'Minimal 1 bidang harus dipilih'),
});

type ProgramFormData = z.infer<typeof programFormSchema>;

interface ProgramFormM2MProps {
  onSubmit: (data: ProgramFormData) => Promise<void>;
  initialData?: Program;
  isLoading?: boolean;
  bidangs: Bidang[];
  isBidangsLoading?: boolean;
}

export const ProgramFormM2M = ({
  onSubmit,
  initialData,
  isLoading = false,
  bidangs,
  isBidangsLoading = false,
}: ProgramFormM2MProps) => {
  const [selectedBidangIds, setSelectedBidangIds] = useState<number[]>(
    initialData?.bidangs?.map(b => b.id) || []
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ProgramFormData>({
    resolver: zodResolver(programFormSchema),
    defaultValues: {
      kode: initialData?.kode || '',
      nama: initialData?.nama || '',
      bidang_ids: initialData?.bidangs?.map(b => b.id) || [],
    },
  });

  useEffect(() => {
    // Update selectedBidangIds when initialData changes
    if (initialData?.bidangs) {
      setSelectedBidangIds(initialData.bidangs.map(b => b.id));
    } else {
      setSelectedBidangIds([]);
    }
    
    reset({
      kode: initialData?.kode || '',
      nama: initialData?.nama || '',
      bidang_ids: initialData?.bidangs?.map(b => b.id) || [],
    });
  }, [initialData, reset]);

  // Sync selectedBidangIds with form state
  useEffect(() => {
    setValue('bidang_ids', selectedBidangIds, { shouldValidate: true });
  }, [selectedBidangIds, setValue]);

  const handleBidangChange = (bidangId: number, checked: boolean) => {
    setSelectedBidangIds(prev => {
      if (checked) {
        return [...prev, bidangId];
      } else {
        return prev.filter(id => id !== bidangId);
      }
    });
  };

  const handleFormSubmit = async (data: ProgramFormData) => {
    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Kode Program */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Kode Program <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          {...register('kode')}
          placeholder="Contoh: PRG-001"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          disabled={isLoading}
        />
        {errors.kode && (
          <p className="mt-1 text-sm text-red-500">{errors.kode.message}</p>
        )}
      </div>

      {/* Nama Program */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Nama Program <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          {...register('nama')}
          placeholder="Contoh: Program Perencanaan Strategis"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          disabled={isLoading}
        />
        {errors.nama && (
          <p className="mt-1 text-sm text-red-500">{errors.nama.message}</p>
        )}
      </div>

      {/* Bidang Selection */}
      <fieldset className="space-y-3">
        <legend className="block text-sm font-medium text-gray-700">
          Pilih Bidang <span className="text-red-500">*</span>
        </legend>
        
        {isBidangsLoading ? (
          <div className="text-sm text-gray-500">Memuat bidang...</div>
        ) : bidangs.length === 0 ? (
          <div className="text-sm text-gray-500">Tidak ada bidang tersedia</div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto border border-gray-300 rounded-lg p-3 bg-gray-50">
            {bidangs.map(bidang => (
              <label key={bidang.id} className="flex items-center gap-3 p-2 hover:bg-white rounded cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={selectedBidangIds.includes(bidang.id)}
                  onChange={(e) => handleBidangChange(bidang.id, e.target.checked)}
                  disabled={isLoading}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
                />
                <span className="flex-1 text-sm text-gray-700">{bidang.nama}</span>
                {selectedBidangIds.includes(bidang.id) && (
                  <Check className="w-4 h-4 text-blue-600" />
                )}
              </label>
            ))}
          </div>
        )}

        {errors.bidang_ids && (
          <p className="mt-1 text-sm text-red-500">{errors.bidang_ids.message}</p>
        )}

        {selectedBidangIds.length > 0 && (
          <div className="text-sm text-gray-600 mt-2">
            {selectedBidangIds.length} bidang dipilih
          </div>
        )}
      </fieldset>

      {/* Submit Button */}
      <div className="flex gap-3 justify-end">
        <button
          type="submit"
          disabled={isLoading || selectedBidangIds.length === 0}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {isLoading ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>
    </form>
  );
};
