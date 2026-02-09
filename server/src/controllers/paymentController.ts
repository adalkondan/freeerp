import { Response } from 'express';
import { prisma } from '../index';

export const getPayments = async (req: any, res: Response) => {
    try {
        const payments = await prisma.payment.findMany({
            where: { userId: req.user.id },
            include: { transaction: true, customerPo: true, client: true },
            orderBy: { createdAt: 'desc' },
        });

        const mappedPayments = payments.map(p => ({
            ...p,
            amount: Number(p.amount),
            outstandingBalance: p.outstandingBalance ? Number(p.outstandingBalance) : 0,
            invoice_number: p.invoiceNumber,
            client_id: p.clientId,
            payment_date: p.paymentDate,
            payment_method: p.paymentMethod
        }));

        res.json(mappedPayments);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const createPayment = async (req: any, res: Response) => {
    try {
        const { invoice_number, client_id, payment_date, payment_method, ...rest } = req.body;

        const payment = await prisma.payment.create({
            data: {
                ...rest,
                invoiceNumber: invoice_number,
                clientId: client_id,
                paymentDate: new Date(payment_date),
                paymentMethod: payment_method,
                userId: req.user.id,
            },
            include: { client: true }
        });

        res.status(201).json({
            ...payment,
            amount: Number(payment.amount),
            outstandingBalance: payment.outstandingBalance ? Number(payment.outstandingBalance) : 0,
            invoice_number: payment.invoiceNumber,
            client_id: payment.clientId,
            payment_date: payment.paymentDate,
            payment_method: payment.paymentMethod
        });
    } catch (error) {
        console.error("Error creating payment:", error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const updatePayment = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const { invoice_number, client_id, payment_date, payment_method, ...rest } = req.body;

        const payment = await prisma.payment.update({
            where: { id, userId: req.user.id },
            data: {
                ...rest,
                invoiceNumber: invoice_number,
                clientId: client_id,
                paymentDate: new Date(payment_date),
                paymentMethod: payment_method,
            },
            include: { client: true }
        });

        res.json({
            ...payment,
            amount: Number(payment.amount),
            outstandingBalance: payment.outstandingBalance ? Number(payment.outstandingBalance) : 0,
            invoice_number: payment.invoiceNumber,
            client_id: payment.clientId,
            payment_date: payment.paymentDate,
            payment_method: payment.paymentMethod
        });
    } catch (error) {
        console.error("Error updating payment:", error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const deletePayment = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.payment.delete({
            where: { id, userId: req.user.id },
        });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};
