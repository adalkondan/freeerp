import { Request, Response } from 'express';
import { prisma } from '../index';

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;

        const [
            allProducts,
            totalClients,
            totalVendors,
            revenueResult,
            pendingOrders,
            recentSalesOrders
        ] = await Promise.all([
            prisma.product.findMany({ where: { userId } }),
            prisma.client.count({ where: { userId } }),
            prisma.vendor.count({ where: { userId } }),
            prisma.payment.aggregate({
                where: { userId, status: 'Completed' },
                _sum: { amount: true }
            }),
            prisma.customerPurchaseOrder.count({
                where: { userId, status: 'Pending' }
            }),
            prisma.customerPurchaseOrder.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                take: 5,
                include: { client: true }
            })
        ]);

        const totalProducts = allProducts.length;
        const totalRevenue = revenueResult._sum.amount ? Number(revenueResult._sum.amount) : 0;

        // Calculate low stock products using reorderLevel
        const lowStockProducts = allProducts.filter(p => p.quantity <= p.reorderLevel).length;

        // Calculate inventory value
        // unit_price in schema is 'price' field? Let's check schema.
        // Schema says: price Decimal @default(0)
        // Schema also says: cost Decimal... usually inventory value is based on cost or price. 
        // Dashboard.tsx says "Inventory Value", usually implies asset value (cost) or retail value (price).
        // Previous code used `unit_price`. Schema has `price` and `cost`.
        // Let's use `price` for now as per previous attempt, but strictly it is `p.price`.

        const inventoryValue = allProducts.reduce((sum: number, p) => {
            return sum + (p.quantity * Number(p.cost || 0));
        }, 0);

        res.json({
            totalProducts,
            lowStockProducts,
            totalClients,
            totalVendors,
            inventoryValue,
            totalRevenue,
            pendingOrders,
            recentSalesOrders
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
};
