import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Result, Button, Card, message, Space } from 'antd';
import { CheckCircleOutlined, HomeOutlined, UserOutlined } from '@ant-design/icons';
import { ROUTES } from '@config';
import TicketDisplay from '@components/Booking/TicketDisplay';
import '../../styles/PaymentSuccessPage.css';

const PaymentSuccessPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const booking = location.state?.booking;

  useEffect(() => {
    if (!booking) {
      message.warning('Không tìm thấy thông tin đặt vé');
      navigate(ROUTES.HOME);
    }
  }, [booking, navigate]);

  if (!booking) {
    return null;
  }

  return (
    <div className="payment-success-page">
      <div className="success-container">
        <Card className="success-card">
          <Result
            status="success"
            icon={<CheckCircleOutlined />}
            title="Đặt vé thành công!"
            subTitle={`Mã đặt vé: ${booking.bookingCode}`}
            extra={[
              <Space key="actions" size="middle">
                <Button
                  type="default"
                  size="large"
                  icon={<HomeOutlined />}
                  onClick={() => navigate(ROUTES.HOME)}
                >
                  Về trang chủ
                </Button>
                <Button
                  type="primary"
                  size="large"
                  icon={<UserOutlined />}
                  onClick={() => navigate(ROUTES.PROFILE)}
                >
                  Xem vé của tôi
                </Button>
              </Space>,
            ]}
          />

          {/* Digital Ticket */}
          <div style={{ marginTop: 40 }}>
            <TicketDisplay bookingId={booking.id} />
          </div>

          <Card style={{ marginTop: 24, backgroundColor: '#f6f8fa' }}>
            <div className="success-note">
              <p style={{ margin: 0, color: '#666' }}>
                📧 Email xác nhận đã được gửi đến địa chỉ email của bạn
                <br />
                🎫 Vui lòng đến rạp trước giờ chiếu 15 phút để làm thủ tục
                <br />
                ❌ Vé đã mua không thể đổi hoặc hoàn trả
              </p>
            </div>
          </Card>
        </Card>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
