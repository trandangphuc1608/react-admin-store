import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Space, message, Typography, Tag, Modal, Form, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../utils/api';

const { Title, Text } = Typography;

const InventoryList: React.FC = () => {
  const [inventories, setInventories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchInventories = async () => {
    setLoading(true);
    try {
      const response: any = await api.get('/api/Inventories');
      setInventories(Array.isArray(response) ? response : response.data || []);
    } catch (error) {
      message.error('Không thể tải danh sách tồn kho!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInventories(); }, []);

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingItem(record);
    // Đổ dữ liệu cũ vào form khi bấm sửa
    form.setFieldsValue({
      variantId: record.variantId,
      stockQuantity: record.stockQuantity,
      reservedQuantity: record.reservedQuantity || 0
    });
    setIsModalOpen(true);
  };

  const handleSave = async (values: any) => {
    try {
      if (editingItem) {
        // Cập nhật (Truyền variantId làm khóa chính)
        await api.put(`/api/Inventories/${editingItem.variantId}`, { ...values, variantId: editingItem.variantId });
        message.success('Cập nhật số lượng kho thành công!');
      } else {
        // Thêm mới
        await api.post('/api/Inventories', values);
        message.success('Nhập kho thành công!');
      }
      setIsModalOpen(false);
      fetchInventories();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Có lỗi xảy ra khi lưu dữ liệu!');
    }
  };

  const columns = [
    { 
      title: 'Mã SKU', 
      key: 'sku', 
      render: (_: any, record: any) => <strong>{record.variant?.sku || 'N/A'}</strong> 
    },
    { 
      title: 'Sản phẩm', 
      key: 'productName', 
      render: (_: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Text strong>{record.variant?.product?.name || 'Sản phẩm không xác định'}</Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>Thuộc tính: {record.variant?.attributes || 'Mặc định'}</Text>
        </Space>
      )
    },
    { 
      title: 'Tồn kho thực tế (Stock)', 
      dataIndex: 'stockQuantity', 
      render: (qty: number) => {
        let color = qty > 20 ? 'green' : qty > 5 ? 'orange' : 'red';
        return <Tag color={color}>{qty}</Tag>;
      }
    },
    { 
      title: 'Đang giữ chỗ (Reserved)', 
      dataIndex: 'reservedQuantity',
      render: (qty: number) => <Text type="secondary">{qty || 0}</Text>
    },
    {
      title: 'Có thể bán',
      key: 'available',
      render: (_: any, record: any) => {
        const available = (record.stockQuantity || 0) - (record.reservedQuantity || 0);
        return <Text strong type={available > 0 ? 'success' : 'danger'}>{available}</Text>
      }
    },
    {
      title: 'Hành động', width: 120,
      render: (_: any, record: any) => (
        <Button type="primary" icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)}>
          Kiểm kho
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Quản lý Tồn kho</Title>
      <Card bordered={false} style={{ borderRadius: 8 }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Button icon={<ReloadOutlined />} onClick={fetchInventories} loading={loading}>Làm mới</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Nhập kho mới</Button>
        </div>
        <Table columns={columns} dataSource={inventories} rowKey="variantId" loading={loading} />
      </Card>

      <Modal
        title={editingItem ? "Cập nhật số lượng kho" : "Nhập kho cho Phiên bản mới"}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        okText="Lưu lại"
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item 
            name="variantId" 
            label="Mã Phiên bản (Variant ID)" 
            rules={[{ required: true, message: 'Vui lòng nhập ID phiên bản!' }]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="VD: 1, 2, 3..." disabled={!!editingItem} />
          </Form.Item>
          
          <Form.Item 
            name="stockQuantity" 
            label="Số lượng tồn thực tế" 
            rules={[{ required: true, message: 'Nhập số lượng tồn!' }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} placeholder="Nhập số lượng đang có trong kho..." />
          </Form.Item>

          <Form.Item 
            name="reservedQuantity" 
            label="Số lượng đang giữ chỗ (Tùy chọn)" 
            initialValue={0}
          >
            <InputNumber style={{ width: '100%' }} min={0} placeholder="Số lượng khách đã đặt nhưng chưa giao..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InventoryList;