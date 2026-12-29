import React from 'react';
import { Typography, theme } from 'antd';
import { formatMoney } from '../lib/format';

const { Text } = Typography;

export interface MoneyTextProps {
  amount: number;
  colorize?: boolean;
  bold?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Pul miqdorini matn ko'rinishida ko'rsatuvchi komponent.
 * Mingliklarni ajratadi va "so'm" qo'shimchasini chiqaradi.
 * Ranglar faqat AntD tema tokenlaridan olinadi (komponentda rang kodi yo'q).
 */
export const MoneyText: React.FC<MoneyTextProps> = ({
  amount,
  colorize = false,
  bold = false,
  className,
  style,
}) => {
  const { token } = theme.useToken();
  const formatted = formatMoney(amount);

  let textColor: string | undefined;
  if (colorize) {
    if (amount > 0) textColor = token.colorSuccessText;
    else if (amount < 0) textColor = token.colorErrorText;
    else textColor = token.colorTextSecondary;
  }

  return (
    <Text
      strong={bold}
      className={className}
      style={{
        color: textColor,
        fontVariantNumeric: 'tabular-nums',
        ...style,
      }}
    >
      {formatted}
    </Text>
  );
};
