import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();
const API_URL = 'http://localhost:3000/api';

const TEST_USER = {
    email: 'verifyfixes@test.com',
    password: 'password123',
    name: 'Verify Fixes User'
};

async function verifyFixes() {
    console.log('Starting Fixes Verification...');

    try {
        // 1. Setup
        console.log('\n1. Setup...');
        await prisma.user.deleteMany({ where: { email: TEST_USER.email } });
        await axios.post(`${API_URL}/auth/register`, TEST_USER);
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: TEST_USER.email,
            password: TEST_USER.password
        });
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };

        // Create a Client for Payment test
        const clientRes = await axios.post(`${API_URL}/clients`, { name: 'Test Client' }, { headers });
        const clientId = clientRes.data.id;

        // 2. Test Product Creation (Empty Vendor)
        console.log('\n2. Testing Product Creation (Empty Vendor)...');
        const productData = {
            name: 'Vendorless Product',
            sku: 'NO-VENDOR-001',
            unit_price: 50.00,
            quantity: 100,
            min_stock_level: 5,
            vendor_id: '' // This was causing issues
        };

        const prodRes = await axios.post(`${API_URL}/products`, productData, { headers });
        if (prodRes.status === 201 && prodRes.data.vendorId === null) {
            console.log('   - PASS: Product created with empty vendor_id.');
        } else {
            console.error('   - FAIL: Product creation failed or vendorId not null.');
        }

        // 3. Test Payment Creation (Invoice & Client)
        console.log('\n3. Testing Payment Creation...');
        const paymentData = {
            invoice_number: 'INV-2026-001',
            client_id: clientId,
            amount: 500.00,
            payment_date: new Date().toISOString(),
            payment_method: 'Bank Transfer',
            status: 'Pending',
            notes: 'Test Payment'
        };

        const payRes = await axios.post(`${API_URL}/payments`, paymentData, { headers });
        const payment = payRes.data;

        if (payment.invoiceNumber === 'INV-2026-001' && payment.clientId === clientId) {
            console.log('   - PASS: Payment created with invoiceNumber and clientId.');
        } else {
            console.error(`   - FAIL: Fields not saved correctly. Invoice: ${payment.invoiceNumber}, Client: ${payment.clientId}`);
        }

        console.log('\n--------------------------------');
        console.log('VERIFICATION COMPLETE');
        console.log('--------------------------------');

    } catch (error: any) {
        console.error('\n❌ Verification Failed:', error.response?.data || error.message);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

verifyFixes();
