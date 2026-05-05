import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Space, message, Typography, Tag, Select, Modal, Descriptions, Divider, Spin } from 'antd';
import { EyeOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../utils/api';

const { Title, Text } = Typography;

const OrderList: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // --- STATE CHO MODAL CHI TIẾT ---
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response: any = await api.get('/api/Orders');
      const data = response.data || response;
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      message.error('Không thể tải danh sách đơn hàng!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: number, newStatus: string, record: any) => {
    try {
      const updatedOrder = { ...record, status: newStatus };
      await api.put(`/api/Orders/${orderId}`, updatedOrder);
      message.success('Cập nhật trạng thái thành công!');
      fetchOrders();
    } catch (error) {
      console.error(error);
      message.error('Lỗi khi cập nhật trạng thái!');
    }
  };

  // --- HÀM MỞ MODAL VÀ LẤY CHI TIẾT ĐƠN HÀNG ---
  const handleViewDetail = async (id: number) => {
    setIsModalVisible(true);
    setDetailLoading(true);
    try {
      // Gọi API lấy chi tiết 1 đơn hàng (bao gồm cả danh sách sản phẩm)
      const response: any = await api.get(`/api/Orders/${id}`);
      setSelectedOrder(response.data || response);
    } catch (error) {
      message.error('Không thể tải chi tiết đơn hàng!');
      setIsModalVisible(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const columns = [
    { title: 'Mã ĐH', dataIndex: 'id', key: 'id', width: 80, render: (id: number) => <strong>#{id}</strong> },
    { 
      title: 'Khách hàng', 
      key: 'user', 
      render: (_: any, record: any) => (
        <span>{record.user?.fullName || 'Khách vãng lai'}</span>
      )
    },
    { title: 'Ngày đặt', dataIndex: 'orderDate', key: 'orderDate', render: (date: string) => new Date(date).toLocaleDateString('vi-VN') },
    { 
      title: 'Tổng tiền', dataIndex: 'totalAmount', key: 'totalAmount',
      render: (amount: number) => <span style={{ color: '#cf1322', fontWeight: 'bold' }}>{amount?.toLocaleString('vi-VN')} đ</span> 
    },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 180,
      render: (record: any) => (
        <Select
          defaultValue={record.status || 'Pending'}
          style={{ width: 140 }}
          onChange={(val) => handleStatusChange(record.id, val, record)}
          options={[
            { value: 'Pending', label: <Tag color="orange">Chờ xử lý</Tag> },
            { value: 'Processing', label: <Tag color="blue">Đang giao</Tag> },
            { value: 'Completed', label: <Tag color="green">Hoàn thành</Tag> },
            { value: 'Cancelled', label: <Tag color="red">Đã hủy</Tag> },
          ]}
        />
      )
    },
    {
      title: 'Hành động', key: 'action', width: 120,
      render: (_: any, record: any) => (
        // Gắn sự kiện click vào nút Chi tiết
        <Button type="primary" ghost icon={<EyeOutlined />} size="small" onClick={() => handleViewDetail(record.id)}>
          Chi tiết
        </Button>
      ),
    },
  ];

  // --- CỘT CHO BẢNG SẢN PHẨM TRONG MODAL CHI TIẾT ---
  const detailItemColumns = [
    {
      title: 'Sản phẩm',
      key: 'product',
      render: (_: any, record: any) => <strong>{record.product?.name || `Sản phẩm ID: ${record.productId}`}</strong>
    },
    {
      title: 'Đơn giá',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      render: (price: number) => <Text>{price?.toLocaleString('vi-VN')} đ</Text>
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      key: 'quantity',
    },
    {
      title: 'Thành tiền',
      key: 'total',
      render: (_: any, record: any) => (
        <Text type="danger" strong>{(record.unitPrice * record.quantity).toLocaleString('vi-VN')} đ</Text>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Quản lý Đơn hàng</Title>
      <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <div style={{ marginBottom: 16 }}>
          <Button icon={<ReloadOutlined />} onClick={fetchOrders} loading={loading}>Làm mới</Button>
        </div>
        <Table columns={columns} dataSource={orders} rowKey="id" loading={loading} />
      </Card>

      {/* MODAL CHI TIẾT ĐƠN HÀNG */}
      <Modal
        title={<Title level={4} style={{ margin: 0 }}>Chi tiết Đơn hàng #{selectedOrder?.id}</Title>}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsModalVisible(false)}>
            Đóng
          </Button>
        ]}
        width={800}
      >
        {detailLoading ? (
          <div style={{ textAlign: 'center', padding: '50px 0' }}>
            <Spin tip="Đang tải dữ liệu..." />
          </div>
        ) : selectedOrder ? (
          <div>
            <Descriptions bordered column={2} size="small" style={{ marginTop: 16 }}>
              <Descriptions.Item label="Khách hàng"><strong>{selectedOrder.user?.fullName || 'N/A'}</strong></Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">{selectedOrder.user?.phone || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label="Ngày đặt hàng">{new Date(selectedOrder.orderDate).toLocaleString('vi-VN')}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={
                  selectedOrder.status === 'Completed' ? 'green' : 
                  selectedOrder.status === 'Cancelled' ? 'red' : 
                  selectedOrder.status === 'Processing' ? 'blue' : 'orange'
                }>
                  {selectedOrder.status}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">Danh sách Sản phẩm</Divider>
            
            <Table 
              columns={detailItemColumns} 
              dataSource={selectedOrder.orderItems || []} 
              rowKey="id" 
              pagination={false}
              bordered
            />

            <div style={{ textAlign: 'right', marginTop: 16 }}>
              <Title level={4}>Tổng cộng: <span style={{ color: '#cf1322' }}>{selectedOrder.totalAmount?.toLocaleString('vi-VN')} đ</span></Title>
            </div>
          </div>
        ) : (
          <p>Không tìm thấy dữ liệu đơn hàng.</p>
        )}
      </Modal>

    </div>
  );
};

export default OrderList;