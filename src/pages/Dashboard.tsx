import { Alert, Button, Card, Col, Descriptions, Row, Skeleton, Statistic, Tag, Typography, message } from 'antd'
import { ArrowDownOutlined, ArrowUpOutlined, CalendarOutlined, CrownOutlined, SyncOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { get } from '../services/apiService'
import { endpoints } from '../config/endpoints'
import type { Subscription } from '../global'
import { sampleSubscription } from '../mocks/sampleData'
import { getCurrentPlan, setCurrentPlan } from '../utils/storage'

dayjs.extend(relativeTime)

const { Title, Paragraph, Text } = Typography

type DashboardResponse = {
  subscription: Subscription | null
}
const normalizeSubscription = (sub: Subscription | { plan_id?: string; end_date?: string } | null): Subscription | null => {
  if (!sub) return null
  const subscription = sub as Subscription & { plan_id?: string; end_date?: string }
  return {
    ...subscription,
    planId: subscription.planId || subscription.plan_id || '',
    renewAt: subscription.renewAt || subscription.end_date,
  }
}

function getStatusColor(status: Subscription['status']) {
  switch (status) {
    case 'active':
      return 'green'
    case 'expired':
      return 'red'
    default:
      return 'default'
  }
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [usingSample, setUsingSample] = useState<boolean>(false)
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(() => getCurrentPlan())

  useEffect(() => {
    setLoading(true)
    get<DashboardResponse>(endpoints.subscriptions.mySubscription)
      .then((res) => {
        const normalized = normalizeSubscription(res.subscription)
        setSubscription(normalized)
        if (normalized) {
          setCurrentPlan(normalized.planId)
          setCurrentPlanId(normalized.planId)
        }
        setUsingSample(false)
      })
      .catch(() => {
        message.warning('Unable to load dashboard from the API. Showing sample subscription.')
        setSubscription(sampleSubscription)
        setCurrentPlan(sampleSubscription.planId)
        setCurrentPlanId(sampleSubscription.planId)
        setUsingSample(true)
      })
      .finally(() => setLoading(false))
  }, [])

  const renewDate = subscription?.renewAt ? dayjs(subscription.renewAt) : null
  const renewalSummary = renewDate ? renewDate.format('MMM DD, YYYY') : '—'
  const daysToRenew = renewDate ? Math.max(renewDate.diff(dayjs(), 'day'), 0) : null

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Title level={2} className="!mb-0">
            Subscription Dashboard
          </Title>
          <Paragraph type="secondary" className="!mb-0">
            Review your current plan, renewal timeline, and take quick actions.
          </Paragraph>
        </div>
        <Button icon={<ArrowUpOutlined />} type="primary" onClick={() => navigate('/plans', { state: { intent: 'upgrade' } })}>
          Browse Plans
        </Button>
      </div>

      {usingSample && (
        <Alert
          type="info"
          message="Sample data"
          description="Live API calls failed, so we are showing demo subscription details."
          showIcon
        />
      )}

      <Card>
        {loading ? (
          <Skeleton active paragraph={{ rows: 4 }} />
        ) : subscription ? (
          <>
            <Row gutter={[24, 24]}>
              <Col xs={24} lg={14}>
                <Descriptions
                  title={
                    <span className="flex items-center gap-2">
                      <CrownOutlined className="text-amber-500" />
                      Current Plan
                    </span>
                  }
                  column={1}
                  labelStyle={{ width: 160 }}
                >
                  <Descriptions.Item label="Plan Name">
                    <Text strong>{subscription.planName}</Text>
                    {currentPlanId === subscription.planId && (
                      <Tag color="gold" className="ml-2">
                        Active
                      </Tag>
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Status">
                    <Tag color={getStatusColor(subscription.status)}>{subscription.status.toUpperCase()}</Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Renewal Date">
                    <span className="flex items-center gap-2">
                      <CalendarOutlined />
                      {renewalSummary}
                      {renewDate && (
                        <Text type="secondary">({renewDate.fromNow()})</Text>
                      )}
                    </span>
                  </Descriptions.Item>
                  <Descriptions.Item label="Subscription ID">{subscription.id}</Descriptions.Item>
                </Descriptions>
              </Col>
              <Col xs={24} lg={10}>
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Card bordered={false} className="bg-emerald-50">
                      <Statistic
                        title="Days to renewal"
                        value={daysToRenew != null ? daysToRenew : '—'}
                        suffix={daysToRenew != null ? 'day(s)' : ''}
                      />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card bordered={false} className="bg-blue-50">
                      <Statistic title="Plan status" value={subscription.status.toUpperCase()} prefix={<SyncOutlined spin={subscription.status === 'active'} />} />
                    </Card>
                  </Col>
                </Row>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button type="primary" icon={<ArrowUpOutlined />} onClick={() => navigate('/plans', { state: { intent: 'upgrade' } })}>
                    Upgrade plan
                  </Button>
                  <Button icon={<ArrowDownOutlined />} onClick={() => navigate('/plans', { state: { intent: 'downgrade' } })}>
                    Downgrade plan
                  </Button>
                </div>
              </Col>
            </Row>
          </>
        ) : (
          <Paragraph>You are not currently subscribed to any plan. Explore plans to get started.</Paragraph>
        )}
      </Card>
    </div>
  )
}

