import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Typography, Button, message, Spin, Rate, Empty } from 'antd';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import useCartStore from '../../store/cart';

const { Title, Text } = Typography;
const { Meta } = Card;

const StoreHomePage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate(); 
  
  const addToCart = useCartStore(state => state.addToCart);

  // 🔥 Lấy Base URL từ file .env
  const baseUrl = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response: any = await api.get('/api/Products');
        let data = Array.isArray(response) ? response : response.data || [];
        
        const categoryId = searchParams.get('categoryId');
        const searchQuery = searchParams.get('search');

        if (categoryId) {
          data = data.filter((p: any) => p.categoryId?.toString() === categoryId);
        }
        if (searchQuery) {
          data = data.filter((p: any) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
        }

        setProducts(data);
      } catch (error) {
        message.error('Không thể tải sản phẩm!');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchParams]);

  const handleAddToCart = (product: any) => {
    addToCart(product);
    message.success(`Đã thêm ${product.name} vào giỏ hàng!`);
  };

  return (
    <div>
      {!searchParams.get('search') && !searchParams.get('categoryId') && (
        <div style={{ backgroundColor: '#fffbe6', padding: '40px 20px', borderRadius: 12, marginBottom: 32, textAlign: 'center', border: '1px solid #ffe58f' }}>
          <Title level={2} style={{ color: '#faad14', margin: 0 }}>🔥 MÙA HÈ RỰC RỠ - SALE HẾT CỠ 🔥</Title>
          <Text type="secondary" style={{ fontSize: 16 }}>Nhập mã SUMMER2026 để được giảm giá lên đến 50%</Text>
        </div>
      )}

      <div style={{ marginBottom: 24 }}>
        <Title level={4}>
          {searchParams.get('search') 
            ? `Kết quả tìm kiếm cho: "${searchParams.get('search')}"` 
            : searchParams.get('categoryId') 
              ? 'Sản phẩm theo danh mục' 
              : 'Sản phẩm mới nhất'}
        </Title>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 100 }}><Spin size="large" /></div>
      ) : products.length === 0 ? (
        <Empty description="Không tìm thấy sản phẩm nào!" style={{ marginTop: 50 }} />
      ) : (
        <Row gutter={[24, 24]}>
          {products.map(item => (
            <Col xs={24} sm={12} md={8} lg={6} key={item.id}>
              <Card
                hoverable
                onClick={() => navigate(`/store/product/${item.id}`)}
                style={{ borderRadius: 12, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}
                cover={
                  <div style={{ height: 200, backgroundColor: '#f0f2f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {/* 🔥 THAY ĐỔI TẠI ĐÂY: Xử lý hiển thị ảnh thật từ Database 🔥 */}
                    {item.imageUrl ? (
                      <img 
                        alt={item.name} 
                        src={`${baseUrl}${item.imageUrl}`} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                        onError={(e: any) => {
                          e.target.src = `https://placehold.co/400x400/png?text=Loi+Anh`;
                        }}
                      />
                    ) : (
                      <img 
                        alt={item.name} 
                        src={`https://placehold.co/400x400/png?text=${item.name.replace(/ /g, '+')}`} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                    )}
                  </div>
                }
              >
                <div style={{ flex: 1 }}>
                  <Meta 
                    title={item.name} 
                    description={
                      <div style={{ marginTop: 8 }}>
                        <Title level={5} style={{ color: '#ff4d4f', margin: 0 }}>
                          {item.price ? item.price.toLocaleString('vi-VN') : 'Liên hệ'} đ
                        </Title>
                        <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Rate disabled defaultValue={5} style={{ fontSize: 12 }} />
                        </div>
                      </div>
                    } 
                  />
                </div>
                <Button 
                  type="primary" 
                  block 
                  style={{ marginTop: 16, borderRadius: 8 }}
                  onClick={(e) => {
                    e.stopPropagation(); 
                    navigate(`/store/product/${item.id}`); 
                  }}
                >
                  Xem chi tiết
                </Button>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default StoreHomePage;