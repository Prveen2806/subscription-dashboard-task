import {
  Button,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd'
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import { useEffect, useMemo, useState } from 'react'
import { get } from '../services/apiService'
import { endpoints } from '../config/endpoints'
import { sampleAdminSubscriptions } from '../mocks/sampleData'
const { Title } = Typography

type Row = {
  id: string
  userEmail: string
  planName: string
  status: 'active' | 'expired' | 'none'
}
type FormValues = {
  userEmail: string
  planName: string
  status: Row['status']
}

export default function AdminSubscriptions() {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingRow, setEditingRow] = useState<Row | null>(null)
  const [form] = Form.useForm<FormValues>()

  useEffect(() => {
    setLoading(true)
    get<Row[]>(endpoints.subscriptions.admin)
      .then(setRows)
      .catch(() => {
        message.warning('Unable to load subscriptions from the API. Showing sample data.')
        setRows(sampleAdminSubscriptions)
      })
      .finally(() => setLoading(false))
  }, [])

  const statusTag = useMemo(
    () => ({
      active: <Tag color="green">Active</Tag>,
      expired: <Tag color="red">Expired</Tag>,
      none: <Tag>None</Tag>,
    }),
    []
  )

  const openCreateModal = () => {
    setEditingRow(null)
    form.resetFields()
    setIsModalVisible(true)
  }

  const openEditModal = (row: Row) => {
    setEditingRow(row)
    form.setFieldsValue(row)
    setIsModalVisible(true)
  }

  const handleCancel = () => {
    setIsModalVisible(false)
    form.resetFields()
  }

  const handleDelete = (row: Row) => {
    Modal.confirm({
      title: 'Delete subscription',
      content: `Are you sure you want to remove the subscription for ${row.userEmail}?`,
      okText: 'Delete',
      okType: 'danger',
      onOk: () => {
        setRows((prev) => prev.filter((item) => item.id !== row.id))
        message.success('Subscription removed successfully')
      },
    })
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingRow) {
        setRows((prev) => prev.map((row) => (row.id === editingRow.id ? { ...row, ...values } : row)))
        message.success('Subscription updated successfully')
      } else {
        setRows((prev) => [{ id: `sub_${Date.now()}`, ...values }, ...prev])
        message.success('Subscription created successfully')
      }
      setIsModalVisible(false)
      form.resetFields()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Title level={2} className="!mb-0">
          All Subscriptions
        </Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
          Add subscription
        </Button>
      </div>
      <Table<Row>
        loading={loading}
        rowKey="id"
        dataSource={rows}
        columns={[
          { title: 'User', dataIndex: 'userEmail' },
          { title: 'Plan', dataIndex: 'planName' },
          {
            title: 'Status',
            dataIndex: 'status',
            render: (status: Row['status']) => statusTag[status],
          },
          {
            title: 'Actions',
            key: 'actions',
            render: (_: unknown, row: Row) => (
              <Space>
                <Tooltip title="Edit">
                  <Button icon={<EditOutlined />} onClick={() => openEditModal(row)}>
                    Edit
                  </Button>
                </Tooltip>
                <Tooltip title="Delete">
                  <Button danger icon={<DeleteOutlined />} onClick={() => handleDelete(row)}>
                    Delete
                  </Button>
                </Tooltip>
              </Space>
            ),
          },
        ]}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingRow ? 'Update subscription' : 'Add subscription'}
        open={isModalVisible}
        onCancel={handleCancel}
        onOk={handleSubmit}
        okText={editingRow ? 'Update' : 'Create'}
      >
        <Form<FormValues> layout="vertical" form={form}>
          <Form.Item
            name="userEmail"
            label="User email"
            rules={[{ required: true, type: 'email', message: 'Enter a valid email address' }]}
          >
            <Input placeholder="alex@example.com" />
          </Form.Item>
          <Form.Item
            name="planName"
            label="Plan"
            rules={[{ required: true, message: 'Enter the plan name' }]}
          >
            <Input placeholder="Pro" />
          </Form.Item>
          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Select a subscription status' }]}
          >
            <Select
              options={[
                { value: 'active', label: 'Active' },
                { value: 'expired', label: 'Expired' },
                { value: 'none', label: 'None' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}