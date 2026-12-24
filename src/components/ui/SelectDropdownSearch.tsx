import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { clsx } from 'clsx';

export interface SelectDropdownSearchOption {
  id: string | number;
  label: string;
  searchKeyword?: string;
  meta?: unknown;
}

export interface SelectDropdownSearchProps {
  options: SelectDropdownSearchOption[];
  value?: string | number;
  onChange?: (
    value: string | number | undefined,
    option?: SelectDropdownSearchOption
  ) => void;
  onSearchChange?: (search: string) => void;
  debounceMs?: number;
  placeholder?: string;
  searchPlaceholder?: string;
  displayValue?: string;
  emptyMessage?: string;
  label?: string;
  disabled?: boolean;
  error?: string;
  isLoading?: boolean;
  isClearable?: boolean;
  className?: string;
}

export const SelectDropdownSearch = ({
  options,
  value,
  onChange,
  onSearchChange,
  debounceMs = 400,
  placeholder = 'Pilih...',
  searchPlaceholder = 'Cari...',
  displayValue,
  emptyMessage = 'Tidak ada hasil',
  label,
  disabled = false,
  error,
  isLoading = false,
  isClearable = true,
  className,
}: SelectDropdownSearchProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOptionCache, setSelectedOptionCache] = useState<
    SelectDropdownSearchOption | undefined
  >(undefined);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSearchRef = useRef<string | null>(null);
  const onSearchChangeRef = useRef(onSearchChange);

  onSearchChangeRef.current = onSearchChange;

  const optionFromList = options.find((opt) => opt.id === value);
  const selectedOption =
    optionFromList ??
    (selectedOptionCache && selectedOptionCache.id === value
      ? selectedOptionCache
      : undefined);

  useEffect(() => {
    if (value === undefined || value === null || value === '') return;
    const found = options.find((opt) => opt.id === value);
    if (found) {
      setSelectedOptionCache((prev) =>
        prev && prev.id === found.id ? prev : found
      );
    }
  }, [value, options]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, []);

  const filteredOptions = onSearchChange
    ? options
    : options.filter((option) =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
      );

  const handleSearchInputChange = (nextSearch: string) => {
    setSearchTerm(nextSearch);

    if (!onSearchChange) return;

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmedSearch = nextSearch.trim();
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      if (trimmedSearch === lastSearchRef.current) return;
      lastSearchRef.current = trimmedSearch;
      onSearchChangeRef.current?.(trimmedSearch);
    }, debounceMs);
  };

  const handleSelect = (option: SelectDropdownSearchOption) => {
    setSelectedOptionCache(option);
    onChange?.(option.id, option);
    setIsOpen(false);
    setSearchTerm('');
    lastSearchRef.current = null;
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  const handleClear = (event: React.MouseEvent) => {
    event.stopPropagation();
    setSelectedOptionCache(undefined);
    onChange?.(undefined, undefined);
    setSearchTerm('');
    lastSearchRef.current = null;
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  const hasClearableValue =
    (value !== undefined && value !== null && value !== '') ||
    Boolean(displayValue);
  const hasDisplayValue = Boolean(displayValue && displayValue.trim() !== '');
  const triggerText = hasDisplayValue
    ? displayValue
    : selectedOption?.label || placeholder;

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
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          disabled={disabled}
          className={clsx(
            'w-full px-3 py-2 text-left rounded-lg border transition-all',
            'flex items-center justify-between gap-2',
            disabled
              ? 'bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-white border-gray-300 hover:border-gray-400 cursor-pointer',
            error &&
              'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500'
          )}
        >
          <span className={selectedOption || hasDisplayValue ? 'text-gray-900' : 'text-gray-500'}>
            {triggerText}
          </span>
          <div className="flex items-center gap-1">
            {isClearable && hasClearableValue && !disabled && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    event.stopPropagation();
                    setSelectedOptionCache(undefined);
                    onChange?.(undefined, undefined);
                    setSearchTerm('');
                    lastSearchRef.current = null;
                    if (debounceTimerRef.current) {
                      clearTimeout(debounceTimerRef.current);
                      debounceTimerRef.current = null;
                    }
                  }
                }}
                className="text-gray-400 hover:text-gray-600 flex-shrink-0"
              >
                <X size={16} />
              </span>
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
                onChange={(e) => handleSearchInputChange(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {isLoading ? (
              <div className="px-3 py-2 text-sm text-gray-500 text-center">
                Memuat...
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500 text-center">
                {emptyMessage}
              </div>
            ) : (
              <ul className="max-h-64 overflow-y-auto">
                {filteredOptions.map((option) => (
                  <li key={option.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(option)}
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
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default SelectDropdownSearch;
