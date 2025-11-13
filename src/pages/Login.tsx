import { Button, Form, Input, Typography, message, Card } from 'antd'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../hooks/useRedux'
import { login } from '../store/slices/authSlice'

type LoginFormValues = {
  email: string
  password: string
}

type AuthLocationState = {
  from?: {
    pathname: string
  }
}

const { Title, Paragraph } = Typography

export default function Login() {
  const dispatch = useAppDispatch()
  const { status, error } = useAppSelector((s) => s.auth)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as AuthLocationState | null)?.from?.pathname || '/dashboard'

  const onFinish = async (values: LoginFormValues) => {
    const res = await dispatch(login(values))
    if (login.fulfilled.match(res)) {
      message.success('Logged in successfully')
      navigate(from, { replace: true })
    } else {
      message.error((res.payload as string) || 'Login failed')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-white dark:from-slate-900 dark:to-slate-950">
      <Card className="w-full max-w-md shadow-lg">
        <div className="space-y-2 text-center">
          <Title level={3}>Welcome back</Title>
          <Paragraph type="secondary">Sign in to manage your subscriptions.</Paragraph>
          <Paragraph className="!mt-2 !mb-0 text-xs text-slate-400">
            💡 Tip: Use an email with "admin" to access admin features
          </Paragraph>
        </div>
        <Form<LoginFormValues> layout="vertical" onFinish={onFinish} className="mt-6 space-y-2">
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, type: 'email', message: 'Enter a valid email address' }]}
          >
            <Input placeholder="you@example.com" autoComplete="email" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Enter your password' }]}
          >
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={status === 'loading'} block>
            Sign In
          </Button>
          {error && <div className="text-sm text-red-500">{error}</div>}
        </Form>
        <div className="mt-6 text-center text-sm">
          <span className="text-slate-500">Need an account?</span>{' '}
          <Link to="/register">Create one</Link>
        </div>
      </Card>
    </div>
  )
}