/**
 * Email Service using MailChannels API
 * https://mailchannels.zendesk.com/hc/en-us/articles/4565898358413-Sending-Email-from-Cloudflare-Workers-using-MailChannels-Send-API
 */

export async function sendEmail(env, { to, subject, html, text }) {
    try {
        const emailData = {
            personalizations: [
                {
                    to: [{ email: to }],
                }
            ],
            from: {
                email: env.EMAIL_FROM || 'noreply@cinema-booking.com',
                name: 'NCC Cinema'
            },
            subject,
            content: [
                {
                    type: 'text/html',
                    value: html
                }
            ]
        };

        console.log('Sending email via MailChannels to:', to, 'Subject:', subject);

        const response = await fetch('https://api.mailchannels.net/tx/v1/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(emailData),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('MailChannels API error:', response.status, errorText);
            return { success: false, error: `MailChannels error: ${response.status}` };
        }

        console.log('Email sent successfully via MailChannels');
        return { success: true, id: `mailchannels-${Date.now()}` };
    } catch (error) {
        console.error('Email service error:', error);
        return { success: false, error: error.message };
    }
}

// Email template for registration verification
export function getVerificationEmailTemplate(userName, verificationLink) {
    return {
        subject: '🎬 Xác nhận đăng ký tài khoản - Cinema Booking',
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            line-height: 1.6; 
            color: #333;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
        }
        .container {
            max-width: 600px;
            margin: 40px auto;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 40px 20px;
            text-align: center;
        }
        .header h1 {
            color: white;
            margin: 0;
            font-size: 28px;
        }
        .content {
            padding: 40px 30px;
        }
        .content h2 {
            color: #333;
            margin-top: 0;
        }
        .button {
            display: inline-block;
            padding: 14px 32px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white !important;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
        }
        .button:hover {
            opacity: 0.9;
        }
        .footer {
            background: #f8f9fa;
            padding: 20px 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
        }
        .warning {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 12px;
            margin: 20px 0;
            border-radius: 4px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎬 Cinema Booking</h1>
        </div>
        <div class="content">
            <h2>Xin chào ${userName}!</h2>
            <p>Cảm ơn bạn đã đăng ký tài khoản tại Cinema Booking System. Để hoàn tất quá trình đăng ký, vui lòng xác nhận địa chỉ email của bạn.</p>
            
            <div style="text-align: center;">
                <a href="${verificationLink}" class="button">Xác nhận tài khoản</a>
            </div>
            
            <p>Hoặc copy link sau vào trình duyệt:</p>
            <p style="word-break: break-all; color: #667eea; font-size: 14px;">${verificationLink}</p>
            
            <div class="warning">
                <strong>⏰ Lưu ý:</strong> Link xác nhận này sẽ hết hạn sau 24 giờ. Nếu bạn không thực hiện xác nhận trong thời gian này, vui lòng đăng ký lại.
            </div>
            
            <p style="margin-top: 30px; color: #666; font-size: 14px;">
                Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này.
            </p>
        </div>
        <div class="footer">
            <p>© 2025 Cinema Booking System. All rights reserved.</p>
            <p>Email này được gửi tự động, vui lòng không reply.</p>
        </div>
    </div>
</body>
</html>
        `,
        text: `
Xin chào ${userName}!

Cảm ơn bạn đã đăng ký tài khoản tại Cinema Booking System.

Để hoàn tất quá trình đăng ký, vui lòng truy cập link sau để xác nhận email:
${verificationLink}

Link xác nhận này sẽ hết hạn sau 24 giờ.

Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này.

---
Cinema Booking System
        `
    };
}

// Email template for payment confirmation
export function getPaymentConfirmationEmailTemplate(booking, paymentInfo) {
    return {
        subject: '🎟️ Xác nhận thanh toán vé xem phim',
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            line-height: 1.6; 
            color: #333;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
        }
        .container {
            max-width: 600px;
            margin: 40px auto;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 40px 20px;
            text-align: center;
        }
        .header h1 {
            color: white;
            margin: 0;
            font-size: 28px;
        }
        .content {
            padding: 40px 30px;
        }
        .ticket-info {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #dee2e6;
        }
        .info-row:last-child {
            border-bottom: none;
        }
        .label {
            font-weight: 600;
            color: #495057;
        }
        .value {
            color: #212529;
        }
        .total {
            background: #e7f3ff;
            padding: 15px;
            border-radius: 6px;
            margin: 20px 0;
            text-align: center;
        }
        .total .amount {
            font-size: 24px;
            font-weight: bold;
            color: #667eea;
        }
        .footer {
            background: #f8f9fa;
            padding: 20px 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
        }
        .note {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 12px;
            margin: 20px 0;
            border-radius: 4px;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎟️ Xác nhận thanh toán</h1>
        </div>
        <div class="content">
            <h2>Thanh toán thành công!</h2>
            <p>Cảm ơn bạn đã đặt vé xem phim tại Cinema Booking.</p>
            
            <div class="ticket-info">
                <div class="info-row">
                    <span class="label">🎬 Phim:</span>
                    <span class="value">${booking.movieTitle}</span>
                </div>
                <div class="info-row">
                    <span class="label">📅 Ngày chiếu:</span>
                    <span class="value">${booking.showDate}</span>
                </div>
                <div class="info-row">
                    <span class="label">🕐 Giờ chiếu:</span>
                    <span class="value">${booking.showTime}</span>
                </div>
                <div class="info-row">
                    <span class="label">🎭 Phòng chiếu:</span>
                    <span class="value">${booking.screenName}</span>
                </div>
                <div class="info-row">
                    <span class="label">💺 Ghế ngồi:</span>
                    <span class="value">${booking.seats.join(', ')}</span>
                </div>
                <div class="info-row">
                    <span class="label">🎫 Mã đặt vé:</span>
                    <span class="value">${booking.bookingCode}</span>
                </div>
            </div>
            
            <div class="total">
                <p style="margin: 0 0 10px 0; color: #666;">Tổng tiền</p>
                <div class="amount">${booking.totalPrice.toLocaleString('vi-VN')} VNĐ</div>
            </div>
            
            <div style="background: #e7f3ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
                <p style="margin: 0 0 5px 0;"><strong>Mã giao dịch:</strong> ${paymentInfo.transactionNo}</p>
            </div>
            
            <div class="note">
                <strong>📌 Lưu ý quan trọng:</strong>
                <ul style="margin: 10px 0 0 0; padding-left: 20px;">
                    <li>Vui lòng đến rạp trước giờ chiếu 15 phút</li>
                    <li>Xuất trình mã đặt vé tại quầy để nhận vé</li>
                    <li>Giữ email này để tra cứu thông tin vé</li>
                </ul>
            </div>
            
            <p style="text-align: center; margin-top: 30px;">
                Chúc bạn có trải nghiệm xem phim thú vị! 🍿
            </p>
        </div>
        <div class="footer">
            <p>© 2025 Cinema Booking System. All rights reserved.</p>
            <p>Hotline: 1900-xxxx | Email: support@cinema-booking.com</p>
        </div>
    </div>
</body>
</html>
        `,
        text: `
Xác nhận thanh toán thành công!

Thông tin vé:
- Phim: ${booking.movieTitle}
- Ngày chiếu: ${booking.showDate}
- Giờ chiếu: ${booking.showTime}
- Phòng chiếu: ${booking.screenName}
- Ghế ngồi: ${booking.seats.join(', ')}
- Mã đặt vé: ${booking.bookingCode}

Tổng tiền: ${booking.totalPrice.toLocaleString('vi-VN')} VNĐ
Mã giao dịch: ${paymentInfo.transactionNo}

Lưu ý:
- Vui lòng đến rạp trước giờ chiếu 15 phút
- Xuất trình mã đặt vé tại quầy để nhận vé

---
Cinema Booking System
        `
    };
}
