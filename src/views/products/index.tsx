import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Space, message, Tag, Typography, Popconfirm, Image } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined, PictureOutlined } from '@ant-design/icons';
import api from '../../utils/api';
import ProductForm from './ProductForm';

const { Title } = Typography;

interface Product {
  id: number;
  name: string;
  price: number;
  categoryId?: number;
  brandId?: number;
  category?: { id: number, name: string }; 
  brand?: { id: number, name: string };
  stockQuantity: number;
  imageUrl?: string; 
}

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response: any = await api.get('/api/Products');
      const data = Array.isArray(response) ? response : response.data || [];
      setProducts(data);
    } catch (error) {
      message.error('Không thể tải danh sách sản phẩm!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAdd = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleEdit = async (record: Product) => {
    try {
      const res: any = await api.get(`/api/Products/${record.id}`);
      const fullProductDetail = res.data || res;
      setEditingProduct(fullProductDetail);
      setIsModalOpen(true);
    } catch (error) {
      message.error('Không thể lấy chi tiết sản phẩm để sửa!');
    }
  };

  const handleFormSuccess = () => {
    setIsModalOpen(false);
    fetchProducts();
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/Products/${id}`);
      message.success('Xóa sản phẩm thành công!');
      fetchProducts();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Lỗi khi xóa sản phẩm!');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    {
      title: 'Ảnh',
      dataIndex: 'imageUrl',
      key: 'imageUrl',
      width: 80,
      render: (url: string) => {
        // 🔥 Lấy URL động
        const baseUrl = import.meta.env.VITE_API_BASE_URL;
        return url ? (
          <Image 
            src={`${baseUrl}${url}`} 
            alt="product" 
            width={50} 
            height={50}
            style={{ objectFit: 'cover', borderRadius: 8 }}
            fallback="https://placehold.co/100x100?text=No+Image"
          />
        ) : (
          <div style={{ width: 50, height: 50, backgroundColor: '#f5f5f5', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PictureOutlined style={{ fontSize: 20, color: '#bfbfbf' }} />
          </div>
        )
      }
    },
    { title: 'Tên sản phẩm', dataIndex: 'name', key: 'name', render: (text: string) => <strong>{text}</strong> },
    {
      title: 'Danh mục',
      key: 'category',
      render: (record: Product) => (
        <Tag color="cyan">{record.category?.name || `ID: ${record.categoryId}` || '---'}</Tag>
      )
    },
    {
      title: 'Thương hiệu',
      key: 'brand',
      render: (record: Product) => (
        <Tag color="blue">{record.brand?.name || `ID: ${record.brandId}` || '---'}</Tag>
      )
    },
    {
      title: 'Giá bán', dataIndex: 'price', key: 'price',
      render: (price: number) => (
        <span style={{ color: '#cf1322', fontWeight: 'bold' }}>
          {price ? price.toLocaleString('vi-VN') + ' đ' : '0 đ'}
        </span>
      ),
    },
    {
      title: 'Tồn kho',
      dataIndex: 'stockQuantity', 
      key: 'stockQuantity',
      render: (stock: number) => (
        <Tag color={stock > 0 ? 'green' : 'red'} style={{ fontWeight: 'bold' }}>
          {stock > 0 ? `${stock} sản phẩm` : 'Hết hàng'}
        </Tag>
      )
    },
    {
      title: 'Hành động', key: 'action', width: 180,
      render: (_: any, record: Product) => (
        <Space size="middle">
          <Button type="primary" icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)}>Sửa</Button>
          <Popconfirm
            title="Xóa sản phẩm"
            description="Bạn có chắc chắn muốn xóa?"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}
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
        <Title level={3} style={{ margin: 0 }}>Quản lý Sản phẩm</Title>
      </div>

      <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Button icon={<ReloadOutlined />} onClick={fetchProducts} loading={loading}>Làm mới</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Thêm sản phẩm</Button>
        </div>

        <Table columns={columns} dataSource={products} rowKey="id" loading={loading} pagination={{ pageSize: 10 }} />
      </Card>

      <ProductForm 
        open={isModalOpen} 
        onCancel={() => setIsModalOpen(false)} 
        onSuccess={handleFormSuccess}
        editingProduct={editingProduct}
      />
    </div>
  );
};

export default ProductList;