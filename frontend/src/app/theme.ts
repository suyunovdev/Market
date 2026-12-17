import { theme as antdTheme, type MappingAlgorithm, type ThemeConfig } from 'antd';
import { DARK_SURFACE } from '@/lib/tone';

/**
 * Ant Design 6 temasi.
 *
 * SKELET: vaqtinchalik ranglar. Nurmuhammadning tokenlari (T-09, `docs/dizayn/tokenlar.md`)
 * tayyor bo'lgach Dalerjon (T-07) shu faylni yangilaydi. Komponentlarda rang kodi yozilmaydi —
 * faqat tema tokenlari (`var(--ant-color-primary)`) yoki `useTone()`.
 */
export const getLightTheme = (): ThemeConfig => ({
  token: {
    colorPrimary: '#3446D9',
    colorPrimaryHover: '#2A39B5',
    colorPrimaryActive: '#222E91',
    colorPrimaryBg: '#EEF0FD',
    colorSuccess: '#15803D',
    colorSuccessBg: '#F0FDF4',
    colorWarning: '#B45309',
    colorWarningBg: '#FFFBEB',
    colorError: '#DC2626',
    colorErrorBg: '#FEF2F2',
    colorInfo: '#0369A1',
    colorInfoBg: '#F0F9FF',

    colorText: '#111827',
    colorTextSecondary: '#4B5563',
    colorTextTertiary: '#6B7280',
    colorTextDisabled: '#9CA3AF',
    colorBorder: '#D1D5DB',
    colorBorderSecondary: '#E5E7EB',
    colorBgLayout: '#F6F7F9',
    colorBgContainer: '#FFFFFF',
    colorBgElevated: '#FFFFFF',
    colorFillAlter: '#F9FAFB',

    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    fontSize: 14,
    borderRadius: 6,
    borderRadiusSM: 4,
    borderRadiusLG: 8,
    controlHeight: 36,
    controlHeightLG: 44,
    controlHeightSM: 28,
    wireframe: false,
  },
  components: {
    Layout: { siderBg: '#FFFFFF', headerBg: '#FFFFFF', bodyBg: '#F6F7F9' },
    Menu: { itemSelectedBg: '#EEF0FD', itemSelectedColor: '#3446D9' },
    Table: { headerBg: '#F9FAFB', headerColor: '#4B5563', borderColor: '#E5E7EB' },
    Button: { fontWeight: 500 },
  },
});

/** darkAlgorithm tanlangan ranglarni to'qlashtirib yubormasligi uchun ular qaytariladi. */
const keepSeedColors: MappingAlgorithm = (seed, map) => ({
  ...map!,
  colorPrimary: seed.colorPrimary,
  colorPrimaryText: seed.colorPrimary,
  colorSuccess: seed.colorSuccess,
  colorSuccessText: seed.colorSuccess,
  colorWarning: seed.colorWarning,
  colorWarningText: seed.colorWarning,
  colorError: seed.colorError,
  colorErrorText: seed.colorError,
  colorInfo: seed.colorInfo,
  colorInfoText: seed.colorInfo,
  colorLink: seed.colorInfo,
});

/** Qorong'i rejim: o'lcham va shrift bir xil, faqat ranglar almashadi. */
export const getDarkTheme = (): ThemeConfig => {
  const light = getLightTheme();
  const elevated = '#1C2230';
  const selectedBg = '#1D2452';

  return {
    algorithm: [antdTheme.darkAlgorithm, keepSeedColors],
    token: {
      ...light.token,
      colorPrimary: '#8D9BFF',
      colorPrimaryHover: '#A9B4FF',
      colorPrimaryActive: '#7182F5',
      colorPrimaryBg: selectedBg,
      colorSuccess: '#4ADE80',
      colorSuccessBg: '#12291C',
      colorWarning: '#FBBF24',
      colorWarningBg: '#2C2410',
      colorError: '#F87171',
      colorErrorBg: '#301A1C',
      colorInfo: '#38BDF8',
      colorInfoBg: '#11293A',

      colorText: '#E6E9EF',
      colorTextSecondary: '#AEB5C2',
      colorTextTertiary: '#939BAA',
      colorTextDisabled: '#666F80',
      colorTextPlaceholder: '#939BAA',
      colorBorder: '#343C4D',
      colorBorderSecondary: '#252C3A',
      colorBgLayout: '#0E1219',
      colorBgContainer: DARK_SURFACE,
      colorBgElevated: elevated,
      colorBgSpotlight: '#2E3647',
      colorFillAlter: '#1A1F2A',
    },
    components: {
      ...light.components,
      Layout: { siderBg: DARK_SURFACE, headerBg: DARK_SURFACE, bodyBg: '#0E1219' },
      Menu: { itemSelectedBg: selectedBg, itemSelectedColor: '#A9B4FF' },
      Table: { headerBg: '#1A1F2A', headerColor: '#AEB5C2', borderColor: '#252C3A' },
      Button: { ...light.components?.Button, primaryColor: '#0B1033', dangerColor: '#2B0A0A' },
    },
  };
};
