import axios from 'axios';

const sendEmail = async (options) => {
    const apiKey = (process.env.RESEND_API_KEY || '').trim();
    const fromEmail = (process.env.FROM_EMAIL || '').trim() || 'noreply@powerfiling.com';
    const fromName = (process.env.FROM_NAME || '').trim() || 'Powerfiling';

    if (!apiKey) {
        console.error('❌ Email not sent: RESEND_API_KEY is not configured');
        return { id: null, error: 'RESEND_API_KEY not configured' };
    }

    try {
        console.log(`📡 Attempting to send email to: ${options.email} via Resend API...`);

        const response = await axios.post('https://api.resend.com/emails', {
            from: `${fromName} <${fromEmail}>`,
            to: options.email,
            subject: options.subject,
            text: options.message,
            html: options.html
        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            timeout: 15000,
            // Fix for "unable to get local issuer certificate" in some dev environments
            httpsAgent: process.env.NODE_ENV === 'development' ? new (await import('https')).Agent({
                rejectUnauthorized: false
            }) : undefined
        });

        console.log('📧 Email sent successfully via Resend API:', response.data.id);
        return response.data;
    } catch (err) {
        if (process.env.NODE_ENV !== 'production') {
            console.log('\n--- 🧪 DEVELOPMENT EMAIL LOG ---');
            console.log(`To: ${options.email}`);
            console.log(`Subject: ${options.subject}`);
            console.log(`OTP/Message: ${options.message}`);
            console.log('--------------------------------\n');
        }

        if (err.response) {
            console.error('❌ Resend API Error Response:', err.response.status, err.response.data);
        } else {
            console.error('❌ Resend Request Failed:', err.message);
        }

        return { id: null, error: err.response?.data?.message || err.message };
    }
};

export default sendEmail;
