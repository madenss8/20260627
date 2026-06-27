import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  App,
  Button,
  Card,
  Checkbox,
  Form,
  Input,
  Typography,
} from 'antd'
import {
  LockOutlined,
  SafetyCertificateOutlined,
  ExperimentOutlined,
  NodeIndexOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { brand } from '../theme'
import { useAuth } from '../auth/AuthContext'

const { Title, Text, Paragraph } = Typography

interface LoginForm {
  username: string
  password: string
  remember: boolean
}

const highlights = [
  {
    icon: <NodeIndexOutlined />,
    title: '全链路追溯',
    desc: '原料批次、生产工序、成品流向一码贯通，问题秒级定位。',
  },
  {
    icon: <SafetyCertificateOutlined />,
    title: 'HACCP 合规',
    desc: '关键控制点在线监控，自动留痕，轻松通过体系审核。',
  },
  {
    icon: <ExperimentOutlined />,
    title: '实时质检',
    desc: '理化、微生物、感官指标实时采集，超标即时预警拦截。',
  },
]

export default function Login() {
  const { message } = App.useApp()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const onFinish = (values: LoginForm) => {
    setLoading(true)
    setTimeout(() => {
      login(values.username)
      setLoading(false)
      message.success('登录成功，欢迎回来！')
      navigate('/', { replace: true })
    }, 600)
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f6fbf5 0%, #eef7ee 100%)',
        padding: 24,
      }}
    >
      <div
        style={{
          display: 'flex',
          width: '100%',
          maxWidth: 960,
          minHeight: 540,
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 18px 50px rgba(15, 90, 40, 0.18)',
          background: '#fff',
        }}
      >
        {/* 左侧品牌展示面板 */}
        <div
          style={{
            flex: '1 1 0',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '48px 40px',
            color: '#fff',
            background:
              'linear-gradient(150deg, #2f9e44 0%, #2b8a3e 55%, #1f6b30 100%)',
          }}
          className="login-brand-panel"
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255,255,255,0.18)',
                  fontWeight: 700,
                  fontSize: 18,
                }}
              >
                禾
              </div>
              <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 16 }}>
                {brand.short}
              </Text>
            </div>

            <Title
              level={2}
              style={{ color: '#fff', marginTop: 36, marginBottom: 8 }}
            >
              {brand.name}
            </Title>
            <Paragraph
              style={{
                color: 'rgba(255,255,255,0.88)',
                fontSize: 15,
                marginBottom: 0,
              }}
            >
              {brand.slogan}
            </Paragraph>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {highlights.map((item) => (
              <div
                key={item.title}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}
              >
                <div
                  style={{
                    fontSize: 20,
                    lineHeight: '28px',
                    color: '#fff',
                    flex: '0 0 auto',
                  }}
                >
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>
                    {item.title}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: 'rgba(255,255,255,0.82)',
                      marginTop: 2,
                    }}
                  >
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>
            © 2026 {brand.short} · 食品加工智能管控平台
          </Text>
        </div>

        {/* 右侧登录表单 */}
        <div
          style={{
            flex: '1 1 0',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 36px',
          }}
        >
          <Card
            variant="borderless"
            style={{ width: '100%', maxWidth: 360, boxShadow: 'none' }}
            styles={{ body: { padding: 0 } }}
          >
            <Title level={3} style={{ marginBottom: 4 }}>
              欢迎登录
            </Title>
            <Paragraph type="secondary" style={{ marginBottom: 28 }}>
              登录以进入生产、质检与追溯管理控制台
            </Paragraph>

            <Form<LoginForm>
              name="login"
              layout="vertical"
              size="large"
              initialValues={{ username: 'admin', password: '123456', remember: true }}
              onFinish={onFinish}
              requiredMark={false}
            >
              <Form.Item
                name="username"
                label="用户名"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input
                  prefix={<UserOutlined style={{ color: '#9aa0a6' }} />}
                  placeholder="请输入用户名"
                  autoComplete="username"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="密码"
                rules={[{ required: true, message: '请输入密码' }]}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: '#9aa0a6' }} />}
                  placeholder="请输入密码"
                  autoComplete="current-password"
                />
              </Form.Item>

              <Form.Item style={{ marginBottom: 16 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Form.Item name="remember" valuePropName="checked" noStyle>
                    <Checkbox>记住我</Checkbox>
                  </Form.Item>
                  <Button type="link" style={{ padding: 0 }}>
                    忘记密码？
                  </Button>
                </div>
              </Form.Item>

              <Form.Item style={{ marginBottom: 12 }}>
                <Button type="primary" htmlType="submit" block loading={loading}>
                  登 录
                </Button>
              </Form.Item>
            </Form>

            <Text type="secondary" style={{ fontSize: 13 }}>
              演示账号：admin / 123456（任意账号均可登录）
            </Text>
          </Card>
        </div>
      </div>
    </div>
  )
}
