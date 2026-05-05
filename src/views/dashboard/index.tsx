import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Typography, Table, Tag, Space, message } from 'antd';
import { 
  DollarCircleOutlined, 
  ShoppingCartOutlined, 
  UserOutlined, 
  AppstoreOutlined,
  ArrowUpOutlined
} from '@ant-design/icons';
import api from '../../utils/api';

const { Title, Text } = Typography;

const DashboardPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalProducts: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Tung chiêu "Promise.all" để gọi 3 API cùng một lúc cho tốc độ bàn thờ
      const [ordersRes, usersRes, productsRes] = await Promise.all([
        api.get('/api/Orders').catch(() => ({ data: [] })),
        api.get('/api/Users').catch(() => ({ data: [] })),
        api.get('/api/Products').catch(() => ({ data: [] }))
      ]);

      const orders = ordersRes.data || ordersRes;
      const users = usersRes.data || usersRes;
      const products = productsRes.data || productsRes;

      // Tính tổng doanh thu (Chỉ tính những đơn không bị Hủy)
      const validOrders = Array.isArray(orders) ? orders : [];
      const revenue = validOrders
        .filter((o: any) => o.status !== 'Cancelled')
        .reduce((sum: number, order: any) => sum + (order.totalAmount || 0), 0);

      setStats({
        totalRevenue: revenue,
        totalOrders: validOrders.length,
        totalUsers: Array.isArray(users) ? users.length : 0,
        totalProducts: Array.isArray(products) ? products.length : 0,
      });

      // Lấy 5 đơn hàng mới nhất cho bảng Tóm tắt
      const sortedOrders = [...validOrders].sort((a: any, b: any) => 
        new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
      );
      setRecentOrders(sortedOrders.slice(0, 5));

    } catch (error) {
      console.error(error);
      message.error('Lỗi khi tải dữ liệu thống kê!');
    } finally {
      setLoading(false);
    }
  };

  // Cấu hình bảng Đơn hàng gần đây
  const columns = [
    { title: 'Mã ĐH', dataIndex: 'id', key: 'id', render: (id: number) => <Text strong>#{id}</Text> },
    { 
      title: 'Khách hàng', 
      key: 'user', 
      render: (_: any, record: any) => <Text>{record.user?.fullName || 'Khách vãng lai'}</Text> 
    },
    { 
      title: 'Tổng tiền', 
      dataIndex: 'totalAmount', 
      key: 'totalAmount', 
      render: (amount: number) => <Text type="danger" strong>{amount?.toLocaleString('vi-VN')} đ</Text> 
    },
    {
      title: 'Trạng thái',
      key: 'status',
      render: (_: any, record: any) => {
        let color = 'blue';
        if (record.status === 'Processing') color = 'orange';
        if (record.status === 'Shipping') color = 'cyan';
        if (record.status === 'Completed') color = 'green';
        if (record.status === 'Cancelled') color = 'red';
        return <Tag color={color}>{record.status?.toUpperCase() || 'PENDING'}</Tag>;
      },
    },
    { 
      title: 'Ngày đặt', 
      dataIndex: 'orderDate', 
      key: 'orderDate', 
      render: (date: string) => <Text type="secondary">{new Date(date).toLocaleString('vi-VN')}</Text> 
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Title level={3} style={{ marginBottom: 24 }}>🚀 Tổng quan Kinh doanh</Title>

      {/* 4 THẺ THỐNG KÊ (CARDS) */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Statistic
              title={<Text type="secondary" style={{ fontSize: 16 }}>Tổng Doanh Thu</Text>}
              value={stats.totalRevenue}
              precision={0}
              valueStyle={{ color: '#cf1322', fontWeight: 'bold' }}
              prefix={<DollarCircleOutlined />}
              suffix="đ"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Statistic
              title={<Text type="secondary" style={{ fontSize: 16 }}>Tổng Đơn Hàng</Text>}
              value={stats.totalOrders}
              valueStyle={{ color: '#fa8c16', fontWeight: 'bold' }}
              prefix={<ShoppingCartOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Statistic
              title={<Text type="secondary" style={{ fontSize: 16 }}>Khách Hàng</Text>}
              value={stats.totalUsers}
              valueStyle={{ color: '#1890ff', fontWeight: 'bold' }}
              prefix={<UserOutlined />}
              suffix={
                <Space style={{ fontSize: 12, color: '#52c41a', marginLeft: 8 }}>
                  <ArrowUpOutlined />
                </Space>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Statistic
              title={<Text type="secondary" style={{ fontSize: 16 }}>Sản Phẩm</Text>}
              value={stats.totalProducts}
              valueStyle={{ color: '#52c41a', fontWeight: 'bold' }}
              prefix={<AppstoreOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* BẢNG ĐƠN HÀNG MỚI NHẤT */}
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card 
            title="🛒 Đơn hàng mới nhất" 
            bordered={false} 
            style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
          >
            <Table 
              columns={columns} 
              dataSource={recentOrders} 
              rowKey="id" 
              pagination={false}
              loading={loading}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card 
            title="💡 Mẹo Quản trị" 
            bordered={false} 
            style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', height: '100%' }}
          >
            <Typography.Paragraph>
              <ul>
                <li><Text strong>Doanh thu</Text> được tính dựa trên tổng các đơn hàng không bị hủy.</li>
                <li>Hãy cập nhật trạng thái đơn hàng thường xuyên ở mục <Text strong>Quản lý Đơn hàng</Text> để khách hàng theo dõi.</li>
                <li>Để thêm sản phẩm mới, truy cập mục <Text strong>Sản phẩm</Text> ở menu bên trái.</li>
              </ul>
            </Typography.Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;