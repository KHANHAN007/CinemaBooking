import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Result, Button, Spin, Descriptions, Card } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { vnpayApi, getVNPayMessage } from '@services/api/vnpay.api';
import { ROUTES } from '@config';
import '../../styles/PaymentPage.css';

const VNPayCallbackPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState<any>(null);

    useEffect(() => {
        verifyPayment();
    }, []);

    const verifyPayment = async () => {
        try {
            setLoading(true);
            const response = await vnpayApi.handleCallback(searchParams);
            setResult(response.data);
        } catch (error) {
            console.error('Payment verification failed:', error);
            setResult({
                success: false,
                message: 'Không thể xác thực giao dịch',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleBackToHome = () => {
        navigate(ROUTES.HOME);
    };

    const handleViewBookings = () => {
        navigate(ROUTES.PROFILE);
    };

    if (loading) {
        return (
            <div className="payment-callback-page" style={{ padding: '100px 20px', textAlign: 'center' }}>
                <Spin size="large" />
                <p style={{ marginTop: 20, fontSize: 16 }}>Đang xác thực thanh toán...</p>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="payment-callback-page">
                <Result
                    status="error"
                    title="Lỗi xác thực"
                    subTitle="Không thể xác thực giao dịch thanh toán"
                    extra={[
                        <Button type="primary" key="home" onClick={handleBackToHome}>
                            Về trang chủ
                        </Button>,
                    ]}
                />
            </div>
        );
    }

    return (
        <div className="payment-callback-page" style={{ padding: '40px 20px', maxWidth: 800, margin: '0 auto' }}>
            <Result
                status={result.success ? 'success' : 'error'}
                icon={result.success ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
                title={result.success ? 'Thanh toán thành công!' : 'Thanh toán thất bại'}
                subTitle={result.message || getVNPayMessage(result.responseCode)}
                extra={[
                    <Button type="primary" key="home" onClick={handleBackToHome}>
                        Về trang chủ
                    </Button>,
                    result.success && (
                        <Button key="bookings" onClick={handleViewBookings}>
                            Xem vé đã đặt
                        </Button>
                    ),
                ]}
            />

            <Card style={{ marginTop: 24 }} title="Thông tin giao dịch">
                <Descriptions bordered column={1}>
                    <Descriptions.Item label="Mã giao dịch">
                        {result.orderId || 'N/A'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Số tiền">
                        {result.amount ? `${result.amount.toLocaleString('vi-VN')} đ` : 'N/A'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Mã phản hồi">
                        {result.responseCode || 'N/A'}
                    </Descriptions.Item>
                    {result.transactionNo && (
                        <Descriptions.Item label="Mã giao dịch ngân hàng">
                            {result.transactionNo}
                        </Descriptions.Item>
                    )}
                    <Descriptions.Item label="Trạng thái">
                        {result.success ? (
                            <span style={{ color: '#52c41a', fontWeight: 'bold' }}>
                                ✓ Thành công
                            </span>
                        ) : (
                            <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>
                                ✗ Thất bại
                            </span>
                        )}
                    </Descriptions.Item>
                    <Descriptions.Item label="Xác thực chữ ký">
                        {result.isValidSignature ? (
                            <span style={{ color: '#52c41a' }}>✓ Hợp lệ</span>
                        ) : (
                            <span style={{ color: '#ff4d4f' }}>✗ Không hợp lệ</span>
                        )}
                    </Descriptions.Item>
                </Descriptions>
            </Card>

            {!result.success && (
                <Card
                    style={{ marginTop: 16, backgroundColor: '#fff2f0', borderColor: '#ffccc7' }}
                    bodyStyle={{ padding: 16 }}
                >
                    <p style={{ margin: 0, color: '#cf1322' }}>
                        <strong>Lưu ý:</strong> {result.message || 'Giao dịch không thành công. Vui lòng thử lại hoặc sử dụng phương thức thanh toán khác.'}
                    </p>
                </Card>
            )}
        </div>
    );
};

export default VNPayCallbackPage;
