import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Space, message, Typography, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../utils/api';
import BrandForm from './BrandForm';

const { Title } = Typography;

interface Brand {
  id: number;
  name: string;
  description?: string;
}

const BrandList: React.FC = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const response: any = await api.get('/api/Brands');
      const data = Array.isArray(response) ? response : response.data || [];
      setBrands(data);
    } catch (error) {
      message.error('Không thể tải danh sách thương hiệu!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleAdd = () => {
    setEditingBrand(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record: Brand) => {
    setEditingBrand(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/Brands/${id}`);
      message.success('Xóa thương hiệu thành công!');
      fetchBrands();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Không thể xóa do đang có sản phẩm thuộc thương hiệu này!');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: 'Tên thương hiệu', dataIndex: 'name', key: 'name', render: (text: string) => <strong style={{ color: '#1677ff' }}>{text}</strong> },
    { title: 'Mô tả', dataIndex: 'description', key: 'description' },
    {
      title: 'Hành động', key: 'action', width: 200,
      render: (_: any, record: Brand) => (
        <Space size="middle">
          <Button type="primary" icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xóa thương hiệu"
            description="Bạn có chắc chắn muốn xóa thương hiệu này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button danger icon={<DeleteOutlined />} size="small">Xóa</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>Quản lý Thương hiệu</Title>
      </div>

      <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Button icon={<ReloadOutlined />} onClick={fetchBrands} loading={loading}>Làm mới</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Thêm thương hiệu</Button>
        </div>

        <Table columns={columns} dataSource={brands} rowKey="id" loading={loading} pagination={{ pageSize: 10 }} />
      </Card>

      <BrandForm 
        open={isModalOpen} 
        onCancel={() => setIsModalOpen(false)} 
        onSuccess={() => { setIsModalOpen(false); fetchBrands(); }}
        editingBrand={editingBrand}
      />
    </div>
  );
};

export default BrandList;