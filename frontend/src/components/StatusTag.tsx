import type { CSSProperties } from 'react';
import { Tag } from 'antd';
import { ROLE_MAP, type StatusMeta } from '@/lib/labels';
import { useTone } from '@/lib/useTone';

/** Yangi holat turi qo'shilsa: labels.ts ga map, bu yerga `MAPS` ga bitta qator. */
const MAPS = {
  role: ROLE_MAP,
} satisfies Record<string, Record<string, StatusMeta>>;

export type StatusType = keyof typeof MAPS;

export interface StatusTagProps {
  type: StatusType;
  value: string;
  className?: string;
  style?: CSSProperties;
}

const UNKNOWN = { textColor: '#4B5563', bgColor: '#F3F4F6', borderColor: '#D1D5DB' };

/** Holat yoki rolni bir xil ko'rinishda ko'rsatadi; qorong'i rejimda ranglar avtomatik moslanadi. */
export function StatusTag({ type, value, className, style }: StatusTagProps) {
  const tone = useTone();
  const meta = (MAPS[type] as Record<string, StatusMeta>)[value];
  const colors = tone.status(meta ?? UNKNOWN);

  return (
    <Tag
      className={className}
      style={{
        borderRadius: 4,
        color: colors.color,
        backgroundColor: colors.background,
        borderColor: colors.borderColor,
        fontWeight: 500,
        ...style,
      }}
    >
      {meta?.label ?? value}
    </Tag>
  );
}
