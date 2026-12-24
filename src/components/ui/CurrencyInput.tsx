import { forwardRef } from 'react';
import Input from './Input';

type BaseInputProps = React.ComponentProps<typeof Input>;

interface CurrencyInputProps
  extends Omit<BaseInputProps, 'value' | 'onChange' | 'type'> {
  /** Nilai mentah berupa digit saja, contoh: "1000000" */
  value?: string | number | null;
  /** Mengembalikan nilai mentah berupa digit saja, contoh: "1000000" */
  onChange?: (value: string) => void;
}

const toDigitString = (value?: string | number | null): string => {
  if (value === undefined || value === null) return '';
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(Math.max(0, Math.trunc(value))) : '';
  }
  const digits = value.replace(/\D/g, '');
  return digits.replace(/^0+(?=\d)/, '');
};

const formatRupiah = (digits: string): string => {
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ value, onChange, ...props }, ref) => {
    const rawValue = toDigitString(value);

    return (
      <Input
        ref={ref}
        {...props}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        value={formatRupiah(rawValue)}
        onChange={(e) => onChange?.(toDigitString(e.target.value))}
      />
    );
  }
);

CurrencyInput.displayName = 'CurrencyInput';

export default CurrencyInput;
