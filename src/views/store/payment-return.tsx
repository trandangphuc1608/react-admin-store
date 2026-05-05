import React, { useEffect } from 'react';
import { Result, Button, Card } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useCartStore from '../../store/cart'; // Gọi kho giỏ hàng vào

const PaymentReturnPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clearCart = useCartStore(state => state.clearCart); // Lấy hàm xóa giỏ hàng

  // VNPAY sẽ gửi về một đống tham số, quan trọng nhất là mã vnp_ResponseCode
  const responseCode = searchParams.get('vnp_ResponseCode');
  const orderId = searchParams.get('vnp_TxnRef'); // Mã phiếu thanh toán

  // Mã '00' của VNPAY nghĩa là Trừ tiền thành công!
  const isSuccess = responseCode === '00';

  // LOGIC DỌN GIỎ HÀNG: Chỉ xóa khi khách đã quẹt thẻ thành công
  useEffect(() => {
    if (isSuccess) {
      clearCart();
    }
  }, [isSuccess, clearCart]);

  return (
    <div style={{ padding: '50px 20px', display: 'flex', justifyContent: 'center' }}>
      <Card style={{ maxWidth: 600, width: '100%', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        {isSuccess ? (
          <Result
            status="success"
            title="Thanh toán VNPAY thành công!"
            subTitle={`Mã giao dịch của bạn là: ${orderId}. Cảm ơn bạn đã mua sắm tại PhucStore.`}
            extra={[
              <Button type="primary" key="home" onClick={() => navigate('/store')}>
                Tiếp tục mua sắm
              </Button>,
              <Button key="orders" onClick={() => navigate('/store/orders')}>
                Xem đơn hàng
              </Button>,
            ]}
          />
        ) : (
          <Result
            status="error"
            title="Thanh toán thất bại hoặc bị hủy!"
            subTitle="Giao dịch chưa được hoàn tất. Đơn hàng của bạn vẫn được lưu lại trong hệ thống."
            extra={[
              <Button type="primary" key="retry" onClick={() => navigate('/store/orders')}>
                Thanh toán lại
              </Button>,
              <Button key="home" onClick={() => navigate('/store')}>
                Quay về trang chủ
              </Button>,
            ]}
          />
        )}
      </Card>
    </div>
  );
};

export default PaymentReturnPage;