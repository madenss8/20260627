import { useState } from 'react'
import { Layout, Menu, Avatar, Dropdown, Button, Typography, theme as antdTheme } from 'antd'
import {
  DashboardOutlined,
  DeploymentUnitOutlined,
  ExperimentOutlined,
  InboxOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  LogoutOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { brand } from '../theme'

const { Header, Sider, Content } = Layout
const { Text } = Typography

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: '控制台总览' },
  { key: '/production', icon: <DeploymentUnitOutlined />, label: '生产批次管理' },
  { key: '/quality', icon: <ExperimentOutlined />, label: '质量安全检测' },
  { key: '/warehouse', icon: <InboxOutlined />, label: '仓储库存管理' },
  { key: '/permission', icon: <SafetyCertificateOutlined />, label: '权限管理' },
  { key: '/settings', icon: <SettingOutlined />, label: '系统配置' },
]

export default function MainLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const { token } = antdTheme.useToken()

  if (!user) return <Navigate to="/login" replace />

  const selectedKey =
    menuItems
      .filter((m) => m.key !== '/')
      .find((m) => location.pathname.startsWith(m.key))?.key ?? '/'

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        trigger={null}
        theme="dark"
        width={224}
      >
        <div
          style={{
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 700,
            fontSize: collapsed ? 14 : 16,
            gap: 6,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          <span style={{ fontSize: 20 }}>🌿</span>
          {!collapsed && <span>{brand.short}智造云</span>}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={(e) => navigate(e.key)}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: token.colorBgContainer,
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 4px rgba(0,21,41,0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed((v) => !v)}
            />
            <Text strong style={{ fontSize: 16 }}>
              {brand.name}
            </Text>
          </div>
          <Dropdown
            menu={{
              items: [
                { key: 'profile', icon: <UserOutlined />, label: user.role, disabled: true },
                { type: 'divider' },
                { key: 'logout', icon: <LogoutOutlined />, label: '退出登录' },
              ],
              onClick: ({ key }) => {
                if (key === 'logout') {
                  logout()
                  navigate('/login', { replace: true })
                }
              },
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <Avatar style={{ background: token.colorPrimary }} icon={<UserOutlined />} />
              <Text>{user.displayName}</Text>
            </div>
          </Dropdown>
        </Header>
        <Content style={{ margin: 16, overflow: 'initial' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
