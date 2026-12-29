import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Select, Typography } from 'antd';
import { formatMoney, formatQty, type Unit } from '../lib/format';

export interface ProductOption {
  id: number;
  name: string;
  barcode: string | null;
  unit: Unit;
  salePrice: number;
  available?: number;
}

export interface ProductSelectProps {
  products: ProductOption[];
  value?: number;
  onChange?: (productId: number | undefined, product?: ProductOption) => void;
  /** Serverdan qidirish (300 ms debounce bilan chaqiriladi, masalan GET /products?search=). */
  onSearch?: (query: string) => void;
  loading?: boolean;
  disabled?: boolean;
  status?: 'error' | 'warning';
  placeholder?: string;
  allowClear?: boolean;
  style?: React.CSSProperties;
}

/**
 * Tovar tanlash Select (T-22): 300 ms debounce qidiruv,
 * variantda nom, shtrix-kod, narx va qoldiq; skaner kodi bilan Enter bosilganda tanlaydi.
 */
export const ProductSelect: React.FC<ProductSelectProps> = ({
  products,
  value,
  onChange,
  onSearch,
  loading = false,
  disabled = false,
  status,
  placeholder = 'Tovar nomi yoki shtrix-kod',
  allowClear = true,
  style,
}) => {
  const [query, setQuery] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSearch = (next: string) => {
    setQuery(next);
    if (!onSearch) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onSearch(next.trim());
    }, 300);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || onSearch) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || (p.barcode ?? '').includes(q),
    );
  }, [products, query, onSearch]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Enter') return;
    const code = query.trim();
    if (!code) return;
    const exact = products.find((p) => p.barcode === code);
    if (exact) {
      e.preventDefault();
      onChange?.(exact.id, exact);
      setQuery('');
    }
  };

  return (
    <Select<number>
      showSearch={{ filterOption: false, onSearch: handleSearch, searchValue: query }}
      value={value}
      loading={loading}
      disabled={disabled}
      status={status}
      allowClear={allowClear}
      placeholder={placeholder}
      notFoundContent="Tovar topilmadi"
      style={{ width: '100%', ...style }}
      onKeyDown={handleKeyDown}
      onChange={(nextId) => {
        const found = products.find((p) => p.id === nextId);
        onChange?.(nextId, found);
      }}
      options={filtered.map((p) => ({
        value: p.id,
        label: p.name,
        data: p,
      }))}
      optionRender={(option) => {
        const p = (option.data as { data: ProductOption }).data;
        return (
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ minWidth: 0 }}>
              <Typography.Text strong>{p.name}</Typography.Text>
              <div>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {p.barcode ?? 'Shtrix-kodsiz'}
                  {p.available !== undefined ? ` · qoldiq: ${formatQty(p.available, p.unit)}` : ''}
                </Typography.Text>
              </div>
            </div>
            <Typography.Text strong style={{ whiteSpace: 'nowrap' }}>
              {formatMoney(p.salePrice)}
            </Typography.Text>
          </div>
        );
      }}
    />
  );
};
