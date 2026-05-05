import React, { useEffect } from 'react';
import { Modal, Form, Input, message } from 'antd';
import api from '../../utils/api';

interface BrandFormProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  editingBrand: any | null;
}

const BrandForm: React.FC<BrandFormProps> = ({ open, onCancel, onSuccess, editingBrand }) => {
  const [form] = Form.useForm();
  const [loading, ReactSetLoading] = React.useState(false);

  useEffect(() => {
    if (open) {
      if (editingBrand) {
        form.setFieldsValue(editingBrand);
      } else {
        form.resetFields();
      }
    }
  }, [open, editingBrand, form]);

  const onFinish = async (values: any) => {
    ReactSetLoading(true);
    try {
      if (editingBrand) {
        // GỌI API SỬA (PUT)
        const updatePayload = {
          ...values,
          id: editingBrand.id
        };
        await api.put(`/api/Brands/${editingBrand.id}`, updatePayload);
        message.success('Cập nhật thương hiệu thành công!');
      } else {
        // GỌI API THÊM MỚI (POST)
        await api.post('/api/Brands', values);
        message.success('Thêm thương hiệu mới thành công!');
      }
      
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!';
      message.error(errorMessage);
    } finally {
      ReactSetLoading(false);
    }
  };

  return (
    <Modal
      title={editingBrand ? 'Sửa thương hiệu' : 'Thêm thương hiệu mới'}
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
          label="Tên thương hiệu"
          rules={[{ required: true, message: 'Vui lòng nhập tên thương hiệu!' }]}
        >
          <Input placeholder="VD: Apple, Samsung, Sony..." />
        </Form.Item>

        <Form.Item
          name="description"
          label="Mô tả"
        >
          <Input.TextArea rows={4} placeholder="Nhập mô tả hoặc xuất xứ thương hiệu..." />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default BrandForm;