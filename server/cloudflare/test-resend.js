// Test Resend API directly
const RESEND_API_KEY = 're_ekWovWqC_4p7LcDTckYE5qArzKmMijLkT';

async function testResend() {
    try {
        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${RESEND_API_KEY}`
            },
            body: JSON.stringify({
                from: 'onboarding@resend.dev',
                to: ['khanhanke@gmail.com'],
                subject: 'Test Email từ Cinema Booking',
                html: '<h1>Test Email</h1><p>Nếu bạn nhận được email này, Resend đã hoạt động!</p>'
            })
        });

        const data = await response.json();
        console.log('Response:', data);

        if (!response.ok) {
            console.error('Error:', data);
        } else {
            console.log('Success! Email ID:', data.id);
        }
    } catch (error) {
        console.error('Fetch error:', error);
    }
}

testResend();
