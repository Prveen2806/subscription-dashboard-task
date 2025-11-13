import { Button, Form, Input, Typography, message, Card } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../hooks/useRedux'
import { registerUser } from '../store/slices/authSlice'

type RegisterFormValues = {
  name: string
  email: string
  password: string
}

const { Title, Paragraph } = Typography

export default function Register() {
  const dispatch = useAppDispatch()
  const { status, error } = useAppSelector((s) => s.auth)
  const navigate = useNavigate()

  const onFinish = async (values: RegisterFormValues) => {
    const res = await dispatch(registerUser(values))
    if (registerUser.fulfilled.match(res)) {
      message.success('Registered successfully. Please login.')
      navigate('/login', { replace: true })
    } else {
      message.error((res.payload as string) || 'Register failed')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-white dark:from-slate-900 dark:to-slate-950">
      <Card className="w-full max-w-md shadow-lg">
        <div className="space-y-2 text-center">
          <Title level={3}>Create your account</Title>
          <Paragraph type="secondary">Join to monitor and manage your subscriptions.</Paragraph>
          <Paragraph className="!mt-2 !mb-0 text-xs text-slate-400">
            💡 Tip: Use an email with "admin" to get admin access
          </Paragraph>
        </div>
        <Form<RegisterFormValues> layout="vertical" onFinish={onFinish} className="mt-6 space-y-2">
          <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Enter your name' }]}> 
            <Input placeholder="Jane Doe" autoComplete="name" />
          </Form.Item>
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
            rules={[{ required: true, min: 6, message: 'Password must be at least 6 characters' }]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={status === 'loading'} block>
            Create Account
          </Button>
          {error && <div className="text-sm text-red-500">{error}</div>}
        </Form>
        <div className="mt-6 text-center text-sm">
          <span className="text-slate-500">Already have an account?</span>{' '}
          <Link to="/login">Sign in</Link>
        </div>
      </Card>
    </div>
  )
}