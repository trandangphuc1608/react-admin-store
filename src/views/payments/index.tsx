import React, { useEffect, useState } from 'react';
import { Card, Table, Button, message, Typography, Tag, Modal, Form, Select } from 'antd';
import { EditOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../utils/api';

const { Title, Text } = Typography;
const { Option } = Select;

const PaymentList: React.FC = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const response: any = await api.get('/api/Payments');
      setPayments(Array.isArray(response) ? response : response.data || []);
    } catch (error) {
      message.error('Không thể tải danh sách thanh toán!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPayments(); }, []);

  const handleEdit = (record: any) => {
    setEditingItem(record);
    form.setFieldsValue({ status: record.status || 'Pending' });
    setIsModalOpen(true);
  };

  const handleSave = async (values: any) => {
    try {
      // Giữ nguyên các thông tin cũ của Payment, chỉ cập nhật Status
      const updatedData = { ...editingItem, status: values.status };
      
      await api.put(`/api/Payments/${editingItem.id}`, updatedData);
      message.success('Cập nhật trạng thái thanh toán thành công!');
      
      setIsModalOpen(false);
      fetchPayments();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Có lỗi xảy ra khi cập nhật!');
    }
  };

  const columns = [
    { title: 'Mã GD', dataIndex: 'id', width: 80 },
    { title: 'Mã Đơn hàng', dataIndex: 'orderId', render: (text: string) => <strong>#{text}</strong> },
    { 
      title: 'Phương thức', 
      dataIndex: 'paymentMethod', 
      render: (text: string) => <Tag color="blue">{text || 'COD'}</Tag> 
    },
    { 
      title: 'Số tiền', 
      dataIndex: 'amount', 
      render: (amount: number) => <Text type="success" strong>{amount?.toLocaleString('vi-VN')} đ</Text> 
    },
    { 
      title: 'Ngày thanh toán', 
      dataIndex: 'paymentDate', 
      render: (date: string) => date ? new Date(date).toLocaleString('vi-VN') : <Text type="secondary">Chưa xác định</Text> 
    },
    { 
      title: 'Trạng thái', 
      dataIndex: 'status', 
      render: (status: string) => {
        let color = status === 'Completed' ? 'green' : status === 'Pending' ? 'orange' : status === 'Failed' ? 'red' : 'default';
        return <Tag color={color}>{status || 'Pending'}</Tag>;
      }
    },
    {
      title: 'Hành động', width: 150,
      render: (_: any, record: any) => (
        <Button type="primary" icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)}>
          Đổi trạng thái
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Lịch sử Thanh toán</Title>
      <Card bordered={false} style={{ borderRadius: 8 }}>
        <div style={{ marginBottom: 16 }}>
          <Button icon={<ReloadOutlined />} onClick={fetchPayments} loading={loading}>Làm mới</Button>
        </div>
        <Table columns={columns} dataSource={payments} rowKey="id" loading={loading} />
      </Card>

      <Modal
        title="Cập nhật trạng thái giao dịch"
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        okText="Lưu lại"
      >
        <div style={{ marginBottom: 16, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 8 }}>
          <Text>Đang cập nhật thanh toán cho Đơn hàng: <strong style={{ fontSize: 16 }}>#{editingItem?.orderId}</strong></Text>
        </div>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="status" label="Trạng thái giao dịch" rules={[{ required: true, message: 'Vui lòng chọn trạng thái!' }]}>
            <Select>
              <Option value="Pending">Chờ thanh toán (Pending)</Option>
              <Option value="Completed">Đã thu tiền (Completed)</Option>
              <Option value="Failed">Thất bại (Failed)</Option>
              <Option value="Refunded">Đã hoàn tiền (Refunded)</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PaymentList;