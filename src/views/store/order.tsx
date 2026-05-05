import React, { useEffect, useState } from 'react';
import { Card, Typography, Tag, message, Button, Empty, Space, Divider, List } from 'antd';
import { ShoppingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import useUserStore from '../../store/user';

const { Title, Text } = Typography;

const ClientOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  // Lấy ID của khách hàng đang đăng nhập
  const currentUser = useUserStore((state) => state.user);

  useEffect(() => {
    if (currentUser?.id) {
      fetchMyOrders();
    }
  }, [currentUser]);

  const fetchMyOrders = async () => {
    setLoading(true);
    try {
      // Gọi API lấy toàn bộ đơn hàng
      const response: any = await api.get('/api/Orders');
      const allOrders = response.data || response;
      
      // LỌC RA: Chỉ lấy những đơn hàng của đúng user đang đăng nhập
      const myOrders = allOrders.filter((order: any) => order.userId === currentUser?.id);
      
      // Sắp xếp đơn mới nhất lên đầu
      myOrders.sort((a: any, b: any) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
      
      setOrders(myOrders);
    } catch (error) {
      console.error(error);
      message.error('Không thể tải lịch sử đơn hàng!');
    } finally {
      setLoading(false);
    }
  };

  // Hàm tô màu trạng thái cho đẹp
  const getStatusTag = (status: string) => {
    switch (status) {
      case 'Pending': return <Tag color="orange" style={{ margin: 0, padding: '4px 12px', fontSize: 14 }}>Chờ xử lý</Tag>;
      case 'Processing': return <Tag color="blue" style={{ margin: 0, padding: '4px 12px', fontSize: 14 }}>Đang chuẩn bị hàng</Tag>;
      case 'Shipping': return <Tag color="cyan" style={{ margin: 0, padding: '4px 12px', fontSize: 14 }}>Đang giao hàng</Tag>;
      case 'Completed': return <Tag color="green" style={{ margin: 0, padding: '4px 12px', fontSize: 14 }}>Đã giao thành công</Tag>;
      case 'Cancelled': return <Tag color="red" style={{ margin: 0, padding: '4px 12px', fontSize: 14 }}>Đã hủy</Tag>;
      default: return <Tag color="default">{status}</Tag>;
    }
  };

  if (!currentUser) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <Title level={4}>Vui lòng đăng nhập để xem đơn hàng của bạn</Title>
        <Button type="primary" onClick={() => navigate('/auth/login')}>Đăng nhập ngay</Button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 20px' }}>
      <Title level={2} style={{ marginBottom: 32 }}>
        <ShoppingOutlined style={{ marginRight: 12 }} />
        Đơn hàng của tôi
      </Title>

      {orders.length === 0 && !loading ? (
        <Empty 
          description="Bạn chưa có đơn hàng nào" 
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Button type="primary" onClick={() => navigate('/store')}>Đi mua sắm ngay</Button>
        </Empty>
      ) : (
        <List
          loading={loading}
          dataSource={orders}
          renderItem={(order: any) => (
            <Card 
              key={order.id} 
              style={{ marginBottom: 16, borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
              bodyStyle={{ padding: 20 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <Space>
                  <Text strong style={{ fontSize: 16 }}>Mã đơn: #{order.id}</Text>
                  <Divider type="vertical" />
                  <Text type="secondary">{new Date(order.orderDate).toLocaleString('vi-VN')}</Text>
                </Space>
                {getStatusTag(order.status)}
              </div>

              <Divider style={{ margin: '12px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text type="secondary">Số lượng sản phẩm: {order.orderItems?.length || 0}</Text>
                <Space size="large">
                  <Text style={{ fontSize: 16 }}>Tổng tiền:</Text>
                  <Text type="danger" strong style={{ fontSize: 20 }}>
                    {order.totalAmount?.toLocaleString('vi-VN')} đ
                  </Text>
                </Space>
              </div>

              {/* NÚT THANH TOÁN LẠI (Chỉ hiện nếu đơn Pending) */}
              {order.status === 'Pending' && (
                <div style={{ marginTop: 16, textAlign: 'right' }}>
                  <Button type="primary" danger onClick={() => message.info('Tính năng gọi lại VNPAY đang cập nhật!')}>
                    Thanh toán lại
                  </Button>
                </div>
              )}
            </Card>
          )}
        />
      )}
    </div>
  );
};

export default ClientOrdersPage;