import type { RefObject } from 'react';
import { Badge, Card, Input, Tag, Typography, theme, type InputRef } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { EmptyState } from '@/components';
import { formatMoney } from '@/lib/format';
import type { PosProduct } from './cart';
import type { MockCategory } from './mock';
import { UNIT_SHORT, formatQty } from './posFormat';

interface ProductPanelProps {
  products: PosProduct[];
  categories: MockCategory[];
  search: string;
  onSearchChange: (value: string) => void;
  /** Qidiruvda Enter bosilganda: birinchi topilgan tovarni tanlash. */
  onSearchEnter: () => void;
  categoryId: number | null;
  onCategoryChange: (id: number | null) => void;
  onPick: (product: PosProduct) => void;
  searchRef: RefObject<InputRef | null>;
  /** Savatchadagi tovarlar (kartochkada sonini ko'rsatish uchun). */
  qtyInCart: (productId: number) => number;
}

/**
 * Kassa chap paneli (T-21): qidiruv, toifalar, tovarlar kartochkalari.
 * Qidiruv maydoni F2 bilan fokusga tushadi; kassir yozib Enter bosishi mumkin.
 */
export default function ProductPanel({
  products,
  categories,
  search,
  onSearchChange,
  onSearchEnter,
  categoryId,
  onCategoryChange,
  onPick,
  searchRef,
  qtyInCart,
}: ProductPanelProps) {
  const { token } = theme.useToken();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minWidth: 0,
        padding: 16,
        gap: 12,
      }}
    >
      <Input
        ref={searchRef}
        allowClear
        size="large"
        prefix={<SearchOutlined />}
        placeholder="Tovar nomi yoki shtrix-kod (F2)"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        onPressEnter={onSearchEnter}
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Tag.CheckableTag checked={categoryId === null} onChange={() => onCategoryChange(null)}>
          Hammasi
        </Tag.CheckableTag>
        {categories.map((c) => (
          <Tag.CheckableTag
            key={c.id}
            checked={categoryId === c.id}
            onChange={() => onCategoryChange(categoryId === c.id ? null : c.id)}
          >
            {c.name}
          </Tag.CheckableTag>
        ))}
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))',
          gap: 10,
          alignContent: 'start',
        }}
      >
        {products.length === 0 && (
          <div style={{ gridColumn: '1 / -1' }}>
            <EmptyState
              title="Tovar topilmadi"
              description={search ? `"${search}" bo'yicha hech narsa yo'q` : "Bu toifada tovar yo'q"}
            />
          </div>
        )}

        {products.map((p) => {
          const out = p.available <= 0;
          const inCart = qtyInCart(p.id);
          return (
            <Card
              key={p.id}
              hoverable={!out}
              size="small"
              onClick={() => !out && onPick(p)}
              styles={{
                body: { padding: 10, display: 'flex', flexDirection: 'column', gap: 6, height: '100%' },
              }}
              style={{
                cursor: out ? 'not-allowed' : 'pointer',
                opacity: out ? 0.5 : 1,
                borderColor: inCart > 0 ? token.colorPrimary : undefined,
                userSelect: 'none',
              }}
            >
              <Typography.Text strong ellipsis={{ tooltip: p.name }} style={{ minHeight: 22 }}>
                {p.name}
              </Typography.Text>
              <Typography.Text strong style={{ fontSize: 15 }}>
                {formatMoney(p.salePrice)}
              </Typography.Text>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 4,
                }}
              >
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {out
                    ? 'Qoldiq yo\u2018q'
                    : `${formatQty(p.available, p.unit)} ${UNIT_SHORT[p.unit]}`}
                </Typography.Text>
                {inCart > 0 && (
                  <Badge count={formatQty(inCart, p.unit)} color={token.colorPrimary} overflowCount={999} />
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
