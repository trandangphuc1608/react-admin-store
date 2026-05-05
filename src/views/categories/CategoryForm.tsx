import React, { useEffect } from 'react';
import { Modal, Form, Input, message } from 'antd';
import api from '../../utils/api';

interface CategoryFormProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  editingCategory: any | null;
}

const CategoryForm: React.FC<CategoryFormProps> = ({ open, onCancel, onSuccess, editingCategory }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = React.useState(false);

  useEffect(() => {
    if (open) {
      if (editingCategory) {
        form.setFieldsValue(editingCategory);
      } else {
        form.resetFields();
      }
    }
  }, [open, editingCategory, form]);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      if (editingCategory) {
        // GỌI API SỬA (PUT)
        const updatePayload = {
          ...values,
          id: editingCategory.id
        };
        await api.put(`/api/Categories/${editingCategory.id}`, updatePayload);
        message.success('Cập nhật danh mục thành công!');
      } else {
        // GỌI API THÊM MỚI (POST)
        await api.post('/api/Categories', values);
        message.success('Thêm danh mục mới thành công!');
      }
      
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={editingCategory ? 'Sửa danh mục' : 'Thêm danh mục mới'}
      open={open}
      onOk={() => form.submit()}
      onCancel={onCancel}
      confirmLoading={loading}
      okText="Lưu lại"
      cancelText="Hủy"
    >
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="name"
          label="Tên danh mục"
          rules={[{ required: true, message: 'Vui lòng nhập tên danh mục!' }]}
        >
          <Input placeholder="VD: Điện thoại di động, Laptop..." />
        </Form.Item>

        <Form.Item
          name="description"
          label="Mô tả"
        >
          <Input.TextArea rows={4} placeholder="Nhập mô tả cho danh mục này..." />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CategoryForm;