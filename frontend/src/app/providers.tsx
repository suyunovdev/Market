import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { App as AntdApp, ConfigProvider } from 'antd';
import uzUZ from 'antd/locale/uz_UZ';
import { queryClient } from './queryClient';
import { getLightTheme, getDarkTheme } from './theme';
import { ThemeModeProvider } from './ThemeModeProvider';
import { useThemeMode } from './themeMode';
import { AuthProvider } from '@/auth/AuthProvider';
import { BranchProvider } from '@/branch';
import '@/lib/dayjs';

const lightTheme = getLightTheme();
const darkTheme = getDarkTheme();

function ThemedAntd({ children }: { children: ReactNode }) {
  const { dark } = useThemeMode();
  return (
    <ConfigProvider locale={uzUZ} theme={dark ? darkTheme : lightTheme}>
      <AntdApp>{children}</AntdApp>
    </ConfigProvider>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeModeProvider>
        <ThemedAntd>
          <AuthProvider>
            <BranchProvider>{children}</BranchProvider>
          </AuthProvider>
        </ThemedAntd>
      </ThemeModeProvider>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
