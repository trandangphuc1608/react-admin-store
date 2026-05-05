import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Space, message, Typography, Tag, Modal, Form, Input, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../utils/api';

const { Title, Text } = Typography;

const PromotionList: React.FC = () => {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const response: any = await api.get('/api/Promotions');
      setPromotions(Array.isArray(response) ? response : response.data || []);
    } catch (error) {
      message.error('Không thể tải danh sách khuyến mãi!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPromotions(); }, []);

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    // Khởi tạo giá trị mặc định chuẩn với C#
    form.setFieldsValue({ discountPercent: 10, quantity: 100 });
    setIsModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingItem(record);
    // Format lại ngày để chèn vào Input type="date"
    const formatData = {
      ...record,
      endDate: record.endDate ? record.endDate.split('T')[0] : ''
    };
    form.setFieldsValue(formatData);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/Promotions/${id}`);
      message.success('Đã xóa mã khuyến mãi!');
      fetchPromotions();
    } catch (error: any) {
      message.error('Có lỗi xảy ra khi xóa!');
    }
  };

  const handleSave = async (values: any) => {
    try {
      if (editingItem) {
        await api.put(`/api/Promotions/${editingItem.id}`, { ...values, id: editingItem.id });
        message.success('Cập nhật khuyến mãi thành công!');
      } else {
        await api.post('/api/Promotions', values);
        message.success('Tạo mã khuyến mãi thành công!');
      }
      setIsModalOpen(false);
      fetchPromotions();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Có lỗi xảy ra khi lưu!');
    }
  };

  const columns = [
    { 
      title: 'Mã Giảm Giá', 
      dataIndex: 'code', 
      render: (text: string) => <Tag color="magenta" style={{ fontSize: 14, padding: '4px 8px' }}>{text}</Tag> 
    },
    { 
      title: 'Mức giảm (%)', 
      dataIndex: 'discountPercent', // Đã sửa đúng tên biến C#
      render: (val: number) => <Text strong type="danger">-{val || 0}%</Text> 
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity', // Lôi số lượng ra cho dễ quản lý
      render: (val: number) => <Text strong>{val} lượt</Text>
    },
    { 
      title: 'Hạn sử dụng', 
      dataIndex: 'endDate',
      render: (date: string) => (
        <Text type="secondary">{date ? new Date(date).toLocaleDateString('vi-VN') : 'N/A'}</Text>
      )
    },
    { 
      title: 'Trạng thái', 
      key: 'status',
      render: (_: any, record: any) => {
        // Tự động suy luận trạng thái không cần lưu Database
        const isExpired = record.endDate && new Date(record.endDate) < new Date();
        const isOutOfStock = record.quantity <= 0;
        
        if (isExpired) return <Tag color="red">Hết hạn</Tag>;
        if (isOutOfStock) return <Tag color="orange">Hết lượt</Tag>;
        
        return <Tag color="green">Đang chạy</Tag>;
      }
    },
    {
      title: 'Hành động', width: 120,
      render: (_: any, record: any) => (
        <Space>
          <Button type="primary" icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)} />
          <Button danger icon={<DeleteOutlined />} size="small" onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Quản lý Khuyến mãi</Title>
      <Card bordered={false} style={{ borderRadius: 8 }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Button icon={<ReloadOutlined />} onClick={fetchPromotions} loading={loading}>Làm mới</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Tạo mã mới</Button>
        </div>
        <Table columns={columns} dataSource={promotions} rowKey="id" loading={loading} />
      </Card>

      <Modal
        title={editingItem ? "Sửa mã khuyến mãi" : "Tạo mã khuyến mãi mới"}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        okText="Lưu lại"
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="code" label="Mã Voucher (Code)" rules={[{ required: true, message: 'Vui lòng nhập mã!' }]}>
            <Input placeholder="VD: SUMMER2026" style={{ textTransform: 'uppercase' }} />
          </Form.Item>

          <Space style={{ display: 'flex', width: '100%', gap: '16px' }}>
            <Form.Item name="discountPercent" label="Mức giảm giá (%)" rules={[{ required: true, message: 'Nhập % giảm!' }]} style={{ flex: 1 }}>
              <InputNumber style={{ width: '100%' }} min={1} max={100} placeholder="VD: 10, 20" />
            </Form.Item>
            <Form.Item name="quantity" label="Số lượng mã (Lượt)" rules={[{ required: true, message: 'Nhập số lượng!' }]} style={{ flex: 1 }}>
              <InputNumber style={{ width: '100%' }} min={1} placeholder="VD: 100" />
            </Form.Item>
          </Space>

          <Form.Item name="endDate" label="Ngày kết thúc" rules={[{ required: true, message: 'Chọn ngày hết hạn!' }]}>
            <Input type="date" style={{ width: '100%' }} />
          </Form.Item>
          
          <Form.Item name="maxDiscountAmount" label="Giảm tối đa (VNĐ) - Tùy chọn">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="VD: 50000 (Không giới hạn thì để trống)" step={1000} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PromotionList;