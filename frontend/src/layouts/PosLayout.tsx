import type { ReactNode } from 'react';
import { Button, Flex, Tag, Tooltip, Typography, theme } from 'antd';
import { ClockCircleOutlined, LogoutOutlined, ShopOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { useAuth } from '@/auth/useAuth';
import { Logo } from '@/components';

interface PosLayoutProps {
  children: ReactNode;
}

/**
 * Kassa layouti (T-21): to'liq ekran, chap menyusiz.
 * Yuqorida: do'kon, filial, kassir, smena holati va "Chiqish" (menyuga qaytish).
 *
 * Do'kon, filial va smena hozircha soxta — T-07 (filial tanlagich) va T-30 (smena)
 * tayyor bo'lgach haqiqiy ma'lumotga almashtiriladi.
 */
export default function PosLayout({ children }: PosLayoutProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { token } = theme.useToken();

  return (
    <Flex vertical style={{ height: '100vh', overflow: 'hidden' }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          height: 56,
          flex: 'none',
          paddingInline: 16,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
          background: token.colorBgContainer,
        }}
      >
        <Flex align="center" gap={16} style={{ minWidth: 0 }}>
          <Flex align="center" gap={8} style={{ flex: 'none' }}>
            <Logo size={28} />
            <Typography.Text strong style={{ fontSize: 16 }}>
              Market
            </Typography.Text>
          </Flex>
          <Typography.Text type="secondary" ellipsis>
            <ShopOutlined style={{ marginInlineEnd: 6 }} />
            Market Markazi · Chilonzor filiali
          </Typography.Text>
        </Flex>

        <Flex align="center" gap={12} style={{ flex: 'none' }}>
          <Tag icon={<ClockCircleOutlined />} color="default" style={{ marginInlineEnd: 0 }}>
            Smena: T-30 da
          </Tag>
          <Typography.Text>{user?.fullName ?? 'Kassir'}</Typography.Text>
          <Tooltip title="Menyuga qaytish">
            <Button icon={<LogoutOutlined />} onClick={() => navigate('/')}>
              Chiqish
            </Button>
          </Tooltip>
        </Flex>
      </header>

      <main style={{ flex: 1, minHeight: 0 }}>{children}</main>
    </Flex>
  );
}
