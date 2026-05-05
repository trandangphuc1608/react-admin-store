import React, { useEffect, useState } from 'react';
import { Layout, Menu, Input, Badge, Button, Space, Typography, Dropdown, Avatar } from 'antd'; 
import { ShoppingCartOutlined, UserOutlined, LogoutOutlined } from '@ant-design/icons';
import { Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../utils/api';
import useCartStore from '../../store/cart';
import useUserStore from '../../store/user'; 

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const ClientLayout: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState<any[]>([]);
  
  const cartCount = useCartStore(state => state.getTotalCount());
  
  // Lấy trạng thái đăng nhập từ Zustand
  const { isAuthenticated, user, logout } = useUserStore();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res: any = await api.get('/api/Categories');
        setCategories(Array.isArray(res) ? res : res.data || []);
      } catch (error) {
        console.error("Lỗi tải danh mục", error);
      }
    };
    fetchCategories();
  }, []);

  const handleSearch = (value: string) => {
    if (value) {
      navigate(`/store?search=${encodeURIComponent(value)}`);
    } else {
      navigate('/store');
    }
  };

  const handleLogout = () => {
    logout(); 
    navigate('/store'); 
  };

  // Menu thả xuống khi khách hàng bấm vào Avatar
  const userMenu = {
    items: [
      {
        key: 'profile',
        label: <strong style={{ color: '#ff4d4f' }}>Xin chào, {user?.name || user?.username || 'Khách hàng'}!</strong>,
        disabled: true,
      },
      // ---> ĐÃ THÊM NÚT ĐƠN HÀNG CỦA TÔI VÀO ĐÂY <---
      {
        key: 'orders',
        label: '📦 Đơn hàng của tôi',
        onClick: () => navigate('/store/orders'),
      },
      // Nếu là Admin đang dạo chơi trang Khách, cho cái nút bấm quay về Dashboard
      ...(user?.role?.includes('Admin') ? [{
        key: 'admin_panel',
        label: '⚙️ Vào trang Quản trị',
        onClick: () => navigate('/dashboard')
      }] : []),
      { type: 'divider' },
      {
        key: 'logout',
        label: 'Đăng xuất',
        icon: <LogoutOutlined />,
        danger: true,
        onClick: handleLogout,
      },
    ]
  };

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <Header style={{ 
        position: 'sticky', top: 0, zIndex: 10, width: '100%', 
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        backgroundColor: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', padding: '0 50px'
      }}>
        {/* Logo */}
        <div style={{ cursor: 'pointer', marginRight: 40 }} onClick={() => navigate('/store')}>
          <Title level={3} style={{ margin: 0, color: '#ff4d4f' }}>PhucStore</Title>
        </div>

        {/* Menu Danh mục động từ API */}
        <Menu 
          theme="light" 
          mode="horizontal" 
          selectedKeys={[searchParams.get('categoryId') || 'all']} 
          style={{ flex: 1, borderBottom: 'none' }}
        >
          <Menu.Item key="all" onClick={() => navigate('/store')}>Tất cả</Menu.Item>
          {categories.map(cat => (
            <Menu.Item key={cat.id.toString()} onClick={() => navigate(`/store?categoryId=${cat.id}`)}>
              {cat.name}
            </Menu.Item>
          ))}
        </Menu>

        <Space size="large">
          <Input.Search 
            placeholder="Tìm sản phẩm..." 
            allowClear
            onSearch={handleSearch}
            defaultValue={searchParams.get('search') || ''}
            style={{ width: 250 }} 
          />
          <Badge count={cartCount} size="small" showZero>
            <Button type="text" icon={<ShoppingCartOutlined style={{ fontSize: 22 }} />} onClick={() => navigate('/store/cart')} />
          </Badge>
          
          {/* ----- LOGIC HIỂN THỊ ĐĂNG NHẬP HOẶC AVATAR ----- */}
          {isAuthenticated ? (
            <Dropdown menu={userMenu} placement="bottomRight" arrow>
              <Button type="text" style={{ padding: '0 8px', height: 'auto' }}>
                <Space>
                  <Avatar size="small" src={user?.avatar} style={{ backgroundColor: '#ff4d4f' }} icon={<UserOutlined />} />
                  <span style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.name || user?.username || 'Tài khoản'}
                  </span>
                </Space>
              </Button>
            </Dropdown>
          ) : (
            <Button type="primary" shape="round" icon={<UserOutlined />} onClick={() => navigate('/auth/login')}>
              Đăng nhập
            </Button>
          )}
        </Space>
      </Header>

      <Content style={{ padding: '32px 50px', maxWidth: 1200, margin: '0 auto', width: '100%', minHeight: 'calc(100vh - 130px)' }}>
        <Outlet />
      </Content>

      <Footer style={{ textAlign: 'center', backgroundColor: '#fff', borderTop: '1px solid #f0f0f0' }}>
        PhucStore Ecommerce ©2026 Created by You
      </Footer>
    </Layout>
  );
};

export default ClientLayout;