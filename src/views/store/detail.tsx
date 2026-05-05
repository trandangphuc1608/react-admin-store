import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Row, Col, Typography, Button, Rate, Tag, InputNumber, Space, Divider, Tabs, message, Spin, Card, Empty, Image } from 'antd';
import { ShoppingCartOutlined, ArrowLeftOutlined, SafetyCertificateOutlined, CarOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../utils/api';
import useCartStore from '../../store/cart';

const { Title, Text, Paragraph } = Typography;

const ProductDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  const addToCart = useCartStore(state => state.addToCart);
  
  // 🔥 Lấy Base URL
  const baseUrl = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchProductDetail = async () => {
      setLoading(true);
      try {
        const res: any = await api.get(`/api/Products/${id}`);
        setProduct(res.data || res);
      } catch (error) {
        message.error("Không thể tải chi tiết sản phẩm!");
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetail();
  }, [id]);

  if (loading) return <div style={{ textAlign: 'center', padding: '100px' }}><Spin size="large" tip="Đang tải sản phẩm..." /></div>;
  if (!product) return <Empty description="Sản phẩm không tồn tại" />;

  const currentStock = product.stockQuantity || 0;
  const isOutOfStock = currentStock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      message.error("Sản phẩm này đã hết hàng!");
      return;
    }

    const itemToCart = { 
        ...product, 
        price: product.price 
    };
      
    for(let i=0; i < quantity; i++) {
        addToCart(itemToCart);
    }
    message.success(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
  };

  return (
    <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: 12 }}>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 24 }}>Quay lại</Button>
      
      <Row gutter={[48, 48]}>
        <Col xs={24} md={10}>
          <div style={{ border: '1px solid #f0f0f0', borderRadius: 12, overflow: 'hidden', backgroundColor: '#f9f9f9' }}>
            {product.imageUrl ? (
              // 🔥 Gắn URL động cho chi tiết sản phẩm
              <Image 
                src={`${baseUrl}${product.imageUrl}`} 
                alt={product.name} 
                style={{ width: '100%', display: 'block', maxHeight: 450, objectFit: 'contain' }} 
                fallback="https://placehold.co/600x600/f5f5f5/ff4d4f?text=No+Image"
              />
            ) : (
              <img 
                src={`https://placehold.co/600x600/f5f5f5/ff4d4f?text=${product.name.replace(/ /g, '+')}`} 
                alt={product.name} 
                style={{ width: '100%', display: 'block' }} 
              />
            )}
          </div>
        </Col>

        <Col xs={24} md={14}>
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <Text type="secondary" strong>{product.brand?.name || 'Chính hãng'}</Text>
            <Title level={2} style={{ margin: 0 }}>{product.name}</Title>
            <Space split={<Divider type="vertical" />}>
              <Space>
                <Rate disabled defaultValue={5} style={{ fontSize: 14 }} />
                <Text type="warning" strong>5.0</Text>
              </Space>
              <Text type="secondary">{product.reviews?.length || 0} Đánh giá</Text>
              <Text type="secondary">Đã bán</Text>
            </Space>
          </Space>

          <div style={{ backgroundColor: '#fafafa', padding: '16px 24px', borderRadius: 8, margin: '24px 0' }}>
            <Title level={2} style={{ color: '#ff4d4f', margin: 0 }}>
              {(product.price || 0).toLocaleString('vi-VN')} đ
            </Title>
          </div>

          <div style={{ marginBottom: 32 }}>
            <Space align="baseline">
              <Text strong>Số lượng:</Text>
              {isOutOfStock ? (
                <Tag color="red">Đã hết hàng</Tag>
              ) : (
                <Text type="secondary">(Còn lại {currentStock} sản phẩm)</Text>
              )}
            </Space>
            
            <div style={{ marginTop: 12 }}>
              <InputNumber 
                min={1} 
                max={currentStock > 0 ? currentStock : 1} 
                value={quantity} 
                onChange={(val) => setQuantity(val || 1)} 
                size="large" 
                disabled={isOutOfStock} 
              />
            </div>
          </div>

          <Space size="middle" style={{ width: '100%' }}>
            <Button 
                type="primary" danger ghost size="large" icon={<ShoppingCartOutlined />} 
                style={{ height: 50, flex: 1 }} onClick={handleAddToCart} disabled={isOutOfStock}
            >
              {isOutOfStock ? 'HẾT HÀNG' : 'Thêm vào giỏ hàng'}
            </Button>
            <Button 
                type="primary" danger size="large" 
                style={{ height: 50, flex: 1 }} onClick={() => { handleAddToCart(); navigate('/store/cart'); }} disabled={isOutOfStock}
            >
              {isOutOfStock ? 'HẾT HÀNG' : 'Mua ngay'}
            </Button>
          </Space>

          <Divider />
          
          <Row gutter={16}>
            <Col span={8}><Space><SafetyCertificateOutlined style={{ color: '#52c41a' }} /> <Text size="small">Bảo hành 12 tháng</Text></Space></Col>
            <Col span={8}><Space><CarOutlined style={{ color: '#1890ff' }} /> <Text size="small">Miễn phí vận chuyển</Text></Space></Col>
            <Col span={8}><Space><ReloadOutlined style={{ color: '#faad14' }} /> <Text size="small">Đổi trả trong 7 ngày</Text></Space></Col>
          </Row>
        </Col>
      </Row>

      <div style={{ marginTop: 64 }}>
        <Tabs defaultActiveKey="1" size="large" items={[
          {
            key: '1', label: 'Mô tả sản phẩm',
            children: <div style={{ padding: '20px 0' }}><Paragraph style={{ fontSize: 16 }}>{product.description || "Đang cập nhật..."}</Paragraph></div>,
          },
          {
            key: '2', label: 'Thông số kỹ thuật',
            children: (
              <Card bordered={false} style={{ backgroundColor: '#fafafa' }}>
                <Row gutter={[0, 16]}>
                    <Col span={6}><Text type="secondary">Thương hiệu</Text></Col><Col span={18}><Text strong>{product.brand?.name || 'N/A'}</Text></Col>
                    <Col span={24}><Divider style={{ margin: '4px 0' }} /></Col>
                    <Col span={6}><Text type="secondary">Danh mục</Text></Col><Col span={18}><Text strong>{product.category?.name || 'N/A'}</Text></Col>
                </Row>
              </Card>
            ),
          }
        ]} />
      </div>
    </div>
  );
};

export default ProductDetail;