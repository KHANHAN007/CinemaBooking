/**
 * VNPay Adapter for Cloudflare Workers
 * Adapted from vnpay npm library to work with Web Crypto API
 */

// Date helpers from vnpay library
function getDateInGMT7(date) {
    const inputDate = date || new Date();
    // Add 7 hours for GMT+7 timezone
    return new Date(inputDate.getTime() + (7 * 60 * 60 * 1000));
}

function dateFormat(date, format = 'yyyyMMddHHmmss') {
    const pad = (n) => (n < 10 ? `0${n}` : n).toString();
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hour = pad(date.getHours());
    const minute = pad(date.getMinutes());
    const second = pad(date.getSeconds());
    return format
        .replace('yyyy', year.toString())
        .replace('MM', month)
        .replace('dd', day)
        .replace('HH', hour)
        .replace('mm', minute)
        .replace('ss', second);
}

function isValidVnpayDateFormat(date) {
    const dateString = date.toString();
    const regex = /^\d{4}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])([01][0-9]|2[0-3])[0-5][0-9][0-5][0-9]$/;
    return regex.test(dateString);
}

// Build payment URL search params (from vnpay library)
function buildPaymentUrlSearchParams(data) {
    const params = new URLSearchParams();
    const sortedKeys = Object.keys(data).sort();
    for (const key of sortedKeys) {
        if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
            params.append(key, String(data[key]));
        }
    }
    return params;
}

// Calculate secure hash using Web Crypto API (adapted for Cloudflare Workers)
async function calculateSecureHash({ secureSecret, data, hashAlgorithm }) {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(secureSecret);
    const msgData = encoder.encode(data);

    const key = await crypto.subtle.importKey(
        'raw',
        keyData,
        { name: 'HMAC', hash: hashAlgorithm === 'SHA512' ? 'SHA-512' : 'SHA-256' },
        false,
        ['sign']
    );

    const signature = await crypto.subtle.sign('HMAC', key, msgData);
    const hashArray = Array.from(new Uint8Array(signature));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    return hashHex;
}

// Verify secure hash
async function verifySecureHash({ secureSecret, data, hashAlgorithm, receivedHash }) {
    const calculatedHash = await calculateSecureHash({ secureSecret, data, hashAlgorithm });
    return calculatedHash.toLowerCase() === receivedHash.toLowerCase();
}

/**
 * VNPay class (simplified for Cloudflare Workers)
 */
export class VNPay {
    constructor(config) {
        this.config = {
            vnpayHost: config.vnpayHost || 'https://sandbox.vnpayment.vn',
            tmnCode: config.tmnCode,
            secureSecret: config.secureSecret,
            testMode: config.testMode !== false,
            hashAlgorithm: config.hashAlgorithm || 'SHA512',
            vnp_Version: config.vnp_Version || '2.1.0',
            vnp_CurrCode: config.vnp_CurrCode || 'VND',
            vnp_Locale: config.vnp_Locale || 'vn',
            vnp_Command: config.vnp_Command || 'pay',
            vnp_OrderType: config.vnp_OrderType || 'other',
        };

        this.defaultConfig = {
            vnp_TmnCode: this.config.tmnCode,
            vnp_Version: this.config.vnp_Version,
            vnp_CurrCode: this.config.vnp_CurrCode,
            vnp_Locale: this.config.vnp_Locale,
            vnp_Command: this.config.vnp_Command,
            vnp_OrderType: this.config.vnp_OrderType,
        };
    }

    /**
     * Build payment URL (adapted from vnpay library)
     */
    async buildPaymentUrl(data) {
        const dataToBuild = {
            ...this.defaultConfig,
            ...data,
            // Multiply by 100 to follow VNPay standard
            vnp_Amount: data.vnp_Amount * 100
        };

        // Validate or generate vnp_CreateDate
        if (!isValidVnpayDateFormat(dataToBuild?.vnp_CreateDate ?? 0)) {
            const timeGMT7 = getDateInGMT7();
            dataToBuild.vnp_CreateDate = dateFormat(timeGMT7);
        }

        // Validate vnp_ExpireDate if provided
        if (dataToBuild?.vnp_ExpireDate && !isValidVnpayDateFormat(dataToBuild.vnp_ExpireDate)) {
            throw new Error('Invalid vnp_ExpireDate format. Use dateFormat utility function');
        }

        // Build search params (sorted, skip empty values)
        const searchParams = buildPaymentUrlSearchParams(dataToBuild);

        // Calculate secure hash from search params
        const signData = searchParams.toString();
        const secureHash = await calculateSecureHash({
            secureSecret: this.config.secureSecret,
            data: signData,
            hashAlgorithm: this.config.hashAlgorithm
        });

        // Add secure hash to params
        searchParams.append('vnp_SecureHash', secureHash);

        // Build final payment URL
        const paymentUrl = `${this.config.vnpayHost}/paymentv2/vpcpay.html?${searchParams.toString()}`;

        return paymentUrl;
    }

    /**
     * Verify return URL (IPN callback)
     */
    async verifyReturnUrl(query) {
        const receivedHash = query.vnp_SecureHash || query.vnp_SecureHashType;

        if (!receivedHash) {
            return {
                isVerified: false,
                isSuccess: false,
                message: 'Missing secure hash'
            };
        }

        // Remove hash fields from verification
        const paramsToVerify = { ...query };
        delete paramsToVerify.vnp_SecureHash;
        delete paramsToVerify.vnp_SecureHashType;

        // Build search params for verification
        const searchParams = buildPaymentUrlSearchParams(paramsToVerify);
        const signData = searchParams.toString();

        // Verify hash
        const isVerified = await verifySecureHash({
            secureSecret: this.config.secureSecret,
            data: signData,
            hashAlgorithm: this.config.hashAlgorithm,
            receivedHash
        });

        const isSuccess = query.vnp_ResponseCode === '00';

        return {
            isVerified,
            isSuccess,
            message: this.getVNPayMessage(query.vnp_ResponseCode),
            ...query
        };
    }

    getVNPayMessage(responseCode) {
        const messages = {
            '00': 'Giao dịch thành công',
            '07': 'Trừ tiền thành công. Giao dịch bị nghi ngờ',
            '09': 'Thẻ chưa đăng ký InternetBanking',
            '10': 'Xác thực thông tin thẻ không đúng quá 3 lần',
            '11': 'Hết hạn chờ thanh toán',
            '12': 'Thẻ bị khóa',
            '13': 'Nhập sai OTP',
            '24': 'Khách hàng hủy giao dịch',
            '51': 'Tài khoản không đủ số dư',
            '65': 'Vượt quá hạn mức giao dịch',
            '75': 'Ngân hàng đang bảo trì',
            '79': 'Nhập sai mật khẩu quá số lần quy định',
            '99': 'Lỗi không xác định',
        };
        return messages[responseCode] || 'Lỗi không xác định';
    }
}

// Export utility functions
export { getDateInGMT7, dateFormat, isValidVnpayDateFormat };
