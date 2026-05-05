import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Space, message, Typography, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../utils/api';
import CategoryForm from './CategoryForm';

const { Title } = Typography;

interface Category {
  id: number;
  name: string;
  description?: string;
}

const CategoryList: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response: any = await api.get('/api/Categories');
      const data = Array.isArray(response) ? response : response.data || [];
      setCategories(data);
    } catch (error) {
      message.error('Không thể tải danh sách danh mục!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record: Category) => {
    setEditingCategory(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/Categories/${id}`);
      message.success('Xóa danh mục thành công!');
      fetchCategories();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Không thể xóa danh mục này (có thể do đang có sản phẩm thuộc danh mục)!');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: 'Tên danh mục', dataIndex: 'name', key: 'name', render: (text: string) => <strong>{text}</strong> },
    { title: 'Mô tả', dataIndex: 'description', key: 'description' },
    {
      title: 'Hành động', key: 'action', width: 200,
      render: (_: any, record: Category) => (
        <Space size="middle">
          <Button type="primary" icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xóa danh mục"
            description="Bạn có chắc chắn muốn xóa? Tất cả sản phẩm thuộc danh mục này có thể bị ảnh hưởng."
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
        <Title level={3} style={{ margin: 0 }}>Quản lý Danh mục</Title>
      </div>

      <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Button icon={<ReloadOutlined />} onClick={fetchCategories} loading={loading}>Làm mới</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Thêm danh mục</Button>
        </div>

        <Table columns={columns} dataSource={categories} rowKey="id" loading={loading} pagination={{ pageSize: 10 }} />
      </Card>

      <CategoryForm 
        open={isModalOpen} 
        onCancel={() => setIsModalOpen(false)} 
        onSuccess={() => { setIsModalOpen(false); fetchCategories(); }}
        editingCategory={editingCategory}
      />
    </div>
  );
};

export default CategoryList;