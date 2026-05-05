import React, { useState, useMemo } from 'react'
import { Form, Input, Button, Card, message, Typography, Space, theme } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate, Link } from 'react-router-dom'
import useUserStore from '../../../store/user'
import api from '../../../utils/api'

const { Title, Text } = Typography

interface LoginFormValues {
  username: string
  password: string
}

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const navigate = useNavigate()
  const login = useUserStore((state) => state.login) 
  const { token: themeToken } = theme.useToken()

  const toRgba = (color: string, alpha: number) => {
    if (!color) return `rgba(0,0,0,${alpha})`
    if (color.startsWith('rgb')) {
      return color.replace('rgb', 'rgba').replace(')', `, ${alpha})`)
    }
    let hex = color.replace('#', '')
    if (hex.length === 3) {
      hex = hex.split('').map((char) => char + char).join('')
    }
    const bigint = parseInt(hex, 16)
    const r = (bigint >> 16) & 255
    const g = (bigint >> 8) & 255
    const b = bigint & 255
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }

  const backgroundStyle = useMemo(() => ({
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: themeToken.colorBgLayout,
    backgroundImage: `
      radial-gradient(circle at 15% 20%, ${toRgba(themeToken.colorPrimary, 0.18)}, transparent 55%),
      radial-gradient(circle at 85% 10%, ${toRgba(themeToken.green8, 0.16)}, transparent 50%),
      linear-gradient(0deg, ${toRgba(themeToken.colorSplit, 0.8)} 1px, transparent 1px),
      linear-gradient(90deg, ${toRgba(themeToken.colorSplit, 0.6)} 1px, transparent 1px)
    `,
    backgroundSize: 'auto, auto, 32px 32px, 32px 32px',
    backgroundAttachment: 'fixed'
  }), [themeToken])

  // ===== ĐÂY LÀ TRÁI TIM CỦA TRANG ĐĂNG NHẬP =====
  const onFinish = async (values: LoginFormValues) => {
    setLoading(true)
    try {
      // 1. Gọi API thật lên backend ConnectDB
      const response: any = await api.post('/api/Auth/login', {
        email: values.username, // Giao diện dùng chữ username, nhưng gửi lên DB gửi chữ email
        password: values.password,
      })

      // 2. Lấy Token (Tùy cấu trúc JSON API trả về)
      const accessToken = response.token || response.data?.token || response.accessToken;

      if (accessToken) {
        // 3. Lấy thông tin user TỪ BACKEND TRẢ VỀ (Phải hứng được biến 'role')
        const backendUser = response.user || response.data?.user;
        
        const userInfo = backendUser || {
          id: 1,
          username: values.username.split('@')[0], 
          email: values.username,
          role: 'Customer', // Mặc định là khách nếu Backend không trả về
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${values.username}`
        }

        // 4. Bơm dữ liệu vào Zustand
        login(userInfo, accessToken)

        message.success('Đăng nhập thành công! Chào mừng trở lại.')
        
        // 5. CHIA NHÁNH CHUYỂN HƯỚNG BẰNG ROLE
        // Nếu là Admin thì mở cửa vào Dashboard, ngược lại thì mời ra Store mua hàng
        if (userInfo.role === 'Admin') {
          navigate('/dashboard'); 
        } else {
          navigate('/store'); 
        }

      } else {
        message.error('Server không trả về Token. Vui lòng kiểm tra lại Backend!')
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Đăng nhập thất bại, sai email hoặc mật khẩu!'
      message.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={backgroundStyle}>
      <Card
        style={{
          width: 400,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Title level={2}>ConnectDB Admin</Title>
            <Text type="secondary">Đăng nhập bằng tài khoản quản trị viên</Text>
          </div>

          <Form
            name="login"
            form={form}
            onFinish={onFinish}
            autoComplete="off"
            size="large"
            layout="vertical"
          >
            <Form.Item
              name="username"
              rules={[
                { required: true, message: 'Vui lòng nhập Email' },
                { type: 'email', message: 'Email không đúng định dạng!' }
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Nhập email của bạn (VD: admin@gmail.com)"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: 'Vui lòng nhập mật khẩu' },
                { min: 6, message: 'Mật khẩu phải từ 6 ký tự trở lên' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Nhập mật khẩu"
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
              >
                Đăng nhập
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Text type="secondary">
              Chưa có tài khoản?{' '}
              <Link to="/auth/register">Đăng ký ngay</Link>
            </Text>
          </div>
        </Space>
      </Card>
    </div>
  )
}

export default LoginPage