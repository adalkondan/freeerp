import axios from 'axios';

const API_URL = 'http://localhost:3000/api';
let token = '';

const api = axios.create({
    baseURL: API_URL,
    validateStatus: () => true // Don't throw on error status
});

async function runVerification() {
    console.log('Starting System Verification...');
    console.log('--------------------------------');

    // 1. Authentication
    console.log('\n1. Testing Authentication...');
    const email = `test.user.${Date.now()}@example.com`;
    const password = 'password123';

    // Register
    const regRes = await api.post('/auth/register', {
        email,
        password,
        name: 'Test Verify User'
    });
    console.log(`- Register: ${regRes.status === 201 ? 'PASS' : 'FAIL'} (${regRes.status})`);
    if (regRes.status !== 201) {
        console.error('Registration failed:', regRes.data);
        return;
    }

    // Login
    const loginRes = await api.post('/auth/login', { email, password });
    console.log(`- Login: ${loginRes.status === 200 ? 'PASS' : 'FAIL'} (${loginRes.status})`);
    if (loginRes.status === 200) {
        token = loginRes.data.token;
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        console.error('Login failed:', loginRes.data);
        return;
    }

    // 2. Clients
    console.log('\n2. Testing Clients...');
    const clientRes = await api.post('/clients', {
        name: 'Test Client Inc',
        email: 'client@test.com',
        phone: '123-456-7890',
        address: '123 Client St'
    });
    console.log(`- Add Client: ${clientRes.status === 201 ? 'PASS' : 'FAIL'} (${clientRes.status})`);
    if (clientRes.status === 201) console.log('  Client ID:', clientRes.data.id);

    // 3. Vendors
    console.log('\n3. Testing Vendors...');
    const vendorRes = await api.post('/vendors', {
        name: 'Test Vendor LLC',
        email: 'vendor@test.com',
        phone: '098-765-4321',
        payment_terms: 'Net 30'
    });
    console.log(`- Add Vendor: ${vendorRes.status === 201 ? 'PASS' : 'FAIL'} (${vendorRes.status})`);

    let vendorId = '';
    if (vendorRes.status === 201) {
        vendorId = vendorRes.data.id;
        console.log('  Vendor ID:', vendorId);
    }

    // 4. Products (Inventory)
    console.log('\n4. Testing Inventory...');
    if (vendorId) {
        const productRes = await api.post('/products', {
            name: 'Test Widget X',
            sku: `WID-${Date.now()}`,
            description: 'A test widget',
            category: 'Widgets',
            quantity: 100,
            unit_price: 50.00,
            cost: 30.00,
            min_stock_level: 10,
            vendor_id: vendorId
        });
        console.log(`- Add Product: ${productRes.status === 201 ? 'PASS' : 'FAIL'} (${productRes.status})`);
        if (productRes.status === 201) console.log('  Product ID:', productRes.data.id);
    } else {
        console.log('- Add Product: SKIPPED (Vendor Creation Failed)');
    }

    console.log('\n--------------------------------');
    console.log('Verification Complete');
}

runVerification().catch(console.error);
