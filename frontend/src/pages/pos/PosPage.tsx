import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App, Badge, Button, Drawer, Grid, Modal, Radio, Typography, type InputRef } from 'antd';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { MoneyText } from '@/components';
import { isWeighable, type PosProduct } from './cart';
import CartPanel from './CartPanel';
import ProductPanel from './ProductPanel';
import QtyDialog from './QtyDialog';
import { MOCK_CATEGORIES, MOCK_PRODUCTS, searchProducts } from './mock';
import { qtyStep } from './posFormat';
import { usePosCart } from './usePosCart';

/** T-21: mijoz tanlash hozircha soxta ro'yxat (T-37 da API'dan keladi). */
const MOCK_CUSTOMERS = ['Oddiy mijoz', 'Aziz Karimov', 'Dilnoza Yusupova'];

/** Fokus matn maydonida bo'lsa, +, −, Delete kabi tugmalar matnga tegishli — ularni ushlamaymiz. */
function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * Kassa ekrani (T-21, soxta ma'lumot bilan).
 * Chapda tovarlar, o'ngda savatcha; klaviatura: F2, F4, F8, +, −, Delete, ↑, ↓, Esc.
 */
export default function PosPage() {
  const cart = usePosCart();
  const { message, modal } = App.useApp();
  const screens = Grid.useBreakpoint();
  const isWide = screens.lg !== false;
  const searchRef = useRef<InputRef>(null);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [qtyProduct, setQtyProduct] = useState<PosProduct | null>(null);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [customerDraft, setCustomerDraft] = useState(MOCK_CUSTOMERS[0]);
  const [customer, setCustomer] = useState(MOCK_CUSTOMERS[0]);
  const [payOpen, setPayOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const visible = useMemo(() => {
    const found = searchProducts(MOCK_PRODUCTS, search);
    return categoryId === null ? found : found.filter((p) => p.categoryId === categoryId);
  }, [search, categoryId]);

  const pick = useCallback(
    (product: PosProduct) => {
      if (product.available <= 0) return;
      if (isWeighable(product.unit)) {
        setQtyProduct(product); // kg/litr — avval miqdor oynasi
      } else {
        cart.add(product, 1); // dona — darhol +1
      }
      setSearch('');
      searchRef.current?.focus();
    },
    [cart],
  );

  const onSearchEnter = () => {
    const first = visible[0];
    if (first) pick(first);
    else message.warning(`Tovar topilmadi: ${search.trim() || '—'}`);
  };

  const askClear = useCallback(() => {
    modal.confirm({
      title: 'Savatchani tozalash?',
      content: "Savatchadagi hamma tovar o'chiriladi.",
      okText: 'Tozalash',
      okButtonProps: { danger: true },
      cancelText: 'Bekor qilish',
      onOk: () => cart.clear(),
    });
  }, [modal, cart]);

  // Klaviatura tugmalari (TZ T-21 jadvali). Oynalar ochiq bo'lsa — boshqa tugmalar ishlamaydi.
  useEffect(() => {
    const dialogOpen = qtyProduct !== null || customerOpen || payOpen;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        if (!dialogOpen) searchRef.current?.focus();
        return;
      }
      if (e.key === 'F4') {
        e.preventDefault();
        if (!dialogOpen) setCustomerOpen(true);
        return;
      }
      if (e.key === 'F8') {
        e.preventDefault();
        if (!dialogOpen && cart.lines.length > 0) setPayOpen(true);
        return;
      }
      if (dialogOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (cartDrawerOpen) {
          setCartDrawerOpen(false);
        } else if (cart.lines.length > 0) {
          askClear();
        }
        return;
      }
      if (isTypingTarget(e.target)) return;

      if (e.key === 'Delete') {
        e.preventDefault();
        if (cart.selectedId !== null) cart.remove(cart.selectedId);
        return;
      }

      if (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_') {
        e.preventDefault();
        const line = cart.selectedLine;
        if (!line) return;
        const step = qtyStep(line.unit) * (e.key === '+' || e.key === '=' ? 1 : -1);
        cart.stepQty(line.productId, step);
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (cart.lines.length === 0) return;
        const idx = cart.lines.findIndex((l) => l.productId === cart.selectedId);
        const next =
          e.key === 'ArrowDown'
            ? idx < 0
              ? 0
              : Math.min(idx + 1, cart.lines.length - 1)
            : idx <= 0
              ? 0
              : idx - 1;
        cart.setSelectedId(cart.lines[next].productId);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cart, qtyProduct, customerOpen, payOpen, cartDrawerOpen, askClear]);

  const qtyInCart = (productId: number) =>
    cart.lines.find((l) => l.productId === productId)?.quantity ?? 0;

  const confirmPay = () => {
    setPayOpen(false);
    setCartDrawerOpen(false);
    cart.clear();
    message.success("To'lov qabul qilindi (demo). T-37 da haqiqiy sotuv bo'ladi.");
  };

  const cartPanel = (
    <CartPanel
      lines={cart.lines}
      selectedId={cart.selectedId}
      onSelect={cart.setSelectedId}
      onStepQty={cart.stepQty}
      onSetQty={cart.setQty}
      onRemove={cart.remove}
      subtotal={cart.subtotal}
      discount={cart.discount}
      onDiscountChange={cart.setDiscount}
      total={cart.total}
      customerName={customer}
      onCustomerClick={() => {
        setCustomerDraft(customer);
        setCustomerOpen(true);
      }}
      onPay={() => setPayOpen(true)}
      fullWidth={!isWide}
    />
  );

  // Hozircha /pos MainLayout (menyu) ichida ochiladi; PosLayout —
  // router to'liq ekranga o'tgach (Dalerjon bilan kelishiladi) ishlatiladi.
  return (
    <>
      <div
        style={{
          display: 'flex',
          flexDirection: isWide ? 'row' : 'column',
          height: 'calc(100vh - 56px - 48px)',
          minHeight: 480,
          border: '1px solid var(--ant-color-border-secondary)',
          borderRadius: 8,
          overflow: 'hidden',
          background: 'var(--ant-color-bg-container)',
        }}
      >
        <div style={{ flex: 1, minWidth: 0, minHeight: 0 }}>
          <ProductPanel
            products={visible}
            categories={MOCK_CATEGORIES}
            search={search}
            onSearchChange={setSearch}
            onSearchEnter={onSearchEnter}
            categoryId={categoryId}
            onCategoryChange={setCategoryId}
            onPick={pick}
            searchRef={searchRef}
            qtyInCart={qtyInCart}
          />
        </div>
        {isWide ? (
          cartPanel
        ) : (
          <div
            style={{
              flex: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '10px 12px',
              borderTop: '1px solid var(--ant-color-border-secondary)',
              background: 'var(--ant-color-bg-container)',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                {cart.lines.length} xil tovar
              </Typography.Text>
              <MoneyText amount={cart.total} bold />
            </div>
            <Badge count={cart.lines.length} overflowCount={99}>
              <Button
                type="primary"
                icon={<ShoppingCartOutlined />}
                onClick={() => setCartDrawerOpen(true)}
              >
                Savatcha
              </Button>
            </Badge>
          </div>
        )}
      </div>

      {!isWide && (
        <Drawer
          open={cartDrawerOpen}
          title="Savatcha"
          placement="bottom"
          onClose={() => setCartDrawerOpen(false)}
          styles={{ body: { padding: 0, display: 'flex', flexDirection: 'column' } }}
          size="large"
        >
          {cartPanel}
        </Drawer>
      )}

      <QtyDialog
        key={qtyProduct?.id ?? 'none'}
        product={qtyProduct}
        onOk={(qty) => {
          if (qtyProduct) cart.add(qtyProduct, qty);
          setQtyProduct(null);
        }}
        onCancel={() => setQtyProduct(null)}
      />

      <Modal
        open={customerOpen}
        title="Mijozni tanlash"
        okText="Tanlash"
        cancelText="Bekor qilish"
        onOk={() => {
          setCustomer(customerDraft);
          setCustomerOpen(false);
        }}
        onCancel={() => setCustomerOpen(false)}
        destroyOnHidden
      >
        <Typography.Paragraph type="secondary">
          Hozircha soxta ro'yxat. T-37 da mijozlar API'dan qidiriladi.
        </Typography.Paragraph>
        <Radio.Group
          value={customerDraft}
          onChange={(e) => setCustomerDraft(e.target.value)}
          style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
        >
          {MOCK_CUSTOMERS.map((name) => (
            <Radio key={name} value={name}>
              {name}
            </Radio>
          ))}
        </Radio.Group>
      </Modal>

      <Modal
        open={payOpen}
        title="To'lov (demo)"
        onCancel={() => setPayOpen(false)}
        footer={
          <Button type="primary" size="large" onClick={confirmPay}>
            To'landi
          </Button>
        }
        destroyOnHidden
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Typography.Text>
            Mijoz: <Typography.Text strong>{customer}</Typography.Text>
          </Typography.Text>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <Typography.Text strong>To'lanishi kerak:</Typography.Text>
            <Typography.Text strong style={{ fontSize: 24 }}>
              <MoneyText amount={cart.total} />
            </Typography.Text>
          </div>
          <Typography.Text type="secondary">
            Bu prototip oynasi: haqiqiy to'lov turlari va chek T-37 / T-38 da qo'shiladi.
          </Typography.Text>
        </div>
      </Modal>
    </>
  );
}
