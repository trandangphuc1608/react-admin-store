import React, { useEffect, useState } from 'react';
import { Card, Table, Button, message, Typography, Rate, Space, Popconfirm } from 'antd';
import { DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../utils/api';

const { Title, Text } = Typography;

const ReviewList: React.FC = () => {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const response: any = await api.get('/api/Reviews');
      setReviews(Array.isArray(response) ? response : response.data || []);
    } catch (error) {
      message.error('Không thể tải danh sách đánh giá!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); }, []);

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/Reviews/${id}`);
      message.success('Đã xóa bình luận thành công!');
      fetchReviews();
    } catch (error: any) {
      message.error('Có lỗi xảy ra khi xóa đánh giá!');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { 
      title: 'Sản phẩm', 
      key: 'product', 
      render: (_: any, record: any) => (
        <Text strong>#{record.productId} {record.product?.name ? `- ${record.product.name}` : ''}</Text>
      ) 
    },
    { 
      title: 'Khách hàng', 
      key: 'user', 
      render: (_: any, record: any) => <Text>{record.user?.username || `User #${record.userId}`}</Text> 
    },
    { 
      title: 'Đánh giá', 
      dataIndex: 'rating', 
      render: (rating: number) => <Rate disabled defaultValue={rating} style={{ fontSize: 14 }} /> 
    },
    { 
      title: 'Nội dung bình luận', 
      dataIndex: 'comment',
      render: (text: string) => <Text italic>"{text || 'Không có nội dung'}"</Text>
    },
    { 
      title: 'Ngày đăng', 
      dataIndex: 'createdAt', 
      render: (date: string) => date ? new Date(date).toLocaleString('vi-VN') : 'N/A' 
    },
    {
      title: 'Hành động', width: 100,
      render: (_: any, record: any) => (
        <Popconfirm
          title="Xóa đánh giá này?"
          description="Bạn có chắc chắn muốn xóa bình luận này không?"
          onConfirm={() => handleDelete(record.id)}
          okText="Xóa"
          cancelText="Hủy"
        >
          <Button danger icon={<DeleteOutlined />} size="small">Xóa</Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Quản lý Đánh giá</Title>
      <Card bordered={false} style={{ borderRadius: 8 }}>
        <div style={{ marginBottom: 16 }}>
          <Button icon={<ReloadOutlined />} onClick={fetchReviews} loading={loading}>Làm mới</Button>
        </div>
        <Table columns={columns} dataSource={reviews} rowKey="id" loading={loading} />
      </Card>
    </div>
  );
};

export default ReviewList;