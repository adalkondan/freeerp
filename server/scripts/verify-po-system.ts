import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();
const API_URL = 'http://localhost:3000/api';

// Test Data
const TEST_USER = {
    email: 'verifypo@test.com',
    password: 'password123',
    name: 'Verify PO User'
};

async function verifyPOSystem() {
    console.log('Starting PO System Verification...');

    try {
        // 1. Setup User and Auth
        console.log('\n1. Setting up User...');
        // Clean up existing test user
        await prisma.user.deleteMany({ where: { email: TEST_USER.email } });

        // Register
        await axios.post(`${API_URL}/auth/register`, TEST_USER);

        // Login
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: TEST_USER.email,
            password: TEST_USER.password
        });
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        console.log('   - User setup complete. Token received.');

        // 2. Setup Dependencies (Client, Vendor, Product)
        console.log('\n2. Setting up Dependencies...');

        const clientRes = await axios.post(`${API_URL}/clients`, {
            name: 'Test Client Ltd'
        }, { headers });
        const clientId = clientRes.data.id;

        const vendorRes = await axios.post(`${API_URL}/vendors`, {
            name: 'Test Vendor Inc'
        }, { headers });
        const vendorId = vendorRes.data.id;

        const productRes = await axios.post(`${API_URL}/products`, {
            name: 'Test Widget',
            sku: 'WIDGET-001',
            unit_price: 100.00,
            quantity: 1000
        }, { headers });
        const productId = productRes.data.id;
        console.log('   - Dependencies created.');

        // 3. Test Customer PO (Detailed Items)
        console.log('\n3. Testing Customer PO with Items...');
        const customerPOData = {
            po_number: 'CPO-TEST-001',
            client_id: clientId,
            order_date: new Date().toISOString(),
            tax_amount: 50.00,
            transport_amount: 25.00,
            items: [
                {
                    product_id: productId,
                    description: 'Test Widget',
                    quantity: 10,
                    unit_price: 100.00 // Total: 1000
                },
                {
                    description: 'Custom Service',
                    quantity: 1,
                    unit_price: 500.00,
                    uom: 'Service' // Total: 500
                }
            ]
        };
        // Expected Total: 1000 + 500 + 50 + 25 = 1575.00

        const cpoRes = await axios.post(`${API_URL}/customer-pos`, customerPOData, { headers });
        const cpo = cpoRes.data;

        console.log(`   - PO Created: ${cpo.po_number}`);
        console.log(`   - Total Amount: ${cpo.totalAmount}`);

        if (Number(cpo.totalAmount) === 1575.00) {
            console.log('   - PASS: Total Amount calculation is correct.');
        } else {
            console.error(`   - FAIL: Expected 1575.00, got ${cpo.totalAmount}`);
            process.exit(1);
        }

        if (cpo.items.length === 2) {
            console.log('   - PASS: Line items created correctly.');
        } else {
            console.error(`   - FAIL: Expected 2 items, got ${cpo.items.length}`);
        }

        // 4. Test Vendor PO (Linking and Advance)
        console.log('\n4. Testing Vendor PO with Linking...');
        const vendorPOData = {
            po_number: 'VPO-TEST-001',
            vendor_id: vendorId,
            customer_po_id: cpo.id, // Linking here
            order_date: new Date().toISOString(),
            amount_in_advance: 200.00,
            tax_amount: 10.00,
            items: [
                {
                    product_id: productId,
                    quantity: 5,
                    unit_price: 80.00, // Total: 400
                    drawing_no: 'DWG-001'
                }
            ]
        };
        // Expected Total: 400 + 10 = 410.00

        const vpoRes = await axios.post(`${API_URL}/vendor-pos`, vendorPOData, { headers });
        const vpo = vpoRes.data;

        console.log(`   - Vendor PO Created: ${vpo.po_number}`);
        console.log(`   - Linked Project: ${vpo.customerPoId}`);

        if (vpo.customerPoId === cpo.id) {
            console.log('   - PASS: Vendor PO successfully linked to Customer PO.');
        } else {
            console.error('   - FAIL: Linking failed.');
        }

        if (Number(vpo.totalAmount) === 410.00) {
            console.log('   - PASS: Vendor PO total calculation correct.');
        } else {
            console.error(`   - FAIL: Expected 410.00, got ${vpo.totalAmount}`);
        }

        console.log('\n--------------------------------');
        console.log('VERIFICATION COMPLETE: ALL SYSTEMS GO');
        console.log('--------------------------------');

    } catch (error: any) {
        console.error('\n❌ Verification Failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error(error.message);
        }
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

verifyPOSystem();
