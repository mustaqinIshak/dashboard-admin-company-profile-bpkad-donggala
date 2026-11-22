import { useState, useRef, useEffect } from 'react';
import { Check, X, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';

interface SelectSearchOption {
  id: string | number;
  label: string;
}

interface SelectSearchComponentProps {
  options: SelectSearchOption[];
  value?: string | number;
  onChange?: (value: string | number) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  error?: string;
  label?: string;
  isLoading?: boolean;
  isClearable?: boolean;
  className?: string;
}

export const SelectSearchComponent = ({
  options,
  value,
  onChange,
  placeholder = 'Pilih...',
  searchPlaceholder = 'Cari...',
  disabled = false,
  error,
  label,
  isLoading = false,
  isClearable = true,
  className,
}: SelectSearchComponentProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedOption = options.find((opt) => opt.id === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const handleSelect = (optionId: string | number) => {
    onChange?.(optionId);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(undefined as any);
    setSearchTerm('');
  };

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative" ref={containerRef}>
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={clsx(
            'w-full px-3 py-2 text-left rounded-lg border transition-all',
            'flex items-center justify-between gap-2',
            disabled
              ? 'bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-white border-gray-300 hover:border-gray-400 cursor-pointer',
            error && 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500'
          )}
        >
          <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
            {isLoading ? 'Memuat...' : selectedOption?.label || placeholder}
          </span>
          <div className="flex items-center gap-1">
            {isClearable && selectedOption && !disabled && (
              <X
                size={16}
                className="text-gray-400 hover:text-gray-600 flex-shrink-0"
                onClick={handleClear}
              />
            )}
            <ChevronDown
              size={16}
              className={clsx(
                'text-gray-400 flex-shrink-0 transition-transform',
                isOpen && 'rotate-180'
              )}
            />
          </div>
        </button>

        {isOpen && !disabled && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
            <div className="p-2 border-b border-gray-200">
              <input
                ref={searchInputRef}
                type="text"
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <ul className="max-h-64 overflow-y-auto">
              {filteredOptions.length === 0 ? (
                <li className="px-3 py-2 text-sm text-gray-500 text-center">
                  Tidak ada hasil
                </li>
              ) : (
                filteredOptions.map((option) => (
                  <li key={option.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(option.id)}
                      className={clsx(
                        'w-full px-3 py-2 text-left text-sm transition-colors',
                        'flex items-center justify-between gap-2',
                        value === option.id
                          ? 'bg-blue-50 text-blue-900 hover:bg-blue-100'
                          : 'text-gray-900 hover:bg-gray-100'
                      )}
                    >
                      <span>{option.label}</span>
                      {value === option.id && (
                        <Check size={16} className="text-blue-600 flex-shrink-0" />
                      )}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </div>

      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
};
