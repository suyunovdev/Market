import React, { useState } from 'react';
import { DatePicker, Segmented, Space } from 'antd';
import dayjs from '../lib/dayjs';
import { getDateRangePreset, type DateRangePreset, type DateRangeValue } from './utils';

export interface DateRangeFilterProps {
  value?: DateRangeValue;
  onChange?: (range: DateRangeValue, preset: DateRangePreset) => void;
  defaultPreset?: DateRangePreset;
  disabled?: boolean;
  style?: React.CSSProperties;
}

const PRESET_OPTIONS: { label: string; value: DateRangePreset }[] = [
  { label: 'Bugun', value: 'today' },
  { label: 'Kecha', value: 'yesterday' },
  { label: '7 kun', value: 'last7' },
  { label: 'Shu oy', value: 'thisMonth' },
  { label: "O'tgan oy", value: 'lastMonth' },
  { label: 'Boshqa', value: 'custom' },
];

/** Davr filtri: Bugun, Kecha, 7 kun, Shu oy, O'tgan oy, Boshqa (T-22). */
export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  value,
  onChange,
  defaultPreset = 'today',
  disabled = false,
  style,
}) => {
  const [preset, setPreset] = useState<DateRangePreset>(defaultPreset);
  const currentRange = value ?? getDateRangePreset(defaultPreset === 'custom' ? 'today' : defaultPreset);

  const handlePresetChange = (next: DateRangePreset) => {
    setPreset(next);
    if (next !== 'custom') {
      onChange?.(getDateRangePreset(next), next);
    }
  };

  return (
    <Space wrap size={8} style={style}>
      <Segmented<DateRangePreset>
        options={PRESET_OPTIONS}
        value={preset}
        disabled={disabled}
        onChange={handlePresetChange}
      />
      {preset === 'custom' && (
        <DatePicker.RangePicker
          disabled={disabled}
          format="DD.MM.YYYY"
          value={[dayjs(currentRange.from), dayjs(currentRange.to)]}
          onChange={(dates) => {
            if (!dates?.[0] || !dates[1]) return;
            onChange?.(
              {
                from: dates[0].format('YYYY-MM-DD'),
                to: dates[1].format('YYYY-MM-DD'),
              },
              'custom',
            );
          }}
        />
      )}
    </Space>
  );
};
