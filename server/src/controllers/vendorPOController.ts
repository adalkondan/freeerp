import { Response } from 'express';
import { prisma } from '../index';

export const getVendorPOs = async (req: any, res: Response) => {
    try {
        const pos = await prisma.vendorPurchaseOrder.findMany({
            where: { userId: req.user.id },
            include: {
                vendor: true,
                customerPo: true,
                items: { include: { product: true } }
            },
            orderBy: { createdAt: 'desc' },
        });
        const mappedPOs = pos.map(p => ({
            ...p,
            po_number: p.poNumber,
            vendor_id: p.vendorId,
            customer_po_id: p.customerPoId,
            order_date: p.poDate,
            expected_delivery_date: p.expectedDeliveryDate,
            tax_amount: Number(p.taxAmount),
            transport_amount: Number(p.transportAmount),
            amount_in_advance: Number(p.amountInAdvance),
            total_amount: Number(p.totalAmount),
            customerPo: p.customerPo ? { ...p.customerPo, po_number: p.customerPo.poNumber } : null,
            items: p.items.map(item => ({
                ...item,
                product_id: item.productId,
                quantity: Number(item.quantity),
                unit_price: Number(item.unitPrice),
                line_total: Number(item.lineTotal),
                drawing_no: item.drawingNo,
                uom: item.uom
            }))
        }));
        res.json(mappedPOs);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const createVendorPO = async (req: any, res: Response) => {
    try {
        const { items, tax_amount, transport_amount, amount_in_advance, customer_po_id, po_number, vendor_id, order_date, expected_delivery_date, status, notes } = req.body;

        const tax = Number(tax_amount) || 0;
        const transport = Number(transport_amount) || 0;
        const advance = Number(amount_in_advance) || 0;

        let itemsTotal = 0;
        const itemsData = (items || [])
            .filter((item: any) => item.product_id)
            .map((item: any) => {
                const lineTotal = Number(item.quantity) * Number(item.unit_price);
                itemsTotal += lineTotal;
                return {
                    productId: item.product_id,
                    quantity: Number(item.quantity),
                    unitPrice: Number(item.unit_price),
                    lineTotal: lineTotal,
                    drawingNo: item.drawing_no,
                    uom: item.uom || 'Nos'
                };
            });

        const totalAmount = itemsTotal + tax + transport;

        const po = await prisma.vendorPurchaseOrder.create({
            data: {
                poNumber: po_number,
                vendorId: vendor_id,
                poDate: new Date(order_date),
                expectedDeliveryDate: expected_delivery_date ? new Date(expected_delivery_date) : null,
                status: status || 'Draft',
                notes: notes,
                userId: req.user.id,
                customerPoId: customer_po_id || null, // Ensure null if empty string
                taxAmount: tax,
                transportAmount: transport,
                amountInAdvance: advance,
                totalAmount: totalAmount,
                items: {
                    create: itemsData
                }
            },
            include: { items: true }
        });
        res.status(201).json({
            ...po,
            po_number: po.poNumber,
            vendor_id: po.vendorId,
            customer_po_id: po.customerPoId,
            order_date: po.poDate,
            expected_delivery_date: po.expectedDeliveryDate,
            tax_amount: Number(po.taxAmount),
            transport_amount: Number(po.transportAmount),
            amount_in_advance: Number(po.amountInAdvance),
            total_amount: Number(po.totalAmount)
        });
    } catch (error: any) {
        console.error("Error creating vendor PO:", error);
        res.status(500).json({ error: error.message || 'Server error' });
    }
};

export const updateVendorPO = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const { items, tax_amount, transport_amount, amount_in_advance, customer_po_id, po_number, vendor_id, order_date, expected_delivery_date, status, notes } = req.body;

        const tax = Number(tax_amount) || 0;
        const transport = Number(transport_amount) || 0;
        const advance = Number(amount_in_advance) || 0;

        const result = await prisma.$transaction(async (prisma) => {
            await prisma.vendorPurchaseOrderItem.deleteMany({
                where: { poId: id }
            });

            let itemsTotal = 0;
            const itemsData = (items || [])
                .filter((item: any) => item.product_id) // Filter items without product_id
                .map((item: any) => {
                    const lineTotal = Number(item.quantity) * Number(item.unit_price);
                    itemsTotal += lineTotal;
                    return {
                        // poId: id, // Removed explicit poId since it's inferred in nested create
                        productId: item.product_id,
                        quantity: Number(item.quantity),
                        unitPrice: Number(item.unit_price),
                        lineTotal: lineTotal,
                        drawingNo: item.drawing_no,
                        uom: item.uom || 'Nos'
                    };
                });

            const totalAmount = itemsTotal + tax + transport;

            const updatedPO = await prisma.vendorPurchaseOrder.update({
                where: { id, userId: req.user.id },
                data: {
                    poNumber: po_number,
                    vendorId: vendor_id,
                    poDate: new Date(order_date),
                    expectedDeliveryDate: expected_delivery_date ? new Date(expected_delivery_date) : null,
                    status: status,
                    notes: notes,
                    customerPoId: customer_po_id || null,
                    taxAmount: tax,
                    transportAmount: transport,
                    amountInAdvance: advance,
                    totalAmount: totalAmount,
                    items: {
                        create: itemsData
                    }
                },
                include: { items: true }
            });
            return {
                ...updatedPO,
                po_number: updatedPO.poNumber,
                vendor_id: updatedPO.vendorId,
                customer_po_id: updatedPO.customerPoId,
                order_date: updatedPO.poDate,
                expected_delivery_date: updatedPO.expectedDeliveryDate,
                tax_amount: Number(updatedPO.taxAmount),
                transport_amount: Number(updatedPO.transportAmount),
                amount_in_advance: Number(updatedPO.amountInAdvance),
                total_amount: Number(updatedPO.totalAmount)
            };
        });
        res.json(result);
    } catch (error: any) {
        console.error("Error updating vendor PO:", error);
        res.status(500).json({ error: error.message || 'Server error' });
    }
};

export const deleteVendorPO = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.vendorPurchaseOrder.delete({
            where: { id, userId: req.user.id },
        });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};
