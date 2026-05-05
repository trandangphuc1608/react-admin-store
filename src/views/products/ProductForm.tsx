import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, InputNumber, Select, message, Space, Upload, Button, Spin, Row, Col } from 'antd';
import { PlusOutlined, LoadingOutlined } from '@ant-design/icons';
import type { UploadChangeParam } from 'antd/es/upload';
import type { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';
import api from '../../utils/api';

const { Option } = Select;

interface ProductFormProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  editingProduct: any | null;
}

const getBase64 = (img: RcFile, callback: (url: string) => void) => {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result as string));
  reader.readAsDataURL(img);
};

const beforeUpload = (file: RcFile) => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp';
  if (!isJpgOrPng) {
    message.error('Bạn chỉ có thể upload file ảnh JPG/PNG/WEBP!');
  }
  const isLt2M = file.size / 1024 / 1024 < 2; 
  if (!isLt2M) {
    message.error('Ảnh phải nhỏ hơn 2MB!');
  }
  return isJpgOrPng && isLt2M;
};

const ProductForm: React.FC<ProductFormProps> = ({ open, onCancel, onSuccess, editingProduct }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);

  const [loadingImage, setLoadingImage] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>(); 
  const [previewUrl, setPreviewUrl] = useState<string>(); 

  // 🔥 Lấy Base URL từ file .env
  const baseUrl = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [catRes, brandRes]: any = await Promise.all([
          api.get('/api/Categories'),
          api.get('/api/Brands')
        ]);
        setCategories(Array.isArray(catRes) ? catRes : catRes.data || []);
        setBrands(Array.isArray(brandRes) ? brandRes : brandRes.data || []);
      } catch (error) {
        message.error("Lỗi khi tải danh mục / thương hiệu!");
      }
    };
    if (open) fetchDropdownData();
  }, [open]);

  useEffect(() => {
    if (open) {
      if (editingProduct) {
        form.setFieldsValue({ 
          ...editingProduct, 
          stockQuantity: editingProduct.stockQuantity || 0 
        });
        if (editingProduct.imageUrl) {
          // 🔥 Nối chuỗi linh hoạt bằng baseUrl
          const fullUrl = `${baseUrl}${editingProduct.imageUrl}`;
          setImageUrl(editingProduct.imageUrl); 
          setPreviewUrl(fullUrl); 
        } else {
          setImageUrl(undefined);
          setPreviewUrl(undefined);
        }
      } else {
        form.resetFields();
        setImageUrl(undefined);
        setPreviewUrl(undefined);
      }
    }
  }, [open, editingProduct, form, baseUrl]);

  const handleImageChange: UploadProps['onChange'] = (info: UploadChangeParam<UploadFile>) => {
    if (info.file.status === 'uploading') {
      setLoadingImage(true);
      return;
    }
    if (info.file.status === 'done') {
      const serverUrl = info.file.response?.url;
      setImageUrl(serverUrl); 
      
      // 🔥 Nối chuỗi linh hoạt bằng baseUrl
      const fullUrl = `${baseUrl}${serverUrl}`;
      setPreviewUrl(fullUrl);
      setLoadingImage(false);
      message.success('Upload ảnh thành công!');
    } else if (info.file.status === 'error') {
      setLoadingImage(false);
      message.error('Upload ảnh thất bại!');
    }
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const payload = { 
        ...values,
        imageUrl: imageUrl 
      };

      if (editingProduct) {
        payload.id = editingProduct.id;
        await api.put(`/api/Products/${editingProduct.id}`, payload);
        message.success('Cập nhật sản phẩm thành công!');
      } else {
        await api.post('/api/Products', payload);
        message.success('Thêm sản phẩm mới thành công!');
      }
      
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      console.error("LỖI CẬP NHẬT TỒN KHO:", error.response?.data);
      message.error(error.response?.data?.message || 'Có lỗi xảy ra!');
    } finally {
      setLoading(false);
    }
  };

  const uploadButton = (
    <div>
      {loadingImage ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>Tải ảnh lên</div>
    </div>
  );

  return (
    <Modal
      title={editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}
      open={open}
      onOk={() => form.submit()}
      onCancel={onCancel}
      confirmLoading={loading}
      okText="Lưu lại"
      cancelText="Hủy"
      width={750} 
    >
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Row gutter={24}>
          <Col span={8} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Form.Item label="Hình ảnh sản phẩm">
              <Upload
                name="file" 
                listType="picture-card"
                className="avatar-uploader"
                showUploadList={false}
                // 🔥 Gọi API theo biến môi trường
                action={`${baseUrl}/api/Upload`} 
                beforeUpload={beforeUpload}
                onChange={handleImageChange}
              >
                {previewUrl ? (
                  <img src={previewUrl} alt="product" style={{ width: '100%', borderRadius: 8 }} />
                ) : (
                  uploadButton
                )}
              </Upload>
            </Form.Item>
          </Col>

          <Col span={16}>
            <Form.Item name="name" label="Tên sản phẩm" rules={[{ required: true, message: 'Nhập tên!' }]}>
              <Input placeholder="VD: iPhone 15 Pro Max..." />
            </Form.Item>

            <Space style={{ display: 'flex', width: '100%' }} align="start">
              <Form.Item name="price" label="Giá bán (VNĐ)" rules={[{ required: true, message: 'Nhập giá!' }]} style={{ flex: 1 }}>
                <InputNumber style={{ width: '100%' }} min={0} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={v => v!.replace(/\$\s?|(,*)/g, '') as any} />
              </Form.Item>

              <Form.Item name="stockQuantity" label="Số lượng trong kho" rules={[{ required: true, message: 'Nhập tồn kho!' }]} style={{ flex: 1 }}>
                <InputNumber style={{ width: '100%' }} min={0} placeholder="VD: 100" />
              </Form.Item>
            </Space>

            <Space style={{ display: 'flex', width: '100%' }}>
              <Form.Item name="categoryId" label="Danh mục" rules={[{ required: true }]} style={{ flex: 1 }}>
                <Select placeholder="Chọn danh mục" showSearch optionFilterProp="children">
                  {categories.map(cat => <Option key={cat.id} value={cat.id}>{cat.name}</Option>)}
                </Select>
              </Form.Item>
              <Form.Item name="brandId" label="Thương hiệu" rules={[{ required: true }]} style={{ flex: 1 }}>
                <Select placeholder="Chọn thương hiệu" showSearch optionFilterProp="children">
                  {brands.map(brand => <Option key={brand.id} value={brand.id}>{brand.name}</Option>)}
                </Select>
              </Form.Item>
            </Space>

            <Form.Item name="description" label="Mô tả sản phẩm">
              <Input.TextArea rows={3} placeholder="Nhập mô tả..." />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default ProductForm;