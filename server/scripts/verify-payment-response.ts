import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();
const API_URL = 'http://localhost:3000/api';

const TEST_USER = {
    email: 'verifydecimal@test.com',
    password: 'password123',
    name: 'Verify Decimal User'
};

async function verifyPaymentResponse() {
    console.log('Starting Payment Decimal Verification...');

    try {
        // 1. Setup
        await prisma.user.deleteMany({ where: { email: TEST_USER.email } });
        await axios.post(`${API_URL}/auth/register`, TEST_USER);
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: TEST_USER.email,
            password: TEST_USER.password
        });
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };

        // 2. Create a Payment
        const paymentData = {
            invoice_number: 'INV-TEST-DEC',
            amount: 100.50,
            payment_date: new Date().toISOString(),
            payment_method: 'Bank Transfer'
        };
        const createRes = await axios.post(`${API_URL}/payments`, paymentData, { headers });

        // Check create response
        if (typeof createRes.data.amount === 'number') {
            console.log('   - PASS: Create response amount is a number:', createRes.data.amount);
        } else {
            console.error('   - FAIL: Create response amount is NOT a number. Type:', typeof createRes.data.amount);
            process.exit(1);
        }

        // 3. Get Payments and check structure
        const res = await axios.get(`${API_URL}/payments`, { headers });
        const payment = res.data[0];

        if (payment.invoice_number === 'INV-TEST-DEC' && typeof payment.amount === 'number') {
            console.log('   - PASS: Get response amount is a number:', payment.amount);
        } else {
            console.error('   - FAIL: Get response amount is NOT a number or missing invoice_number. Type:', typeof payment.amount);
            process.exit(1);
        }

    } catch (error: any) {
        console.error('\n❌ Verification Failed:', error.response?.data || error.message);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

verifyPaymentResponse();
