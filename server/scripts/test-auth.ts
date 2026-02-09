
async function testAuth() {
    const baseUrl = 'http://localhost:3000/api/auth';
    const testUser = {
        email: `test${Date.now()}@example.com`,
        password: 'password123',
        name: 'Test User'
    };

    console.log('Testing Registration...');
    try {
        const registerResponse = await fetch(`${baseUrl}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testUser)
        });

        const registerData = await registerResponse.json();
        console.log('Register Status:', registerResponse.status);
        console.log('Register Response:', registerData);

        if (!registerResponse.ok) throw new Error('Registration failed');

        const token = registerData.token;
        console.log('\nTesting Login...');
        const loginResponse = await fetch(`${baseUrl}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: testUser.email, password: testUser.password })
        });

        const loginData = await loginResponse.json();
        console.log('Login Status:', loginResponse.status);
        console.log('Login Response:', loginData);

        if (!loginResponse.ok) throw new Error('Login failed');

        console.log('\nTesting Get Me...');
        const meResponse = await fetch(`${baseUrl}/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const meData = await meResponse.json();
        console.log('Me Status:', meResponse.status);
        console.log('Me Response:', meData);

    } catch (error) {
        console.error('Test failed:', error);
    }
}

testAuth();
