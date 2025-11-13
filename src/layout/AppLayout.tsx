import { Layout, Menu, type MenuProps } from 'antd'
import { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAppSelector } from '../hooks/useRedux'

const { Header, Sider, Content } = Layout

type MenuItem = Required<MenuProps>['items'][number]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAppSelector((s) => s.auth)

  const items = useMemo<MenuItem[]>(() => {
    const base: MenuItem[] = [
      { key: '/dashboard', label: 'Dashboard' },
      { key: '/plans', label: 'Plans' },
    ]

    if (user?.role === 'admin') {
      base.push({ key: '/admin/subscriptions', label: 'Admin Subscriptions' })
    }

    return base
  }, [user?.role])

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider breakpoint="lg" collapsedWidth={0} width={240} className="!bg-slate-900">
        <div className="text-center text-white font-semibold tracking-wide py-5 text-lg">Subscriptions</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={items}
          onClick={(e) => navigate(e.key)}
        />
      </Sider>
      <Layout>
        <Header className="bg-white dark:bg-slate-900 shadow-sm">
          <Navbar />
        </Header>
        <Content className="content-wrapper bg-white dark:bg-slate-950">
          <div className="min-h-[calc(100vh-112px)] rounded-lg bg-slate-50 p-4 dark:bg-slate-900 md:p-6">
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}