import { Avatar, Button, Dropdown, message, Space } from 'antd'
import type { MenuProps } from 'antd'
import { BulbOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useAppDispatch, useAppSelector } from '../hooks/useRedux'
import { logout } from '../store/slices/authSlice'

export default function Navbar() {
  const { isDark, toggle } = useTheme()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAppSelector((s) => s.auth)

  const handleLogout = () => {
    dispatch(logout())
    message.success('Logged out successfully')
    navigate('/login')
  }

  const items: MenuProps['items'] = [
    {
      key: 'profile',
      label: (
        <Space>
          <UserOutlined />
          {user?.name || 'Profile'}
        </Space>
      ),
    },
    {
      key: 'logout',
      label: (
        <Space>
          <LogoutOutlined />
          Logout
        </Space>
      ),
      onClick: handleLogout,
    },
  ]

  const initial = user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'A'

  return (
    <div className="flex items-center justify-end gap-3 px-4 py-2">
      <Button onClick={toggle} type="text" icon={<BulbOutlined />}>
        {isDark ? 'Light' : 'Dark'} Mode
      </Button>
      <Dropdown menu={{ items }} placement="bottomRight">
        <Button type="primary" ghost={!user} icon={<Avatar size={20}>{initial}</Avatar>}>
          {user?.email || 'Account'}
        </Button>
      </Dropdown>
    </div>
  )
}