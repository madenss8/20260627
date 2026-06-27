import type { ThemeConfig } from 'antd'

/** 平台品牌信息（食品加工行业 Demo） */
export const brand = {
  name: '禾盛食品智造云平台',
  short: '禾盛食品',
  slogan: '从田间到餐桌的全链路智能管控',
} as const

/** 全局 antd 主题（鲜绿色 = 食品 / 新鲜 / 安全） */
export const themeConfig: ThemeConfig = {
  token: {
    colorPrimary: '#2f9e44',
    colorInfo: '#2f9e44',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#f5222d',
    borderRadius: 8,
    fontSize: 14,
  },
}
