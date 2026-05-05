import React, { useState } from 'react';
import { Row, Col, Typography, Button, Table, Space, InputNumber, Divider, Card, Form, Input, Radio, message, Result } from 'antd';
import { DeleteOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import useCartStore from '../../store/cart';
import useUserStore from '../../store/user'; 

const { Title, Text } = Typography;

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [form] = Form.useForm();

  // --- STATE CHO VOUCHER ---
  const [promoCode, setPromoCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [loadingPromo, setLoadingPromo] = useState(false);

  // --- HÀM XỬ LÝ KIỂM TRA MÃ GIẢM GIÁ ---
  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      message.warning('Vui lòng nhập mã giảm giá!');
      return;
    }
    setLoadingPromo(true);
    try {
      const response: any = await api.get(`/api/Promotions/check/${promoCode}`);
      const promoData = response.data || response;
      
      const subTotal = getTotalPrice(); 
      let discount = (subTotal * promoData.discountPercent) / 100;
      
      if (promoData.maxDiscountAmount && discount > promoData.maxDiscountAmount) {
        discount = promoData.maxDiscountAmount;
      }

      setDiscountAmount(discount);
      message.success(`Áp dụng mã thành công! Giảm ${discount.toLocaleString('vi-VN')}đ`);
    } catch (error: any) {
      setDiscountAmount(0);
      message.error(error.response?.data?.message || 'Mã giảm giá không hợp lệ!');
    } finally {
      setLoadingPromo(false);
    }
  };

  // --- HÀM TÍNH TỔNG TIỀN CUỐI CÙNG ---
  const getFinalPrice = () => {
    const final = getTotalPrice() - discountAmount;
    return final > 0 ? final : 0;
  };

  // MÀN HÌNH CHÚC MỪNG
  if (isSuccess) {
    return (
      <Result
        status="success"
        title="Đặt hàng thành công!"
        subTitle="Cảm ơn bạn đã mua sắm tại PhucStore. Hệ thống đã cập nhật tồn kho sản phẩm."
        extra={[
          <Button type="primary" key="home" onClick={() => navigate('/store')}>Tiếp tục mua sắm</Button>
        ]}
      />
    );
  }

  // GIỎ HÀNG TRỐNG
  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <Title level={3}>Giỏ hàng của bạn đang trống</Title>
        <Button type="primary" size="large" onClick={() => navigate('/store')} style={{ marginTop: 20 }}>
          Quay lại cửa hàng
        </Button>
      </div>
    );
  }

  const handleCheckout = async (values: any) => {
    setLoading(true);
    try {
      const currentUserId = useUserStore.getState().user?.id;

      if (!currentUserId) {
        message.error("Vui lòng đăng nhập để đặt hàng!");
        navigate('/auth/login');
        return;
      }

      // 🔥 CHỈNH SỬA: Đưa productId vào thay thế cho variantId
      const orderPayload = {
        userId: currentUserId, 
        totalAmount: getFinalPrice(),
        status: "Pending",
        orderItems: items.map((item: any) => ({
          productId: item.product.id, // Lấy ID trực tiếp từ sản phẩm
          quantity: item.quantity,
          unitPrice: item.product.price
        }))
      };

      const response: any = await api.post('/api/Orders', orderPayload);
      const newOrder = response.data || response; 

      const paymentPayload = {
        orderId: newOrder.id,
        paymentMethod: values.paymentMethod, 
        amount: getFinalPrice(), // Sử dụng số tiền cuối cùng sau giảm giá
        status: "Pending" 
      };

      const payRes: any = await api.post('/api/Payments', paymentPayload);
      const paymentResult = payRes.data || payRes;

      if (values.paymentMethod === 'VNPAY' && paymentResult.url) {
        window.location.href = paymentResult.url; 
        return; 
      }

      message.success('Đặt hàng thành công!');
      clearCart(); 
      setIsSuccess(true);
    } catch (error: any) {
      console.error("LỖI ĐẶT HÀNG:", error.response?.data);
      message.error(error.response?.data?.message || 'Lỗi khi đặt hàng, vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Sản phẩm',
      key: 'product',
      render: (_: any, record: any) => (
        <Space>
          <img src={`https://placehold.co/60x60/f0f2f5/ff4d4f?text=${record.product.name.charAt(0)}`} alt={record.product.name} style={{ borderRadius: 8 }} />
          <Text strong>{record.product.name}</Text>
        </Space>
      )
    },
    {
      title: 'Đơn giá',
      dataIndex: ['product', 'price'],
      render: (price: number) => <Text>{price.toLocaleString('vi-VN')} đ</Text>
    },
    {
      title: 'Số lượng',
      key: 'quantity',
      render: (_: any, record: any) => (
        <InputNumber 
          min={1} 
          value={record.quantity} 
          onChange={(val) => updateQuantity(record.product.id, val || 1)} 
        />
      )
    },
    {
      title: 'Thành tiền',
      key: 'total',
      render: (_: any, record: any) => (
        <Text type="danger" strong>{(record.product.price * record.quantity).toLocaleString('vi-VN')} đ</Text>
      )
    },
    {
      title: '',
      key: 'action',
      render: (_: any, record: any) => (
        <Button danger type="text" icon={<DeleteOutlined />} onClick={() => removeItem(record.product.id)} />
      )
    }
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>
      <Title level={2} style={{ marginBottom: 32 }}>Giỏ hàng của bạn</Title>
      
      <Row gutter={[32, 32]}>
        <Col xs={24} lg={15}>
          <Table 
            columns={columns} 
            dataSource={items} 
            rowKey={(record) => record.product.id} 
            pagination={false} 
            style={{ backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' }}
          />
        </Col>

        <Col xs={24} lg={9}>
          <Card style={{ borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            <Title level={4}>Xác nhận thanh toán</Title>
            <Divider />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text>Tạm tính:</Text>
              <Text strong>{getTotalPrice().toLocaleString('vi-VN')} đ</Text>
            </div>
            
            <div style={{ marginTop: 16, marginBottom: 16, padding: '12px', backgroundColor: '#f9f9f9', borderRadius: 8, border: '1px dashed #d9d9d9' }}>
              <Space.Compact style={{ width: '100%' }}>
                <Input 
                  placeholder="Mã giảm giá" 
                  value={promoCode} 
                  onChange={(e) => setPromoCode(e.target.value)} 
                  disabled={discountAmount > 0} 
                />
                {discountAmount > 0 ? (
                  <Button danger onClick={() => { setDiscountAmount(0); setPromoCode(''); }}>Hủy</Button>
                ) : (
                  <Button type="primary" loading={loadingPromo} onClick={handleApplyPromo}>Áp dụng</Button>
                )}
              </Space.Compact>

              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#52c41a', marginTop: 12 }}>
                  <Text strong>Giảm giá:</Text>
                  <Text strong>- {discountAmount.toLocaleString('vi-VN')} đ</Text>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
              <Text strong style={{ fontSize: 18 }}>Tổng tiền:</Text>
              <Title level={3} style={{ color: '#ff4d4f', margin: 0 }}>{getFinalPrice().toLocaleString('vi-VN')} đ</Title>
            </div>

            <Form form={form} layout="vertical" onFinish={handleCheckout}>
              <Form.Item name="fullName" label="Họ và Tên" rules={[{ required: true, message: 'Nhập tên người nhận!' }]}>
                <Input placeholder="Nguyễn Văn A" />
              </Form.Item>
              <Form.Item name="phone" label="Số điện thoại" rules={[{ required: true, message: 'Nhập số điện thoại!' }]}>
                <Input placeholder="09xxxxxxx" />
              </Form.Item>
              <Form.Item name="address" label="Địa chỉ" rules={[{ required: true, message: 'Nhập địa chỉ!' }]}>
                <Input.TextArea rows={2} placeholder="Số nhà, tên đường..." />
              </Form.Item>
              
              <Form.Item name="paymentMethod" label="Thanh toán" initialValue="COD">
                <Radio.Group style={{ width: '100%' }}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Radio value="COD" className="payment-radio">
                      <Space>
                        <img src="https://cdn-icons-png.flaticon.com/512/2800/2800151.png" width={20} alt="cod" />
                        Tiền mặt (COD)
                      </Space>
                    </Radio>
                    <Radio value="VNPAY" className="payment-radio">
                      <Space>
                        <img src="https://vinadesign.vn/uploads/images/2023/05/vnpay-logo.png" width={50} alt="vnpay" />
                        Ví VNPAY
                      </Space>
                    </Radio>
                  </Space>
                </Radio.Group>
              </Form.Item>

              <Button 
                type="primary" 
                danger 
                size="large" 
                block 
                htmlType="submit" 
                icon={<CheckCircleOutlined />} 
                loading={loading} 
                style={{ height: 50, borderRadius: 8, marginTop: 16 }}
              >
                ĐẶT HÀNG NGAY
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
      
      <style>{`
        .payment-radio {
          width: 100%;
          padding: 10px;
          border: 1px solid #f0f0f0;
          border-radius: 8px;
          margin-bottom: 8px;
          transition: all 0.3s;
        }
        .payment-radio:hover {
          background-color: #fafafa;
        }
      `}</style>
    </div>
  );
};

export default CartPage;