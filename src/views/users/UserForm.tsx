import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Select, message } from 'antd';
import api from '../../utils/api';

const { Option } = Select;

interface UserFormProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ open, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await api.post('/api/Users', values);
      message.success('Thêm người dùng mới thành công!');
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      const errMsg = error.response?.data?.message || 'Có lỗi xảy ra!';
      message.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Thêm người dùng mới"
      open={open}
      onOk={() => form.submit()}
      onCancel={onCancel}
      confirmLoading={loading}
      okText="Tạo tài khoản"
      cancelText="Hủy"
    >
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="username"
          label="Tên đăng nhập"
          rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}
        >
          <Input placeholder="VD: nguyenvan_a" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Địa chỉ Email"
          rules={[
            { required: true, message: 'Vui lòng nhập Email!' },
            { type: 'email', message: 'Email không hợp lệ!' }
          ]}
        >
          <Input placeholder="VD: admin@gmail.com" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Mật khẩu"
          rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }, { min: 6, message: 'Mật khẩu ít nhất 6 ký tự!' }]}
        >
          <Input.Password placeholder="Nhập mật khẩu" />
        </Form.Item>

        <Form.Item
          name="role"
          label="Vai trò (Quyền hạn)"
          rules={[{ required: true, message: 'Vui lòng chọn vai trò!' }]}
          initialValue="User"
        >
          <Select>
            <Option value="Admin">Quản trị viên (Admin)</Option>
            <Option value="User">Khách hàng / Nhân viên (User)</Option>
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default UserForm;