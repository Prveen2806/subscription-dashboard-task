import {
  Card,
  Button,
  Row,
  Col,
  Typography,
  message,
  Skeleton,
  Empty,
  Tag,
  Tooltip,
  Modal,
  Radio,
  Space,
} from 'antd'
import {
  CheckCircleFilled,
  CrownOutlined,
  FallOutlined,
  PayCircleOutlined,
  RiseOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { get, post } from '../services/apiService'
import { endpoints } from '../config/endpoints'
import { useAppSelector } from '../hooks/useRedux'
import { samplePlans } from '../mocks/sampleData'
import { getCurrentPlan, setCurrentPlan } from '../utils/storage'
const { Title, Paragraph, Text } = Typography

// Backend schema: plans: id, name, price, features[], duration (in days)
type Plan = {
  id: string
  name: string
  price: number
  duration: number // Duration in days
  features: string[]
}
type PaymentProvider = 'stripe' | 'razorpay'

const paymentTips: Record<PaymentProvider, string> = {
  stripe: 'Test card: 4242 4242 4242 4242 · Exp: Any future date · CVC: 123',
  razorpay: 'Use Razorpay test UPI: success@razorpay for successful payments.',
}

const formatDuration = (days: number): string => {
  if (days === 30) return 'monthly'
  if (days === 365) return 'yearly'
  return `${days} days`
}

export default function Plans() {
  const navigate = useNavigate()
  const location = useLocation()
  const { accessToken } = useAppSelector((s) => s.auth)
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [subscribingPlan, setSubscribingPlan] = useState<string | null>(null)
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(() => getCurrentPlan())
  const [paymentVisible, setPaymentVisible] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [paymentProvider, setPaymentProvider] = useState<PaymentProvider>('stripe')

  useEffect(() => {
    setLoading(true)
    get<Plan[]>(endpoints.plans)
      .then((data) => {
        setPlans(data)
      })
      .catch(() => {
        message.warning('Failed to fetch plans from the API. Showing sample plans.')
        setPlans(samplePlans)
      })
      .finally(() => setLoading(false))
  }, [])

  const currentPlan = useMemo(() => plans.find((plan) => plan.id === currentPlanId) ?? null, [plans, currentPlanId])
  const heroPlan = useMemo(() => plans.reduce<Plan | null>((acc, plan) => (acc && acc.price > plan.price ? acc : plan), null), [plans])
  const pageIntent = (location.state as { intent?: 'upgrade' | 'downgrade' } | null)?.intent

  const actionLabel = (plan: Plan) => {
    if (currentPlanId === plan.id) return 'Current plan'
    if (!currentPlan) return 'Choose plan'
    return plan.price > currentPlan.price ? 'Upgrade' : 'Downgrade'
  }

  const openPaymentModal = (plan: Plan) => {
    if (!accessToken) {
      message.info('Please log in to subscribe to a plan')
      navigate('/login', { replace: false, state: { from: location, intent: 'subscribe', planId: plan.id } })
      return
    }
    setSelectedPlan(plan)
    setPaymentProvider('stripe')
    setPaymentVisible(true)
  }

  const confirmPayment = async () => {
    if (!selectedPlan) return
    setSubscribingPlan(selectedPlan.id)
    try {
      await post(endpoints.subscriptions.subscribe(selectedPlan.id), { provider: paymentProvider })
      setCurrentPlan(selectedPlan.id)
      setCurrentPlanId(selectedPlan.id)
      message.success(`Subscribed to ${selectedPlan.name} via ${paymentProvider.toUpperCase()}!`)
      setPaymentVisible(false)
      navigate('/dashboard')
    } catch {
      message.error('Subscription failed. Please try again later.')
    } finally {
      setSubscribingPlan(null)
    }
  }

  const cancelPayment = () => {
    setPaymentVisible(false)
    setSelectedPlan(null)
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Title level={2} className="!mb-0">
            Subscription Plans
          </Title>
          <Paragraph type="secondary" className="!mb-0">
            Choose the plan that matches your subscription needs.
          </Paragraph>
          {pageIntent && (
            <Tag color={pageIntent === 'upgrade' ? 'green' : 'volcano'} className="mt-2">
              {pageIntent === 'upgrade' ? <RiseOutlined className="mr-1" /> : <FallOutlined className="mr-1" />}
              Looking to {pageIntent}
            </Tag>
          )}
        </div>
        {currentPlan && (
          <Tag color="gold" icon={<CrownOutlined />}>Current plan: {currentPlan.name}</Tag>
        )}
      </div>

      {loading ? (
        <Row gutter={[16, 16]}>
          {Array.from({ length: 3 }).map((_, index) => (
            <Col key={index} xs={24} sm={12} lg={8}>
              <Card>
                <Skeleton active paragraph={{ rows: 4 }} />
              </Card>
            </Col>
          ))}
        </Row>
      ) : plans.length === 0 ? (
        <Empty description="No plans available at the moment" />
      ) : (
        <Row gutter={[16, 16]}>
          {plans.map((plan) => {
            const label = actionLabel(plan)
            const isCurrent = currentPlanId === plan.id
            const isUpgrade = currentPlan ? plan.price > currentPlan.price : false

            return (
              <Col key={plan.id} xs={24} sm={12} lg={8}>
                <Card
                  title={
                    <div className="flex items-center justify-between">
                      <span>{`${plan.name} · $${plan.price}/${formatDuration(plan.duration)}`}</span>
                      {heroPlan && heroPlan.id === plan.id && (
                        <Tag color="purple" icon={<ThunderboltOutlined />}>Popular</Tag>
                      )}
                    </div>
                  }
                  className={`h-full transition-all hover:shadow-lg ${isCurrent ? 'border-amber-400' : ''}`}
                >
                  <Space direction="vertical" size="middle" className="w-full">
                    <div className="space-y-2">
                      {plan.features.map((feature) => (
                        <div key={feature} className="flex items-center gap-2">
                          <CheckCircleFilled className="text-emerald-500" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                    <Tooltip title={label === 'Current plan' ? 'This is your active plan' : undefined}>
                      <Button
                        type={isCurrent ? 'default' : 'primary'}
                        ghost={isCurrent}
                        block
                        icon={<PayCircleOutlined />}
                        disabled={isCurrent}
                        loading={subscribingPlan === plan.id}
                        onClick={() => openPaymentModal(plan)}
                      >
                        {label}
                      </Button>
                    </Tooltip>
                    {isCurrent ? (
                      <Text type="secondary">Enjoying the benefits of the {plan.name} plan.</Text>
                    ) : (
                      <Text type="secondary">
                        {isUpgrade ? 'Unlock more features and priority support.' : 'Scale down while keeping core essentials.'}
                      </Text>
                    )}
                  </Space>
                </Card>
              </Col>
            )
          })}
        </Row>
      )}

      <Modal
        title={selectedPlan ? `Confirm ${selectedPlan.name} plan` : 'Confirm plan'}
        open={paymentVisible}
        onOk={confirmPayment}
        onCancel={cancelPayment}
        okText={selectedPlan ? `Pay & subscribe - $${selectedPlan.price}` : 'Pay'}
        okButtonProps={{ loading: subscribingPlan === selectedPlan?.id, icon: <PayCircleOutlined /> }}
      >
        {selectedPlan && (
          <Space direction="vertical" size="large" className="w-full">
            <div>
              <Text strong>{selectedPlan.name}</Text>
              <Paragraph className="!mb-1" type="secondary">
                ${selectedPlan.price}/{formatDuration(selectedPlan.duration)}
              </Paragraph>
              <Paragraph className="!mb-0">Includes:</Paragraph>
              <ul className="mb-0 list-disc space-y-1 pl-5">
                {selectedPlan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
            <div>
              <Text strong>Select payment provider : </Text>
              <Radio.Group
                className="mt-2"
                value={paymentProvider}
                onChange={(e) => setPaymentProvider(e.target.value)}
              >
                <Space direction="vertical">
                  <Radio value="stripe">Stripe (test mode)</Radio>
                  <Radio value="razorpay">Razorpay (test mode)</Radio>
                </Space>
              </Radio.Group>
              <Paragraph className="mt-3 flex items-center gap-2" type="secondary">
                <ThunderboltOutlined />
                {paymentTips[paymentProvider]}
              </Paragraph>
            </div>
          </Space>
        )}
      </Modal>
    </div>
  )
}