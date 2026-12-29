import React from 'react';
import { InputNumber, Space } from 'antd';
import type { InputNumberProps } from 'antd';
import { UNIT_SHORT, type Unit } from '../lib/format';
import { parseQuantityInput } from './utils';

export interface QuantityInputProps
  extends Omit<InputNumberProps<number>, 'precision' | 'parser' | 'decimalSeparator'> {
  unit?: Unit;
  value?: number;
  onChange?: (value: number | null) => void;
  showUnit?: boolean;
}

/** Birlikka qarab miqdor kiritish komponenti (T-22). */
export const QuantityInput: React.FC<QuantityInputProps> = ({
  unit = 'PIECE',
  value,
  onChange,
  disabled,
  status,
  min = 0,
  step,
  placeholder,
  showUnit = true,
  style,
  className,
  ...rest
}) => {
  const isPiece = unit === 'PIECE';
  const input = (
    <InputNumber<number>
      value={value}
      onChange={(next) => {
        if (!onChange) return;
        if (next === null || next === undefined) {
          onChange(null);
          return;
        }
        onChange(parseQuantityInput(String(next), unit));
      }}
      disabled={disabled}
      status={status}
      min={min}
      step={step ?? (isPiece ? 1 : 0.5)}
      precision={isPiece ? 0 : 3}
      parser={(display) => parseQuantityInput(display, unit)}
      placeholder={placeholder ?? (isPiece ? '1' : '1,250')}
      style={showUnit ? { width: '100%' } : { width: '100%', ...style }}
      className={showUnit ? undefined : className}
      {...rest}
    />
  );

  if (!showUnit) return input;

  return (
    <Space.Compact style={{ width: '100%', ...style }} className={className}>
      {input}
      <Space.Addon disabled={disabled} status={status}>
        {UNIT_SHORT[unit]}
      </Space.Addon>
    </Space.Compact>
  );
};
