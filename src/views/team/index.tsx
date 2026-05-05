import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Avatar, Typography, Tag, Button, Space, Tooltip, message, Skeleton, Modal, Form, Input, Select } from 'antd';
import { MailOutlined, PhoneOutlined, EditOutlined, DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../utils/api';

const { Title, Text } = Typography;
const { Option } = Select;

const TeamPage: React.FC = () => {
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // State quản lý việc đóng/mở khung Thêm nhân viên
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchTeam = async () => {
    setLoading(true);
    try {
      const response: any = await api.get('/api/Users');
      let data = Array.isArray(response) ? response : response.data || [];
      setTeamMembers(data);
    } catch (error) {
      console.error(error);
      message.error('Không thể tải danh sách nhân sự!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  // Hàm xử lý Xóa
  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/Users/${id}`);
      message.success('Đã xóa nhân viên thành công!');
      fetchTeam();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Lỗi khi xóa nhân viên!');
    }
  };

  // Hàm xử lý khi bấm nút "Thêm mới" trên Form
  const handleAddSubmit = async (values: any) => {
    try {
      // Gọi API POST để tạo nhân viên mới
      await api.post('/api/Users', values);
      message.success('Thêm nhân viên mới thành công!');
      
      // Thành công thì đóng Modal, xóa trắng Form và tải lại danh sách
      setIsModalOpen(false);
      form.resetFields();
      fetchTeam();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Tên đăng nhập hoặc Email đã tồn tại!');
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>Danh sách Nhân sự</Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchTeam} loading={loading}>Làm mới</Button>
          {/* Gắn sự kiện click mở Modal vào nút này */}
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>Thêm nhân viên</Button>
        </Space>
      </div>

      <Row gutter={[24, 24]}>
        {loading ? (
          [1, 2, 3, 4].map((item) => (
            <Col xs={24} sm={12} md={8} lg={6} key={item}>
              <Card style={{ borderRadius: 12 }}><Skeleton avatar active paragraph={{ rows: 3 }} /></Card>
            </Col>
          ))
        ) : teamMembers.length === 0 ? (
          <Col span={24} style={{ textAlign: 'center', marginTop: 50 }}>
            <Text type="secondary">Chưa có nhân sự nào trong hệ thống.</Text>
          </Col>
        ) : (
          teamMembers.map(member => (
            <Col xs={24} sm={12} md={8} lg={6} key={member.id}>
              <Card
                hoverable
                style={{ borderRadius: 12, textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                actions={[
                  <Tooltip title="Chỉnh sửa" key="edit"><EditOutlined /></Tooltip>,
                  <Tooltip title="Xóa" key="delete"><DeleteOutlined onClick={() => handleDelete(member.id)} style={{ color: '#ff4d4f' }} /></Tooltip>,
                ]}
              >
                <Avatar size={80} src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.username}`} style={{ marginBottom: 16, backgroundColor: '#f0f2f5' }} />
                <Title level={5} style={{ margin: 0 }}>{member.username}</Title>
                <Text type="secondary">{member.role === 'Admin' ? 'Quản trị viên' : 'Nhân viên'}</Text>
                <div style={{ marginTop: 16, marginBottom: 16 }}>
                  <Tag color={member.role === 'Admin' ? 'red' : 'green'}>Đang hoạt động</Tag>
                </div>
                <div style={{ textAlign: 'left', backgroundColor: '#fafafa', padding: 12, borderRadius: 8 }}>
                  <Space direction="vertical" size="small" style={{ width: '100%' }}>
                    <Text><MailOutlined style={{ marginRight: 8 }} /> {member.email || 'Chưa cập nhật'}</Text>
                    <Text><PhoneOutlined style={{ marginRight: 8 }} /> Chưa cập nhật</Text>
                  </Space>
                </div>
              </Card>
            </Col>
          ))
        )}
      </Row>

      {/* KHUNG POP-UP THÊM NHÂN VIÊN MỚI */}
      <Modal
        title="Thêm nhân sự mới"
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields(); // Hủy thì xóa trắng form
        }}
        okText="Lưu lại"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleAddSubmit}>
          <Form.Item name="username" label="Tên đăng nhập" rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}>
            <Input placeholder="VD: nguyenvana" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, message: 'Vui lòng nhập email!' }, { type: 'email', message: 'Email không hợp lệ!' }]}>
            <Input placeholder="VD: admin@gmail.com" />
          </Form.Item>
          <Form.Item name="passwordHash" label="Mật khẩu" rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}>
            <Input.Password placeholder="Nhập mật khẩu..." />
          </Form.Item>
          <Form.Item name="role" label="Vai trò" initialValue="Admin" rules={[{ required: true, message: 'Vui lòng chọn vai trò!' }]}>
            <Select>
              <Option value="Admin">Quản trị viên (Admin)</Option>
              <Option value="User">Nhân viên thông thường (User)</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TeamPage;