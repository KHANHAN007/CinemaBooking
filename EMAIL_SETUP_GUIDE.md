# 📧 Hướng dẫn Setup Email Service với Resend

## 🚀 Bước 1: Đăng ký Resend và lấy API Key

### 1.1. Truy cập Resend
```
https://resend.com/signup
```

### 1.2. Đăng ký tài khoản
- Sử dụng email của bạn
- Hoặc đăng ký bằng GitHub

### 1.3. Lấy API Key
1. Sau khi đăng nhập, vào **API Keys** trong dashboard
2. Click **Create API Key**
3. Đặt tên: `cinema-booking-production`
4. Chọn permission: **Full Access** hoặc **Sending Access**
5. Click **Create**
6. **Copy API key** (chỉ hiện 1 lần, lưu cẩn thận!)

Format API key: `re_xxxxxxxxxxxxxxxxxxxxxxxxxx`

---

## 🔧 Bước 2: Cấu hình API Key

### 2.1. Cập nhật wrangler.toml

Mở file: `server/cloudflare/wrangler.toml`

Tìm dòng:
```toml
RESEND_API_KEY = "re_123456789_REPLACE_WITH_YOUR_KEY"
```

Thay bằng API key thật:
```toml
RESEND_API_KEY = "re_YOUR_ACTUAL_API_KEY_HERE"
```

### 2.2. Deploy lại Worker
```bash
cd server/cloudflare
wrangler deploy
```

---

## ✅ Bước 3: Test Email

### 3.1. Test Email Verification (Đăng ký tài khoản)

1. Vào: https://cinema-booking-orcin.vercel.app/register
2. Điền thông tin đăng ký với **email thật của bạn**
3. Click **Đăng ký**
4. Bạn sẽ được chuyển đến trang "Check Email"
5. **Check email inbox** (có thể trong spam/junk)
6. Click link xác nhận trong email
7. Sẽ chuyển đến trang verify thành công
8. Tự động redirect về trang login sau 3 giây

### 3.2. Test Payment Confirmation Email

1. Login với tài khoản đã verify
2. Chọn phim → Chọn suất chiếu → Chọn ghế
3. Thanh toán qua VNPay
4. Sau khi thanh toán thành công
5. **Check email** → Sẽ nhận được email xác nhận đặt vé

---

## 📋 Email Templates Đã Có

### ✉️ Email 1: Verification Email (Xác nhận đăng ký)

**Subject:** `🎬 Xác nhận đăng ký tài khoản - Cinema Booking`

**Nội dung:**
- Welcome message
- Link xác nhận (có hiệu lực 24h)
- Hướng dẫn nếu không phải bạn đăng ký

**Code:** `getVerificationEmailTemplate()` trong `email-service.js`

### ✉️ Email 2: Payment Confirmation (Xác nhận đặt vé)

**Subject:** `🎫 Xác nhận đặt vé thành công - Cinema Booking`

**Nội dung:**
- Mã booking
- Thông tin phim
- Thông tin suất chiếu
- Ghế đã chọn
- Tổng tiền
- QR code (nếu có)

**Code:** `getPaymentConfirmationEmailTemplate()` trong `email-service.js`

---

## 🎨 Tùy chỉnh Email Template

### Sửa Email FROM

Trong `wrangler.toml`:
```toml
EMAIL_FROM = "onboarding@resend.dev"  # Email mặc định (free)
```

Để dùng custom domain (cần verify):
```toml
EMAIL_FROM = "noreply@yourdomain.com"
```

### Thêm Logo vào Email

Trong `email-service.js`, function `getVerificationEmailTemplate()`:

```javascript
<div style="text-align: center; margin-bottom: 30px;">
    <img src="https://your-cdn.com/logo.png" alt="Cinema Logo" style="height: 50px;">
</div>
```

---

## 🔍 Troubleshooting

### Lỗi: "Email service not configured"
- Check xem đã thay `RESEND_API_KEY` chưa
- Check đã deploy lại worker chưa: `wrangler deploy`

### Không nhận được email
- Check spam/junk folder
- Check Resend dashboard xem email có được gửi không
- Free plan: 100 emails/day, 3,000/month

### Email verification link hết hạn
- Link có hiệu lực 24h
- Sau 24h phải đăng ký lại

### Email FROM domain issues
- Free plan chỉ dùng được `onboarding@resend.dev`
- Muốn custom domain phải verify DNS records

---

## 📊 Resend Free Plan Limits

| Feature | Limit |
|---------|-------|
| Emails/day | 100 |
| Emails/month | 3,000 |
| FROM domain | `onboarding@resend.dev` |
| Custom domain | ❌ (cần upgrade) |
| API requests | Unlimited |
| Email logs | 30 days |

---

## 🚀 Upgrade Options (Optional)

### Pro Plan ($20/month)
- 50,000 emails/month
- Custom domains
- Team collaboration
- Priority support

### Custom Plan
- Liên hệ Resend để có giá tốt hơn

---

## 📝 Database Schema

Đã có sẵn trong migration `0002_add_email_verification.sql`:

```sql
ALTER TABLE users ADD COLUMN verification_token TEXT;
ALTER TABLE users ADD COLUMN verification_expiry TEXT;
ALTER TABLE users ADD COLUMN email_verified INTEGER DEFAULT 0;
```

---

## 🔐 Security Notes

- ✅ Verification token là UUID (secure)
- ✅ Token hết hạn sau 24h
- ✅ API key được lưu trong env vars (không commit)
- ✅ HTTPS only
- ✅ Email validation trước khi gửi

---

## 🎯 Next Steps

1. ✅ Lấy Resend API key
2. ✅ Update `wrangler.toml`
3. ✅ Deploy worker
4. ✅ Test đăng ký tài khoản
5. ✅ Test thanh toán và nhận email confirmation
6. 🔄 (Optional) Thêm logo vào email
7. 🔄 (Optional) Custom FROM domain

---

## 📞 Support

**Resend Documentation:** https://resend.com/docs
**Resend Dashboard:** https://resend.com/dashboard

**Worker Logs (để debug):**
```bash
cd server/cloudflare
wrangler tail
```

---

**Last Updated:** December 15, 2025  
**Status:** ✅ Ready to configure
