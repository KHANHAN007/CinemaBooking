# 🎬 Cinema Booking System - Production Deployment

## 🌐 Live URLs

### Frontend (Client)
**Production URL (Cố định - NGẮN NHẤT):** https://cinema-booking-orcin.vercel.app

**Alternative URLs:**
- https://cinema-booking-ans-projects-e11b7aad.vercel.app
- https://cinema-booking-khanhan007-ans-projects-e11b7aad.vercel.app

### Backend (API)
**Production URL:** https://cinema-booking-api.quiz-game-khanhan.workers.dev

### Deployment Info
- **Client Version:** Build mới nhất (December 14, 2025)
- **Worker Version:** 38e434df-9fe7-4ac0-bd65-5217c20a6c4f
- **Vercel Aliases:** 2 domain cố định tự động update khi deploy
- **Platform:** Vercel (Client) + Cloudflare Workers (API)
- **Database:** Cloudflare D1 (cinema-booking-db)
- **Storage:** Cloudflare R2 (cinema-images)

## ✨ Features Implemented

### Email Verification
- ✅ Resend API integration
- ✅ Email verification flow
- ✅ Payment confirmation emails
- ⚠️ Note: Cần thay `RESEND_API_KEY` trong wrangler.toml bằng API key thật

### Payment Integration
- ✅ VNPay Sandbox integration
- ✅ Dynamic pricing calculation
  - Base price từ phim
  - Screen multiplier (Standard: 1.0, IMAX: 1.5, 4DX: 1.8)
  - Time slot multiplier (Prime time: 1.2, Sáng sớm: 0.85)
  - Seat type multiplier (Standard: 1.0, VIP: 1.2, Couple: 1.3)
- ✅ Auto-fix seats without price (từ localStorage cũ)

### Booking System
- ✅ Real-time seat selection
- ✅ 10-minute booking timer
- ✅ Seat locking mechanism
- ✅ Multiple screen layouts

## 🔧 Configuration

### Environment Variables (Cloudflare)
```toml
CLIENT_URL = "https://client-jpp4tzh38-ans-projects-e11b7aad.vercel.app"
EMAIL_FROM = "onboarding@resend.dev"
RESEND_API_KEY = "re_123456789_REPLACE_WITH_YOUR_KEY"
VNPAY_TMN_CODE = "CWTCQ71Q"
VNPAY_HASH_SECRET = "MNYSJSSI8VVXY7ODCWVJVY1YYVGJYL1I"
```

## 📝 Next Steps

1. **Get Resend API Key:**
   - Đăng ký tại https://resend.com
   - Lấy API key
   - Update trong `wrangler.toml`
   - Deploy lại: `wrangler deploy`

2. **Test Email Verification:**
   - Đăng ký tài khoản mới
   - Check email inbox (có thể trong spam)
   - Click link verify

3. **Test Payment:**
   - Chọn phim → Chọn suất chiếu → Chọn ghế
   - Thanh toán qua VNPay Sandbox
   - Check payment confirmation email

## 🚀 Deploy Commands

### Client (Vercel)
```bash
cd client
npm run build
vercel --prod
```

### Worker (Cloudflare)
```bash
cd server/cloudflare
wrangler deploy
```

### Database Migrations
```bash
cd server/cloudflare
wrangler d1 migrations apply cinema-booking-db
```

## 🧹 Code Cleanup

✅ Đã xóa tất cả console.log debug
✅ Code production-ready
✅ Auto-fix pricing cho seats từ localStorage cũ

## 📊 Database Schema

### Users Table
- email_verified (0/1)
- verification_token
- verification_expiry

### Showtimes Table
- price (base price)
- pricing (JSON multipliers)

### Bookings Table
- booking_code
- payment_status
- booking_status

## 🎯 URLs Summary

| Service | URL |
|---------|-----|
| **Frontend (Primary)** | https://cinema-booking-orcin.vercel.app |
| **Frontend (Alt 1)** | https://cinema-booking-ans-projects-e11b7aad.vercel.app |
| **Frontend (Alt 2)** | https://cinema-booking-khanhan007-ans-projects-e11b7aad.vercel.app |
| **API** | https://cinema-booking-api.quiz-game-khanhan.workers.dev |
| **Health Check** | https://cinema-booking-api.quiz-game-khanhan.workers.dev/health |

---

**Last Updated:** December 14, 2025  
**Status:** ✅ Production Ready
