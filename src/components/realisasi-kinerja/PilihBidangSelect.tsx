import { SelectSearchComponent } from '../ui/SelectSearchComponent';
import type { Bidang } from '../../types';

interface PilihBidangSelectProps {
  bidangList: Bidang[];
  value?: number;
  onChange: (bidangId?: number) => void;
  isLoading?: boolean;
  label?: string;
  placeholder?: string;
  className?: string;
}

/**
 * Komponen pemilih bidang khusus role super_admin.
 * Digunakan untuk memfilter data realisasi kinerja berdasarkan bidang yang dipilih.
 */
export const PilihBidangSelect = ({
  bidangList = [],
  value,
  onChange,
  isLoading = false,
  label = 'Pilih Bidang',
  placeholder = 'Semua Bidang',
  className,
}: PilihBidangSelectProps) => {
  const options = bidangList.map((bidang) => ({
    id: bidang.id,
    label: bidang.nama,
  }));

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <SelectSearchComponent
        options={options}
        value={value}
        onChange={(selected) =>
          onChange(
            selected === undefined || selected === '' ? undefined : Number(selected)
          )
        }
        placeholder={placeholder}
        searchPlaceholder="Cari bidang..."
        isLoading={isLoading}
        isClearable
      />
      <p className="text-xs text-gray-500 mt-1">
        Menampilkan data realisasi kinerja sesuai bidang yang dipilih.
      </p>
    </div>
  );
};

export default PilihBidangSelect;
