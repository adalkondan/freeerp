import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth';
import clientRoutes from './routes/clients';
import vendorRoutes from './routes/vendors';
import productRoutes from './routes/products';
import customerPORoutes from './routes/customerPOs';
import vendorPORoutes from './routes/vendorPOs';
import paymentRoutes from './routes/payments';
import dashboardRoutes from './routes/dashboard';
import chatRoutes from './routes/chat';

import uploadRoutes from './routes/upload';
import path from 'path';
import { startCronJobs } from './services/cronService'; // Add Import

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/products', productRoutes);
app.use('/api/customer-pos', customerPORoutes);
app.use('/api/vendor-pos', vendorPORoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/upload', uploadRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// Database check
app.get('/db-check', async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({ status: 'connected' });
    } catch (error) {
        console.error('Database connection failed:', error);
        res.status(500).json({ status: 'error', message: 'Database connection failed' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
    startCronJobs(); // Start automation
});

export { app, prisma };
