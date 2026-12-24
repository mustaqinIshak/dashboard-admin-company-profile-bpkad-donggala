import { forwardRef } from 'react';
import Input from './Input';

type BaseInputProps = React.ComponentProps<typeof Input>;

interface IntegerInputProps
  extends Omit<BaseInputProps, 'value' | 'onChange' | 'type'> {
  /** Raw integer string/number, contoh: "100" atau 100 */
  value?: string | number | null;
  /** Mengembalikan string berisi digit saja, contoh: "100" */
  onChange?: (value: string) => void;
}

const toDigitString = (value?: string | number | null): string => {
  if (value === undefined || value === null) return '';
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(Math.max(0, Math.trunc(value))) : '';
  }
  const digits = value.replace(/\D/g, '');
  // Hilangkan nol di depan, tapi pertahankan "0" jika memang hanya nol
  return digits.replace(/^0+(?=\d)/, '');
};

export const IntegerInput = forwardRef<HTMLInputElement, IntegerInputProps>(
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
        value={rawValue}
        onChange={(e) => onChange?.(toDigitString(e.target.value))}
      />
    );
  }
);

IntegerInput.displayName = 'IntegerInput';

export default IntegerInput;
