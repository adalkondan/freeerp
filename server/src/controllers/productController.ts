import { Response } from 'express';
import { prisma } from '../index';

export const getProducts = async (req: any, res: Response) => {
    try {
        const products = await prisma.product.findMany({
            where: { userId: req.user.id },
            include: { vendor: true },
            orderBy: { createdAt: 'desc' },
        });
        // Map back to frontend expectation if needed, but usually frontend adapts or we keep as is.
        // Frontend expects: min_stock_level, unit_price, vendor_id.
        // We should map the response too?
        // Let's modify the response to match frontend expectations.
        const mappedProducts = products.map(p => ({
            ...p,
            unit_price: Number(p.price),
            min_stock_level: p.reorderLevel,
            vendor_id: p.vendorId
        }));
        res.json(mappedProducts);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const createProduct = async (req: any, res: Response) => {
    try {
        const { unit_price, min_stock_level, vendor_id, status, ...rest } = req.body;
        const product = await prisma.product.create({
            data: {
                ...rest,
                price: unit_price,
                reorderLevel: min_stock_level,
                vendorId: vendor_id || null,
                userId: req.user.id,
            },
        });
        res.status(201).json({
            ...product,
            unit_price: Number(product.price),
            min_stock_level: product.reorderLevel,
            vendor_id: product.vendorId
        });
    } catch (error) {
        console.error("Error creating product:", error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const updateProduct = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const { unit_price, min_stock_level, vendor_id, status, ...rest } = req.body;
        const product = await prisma.product.update({
            where: { id, userId: req.user.id },
            data: {
                ...rest,
                price: unit_price,
                reorderLevel: min_stock_level,
                vendorId: vendor_id || null,
            },
        });
        res.json({
            ...product,
            unit_price: Number(product.price),
            min_stock_level: product.reorderLevel,
            vendor_id: product.vendorId
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const deleteProduct = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.product.delete({
            where: { id, userId: req.user.id },
        });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};
