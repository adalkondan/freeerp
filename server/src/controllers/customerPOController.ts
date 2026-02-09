import { Response } from 'express';
import { prisma } from '../index';

export const getCustomerPOs = async (req: any, res: Response) => {
    try {
        const pos = await prisma.customerPurchaseOrder.findMany({
            where: { userId: req.user.id },
            include: {
                client: true,
                items: { include: { product: true } }
            },
            orderBy: { createdAt: 'desc' },
        });
        const mappedPOs = pos.map(p => ({
            ...p,
            po_number: p.poNumber,
            client_id: p.clientId,
            order_date: p.poDate,
            due_date: p.dueDate,
            tax_amount: Number(p.taxAmount),
            transport_amount: Number(p.transportAmount),
            total_amount: Number(p.totalAmount),
            document_url: p.documentUrl
        }));
        res.json(mappedPOs);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const createCustomerPO = async (req: any, res: Response) => {
    try {
        const { items, tax_amount, transport_amount, po_number, client_id, order_date, due_date, status, description, notes, document_url } = req.body;

        // Calculate totals
        const tax = Number(tax_amount) || 0;
        const transport = Number(transport_amount) || 0;

        // Calculate items total
        let itemsTotal = 0;
        const itemsData = (items || []).map((item: any) => {
            const lineTotal = Number(item.quantity) * Number(item.unit_price);
            itemsTotal += lineTotal;
            return {
                productId: item.product_id || null,
                description: item.description,
                quantity: Number(item.quantity),
                unitPrice: Number(item.unit_price),
                uom: item.uom || 'Nos',
                lineTotal: lineTotal
            };
        });

        const totalAmount = itemsTotal + tax + transport;

        const po = await prisma.customerPurchaseOrder.create({
            data: {
                poNumber: po_number,
                clientId: client_id,
                poDate: new Date(order_date),
                dueDate: due_date ? new Date(due_date) : null,
                status: status || 'Pending',
                description: description,
                notes: notes,
                userId: req.user.id,
                amount: itemsTotal,
                taxAmount: tax,
                transportAmount: transport,
                totalAmount: totalAmount,
                documentUrl: document_url,
                items: {
                    create: itemsData
                }
            },
            include: { items: true }
        });
        res.status(201).json({
            ...po,
            po_number: po.poNumber,
            client_id: po.clientId,
            order_date: po.poDate,
            due_date: po.dueDate,
            tax_amount: Number(po.taxAmount),
            transport_amount: Number(po.transportAmount),
            total_amount: Number(po.totalAmount),
            document_url: po.documentUrl
        });
    } catch (error) {
        console.error("Error creating customer PO:", error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const updateCustomerPO = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const { items, tax_amount, transport_amount, po_number, client_id, order_date, due_date, status, description, notes, document_url } = req.body;

        const tax = Number(tax_amount) || 0;
        const transport = Number(transport_amount) || 0;

        // Transaction to update items
        const result = await prisma.$transaction(async (prisma) => {
            // 1. Delete existing items
            await prisma.customerPurchaseOrderItem.deleteMany({
                where: { poId: id }
            });

            // 2. Calculate new totals and prepare items
            let itemsTotal = 0;
            const itemsData = (items || []).map((item: any) => {
                const lineTotal = Number(item.quantity) * Number(item.unit_price);
                itemsTotal += lineTotal;
                return {
                    poId: id,
                    productId: item.product_id || null,
                    description: item.description,
                    quantity: Number(item.quantity),
                    unitPrice: Number(item.unit_price),
                    uom: item.uom || 'Nos',
                    lineTotal: lineTotal
                };
            });

            const totalAmount = itemsTotal + tax + transport;

            // 3. Update PO and create new items
            const updatedPO = await prisma.customerPurchaseOrder.update({
                where: { id, userId: req.user.id },
                data: {
                    poNumber: po_number,
                    clientId: client_id,
                    poDate: order_date ? new Date(order_date) : undefined,
                    dueDate: due_date ? new Date(due_date) : null,
                    status: status,
                    description: description,
                    notes: notes,
                    amount: itemsTotal,
                    taxAmount: tax,
                    transportAmount: transport,
                    totalAmount: totalAmount,
                    documentUrl: document_url,
                    items: {
                        create: itemsData
                    }
                },
                include: { items: true }
            });

            return updatedPO;
        });

        res.json({
            ...result,
            po_number: result.poNumber,
            client_id: result.clientId,
            order_date: result.poDate,
            due_date: result.dueDate,
            tax_amount: Number(result.taxAmount),
            transport_amount: Number(result.transportAmount),
            total_amount: Number(result.totalAmount),
            document_url: result.documentUrl
        });
    } catch (error) {
        console.error("Error updating customer PO:", error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const deleteCustomerPO = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.customerPurchaseOrder.delete({
            where: { id, userId: req.user.id },
        });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};
