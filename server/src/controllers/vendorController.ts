import { Response } from 'express';
import { prisma } from '../index';

export const getVendors = async (req: any, res: Response) => {
    try {
        const vendors = await prisma.vendor.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' },
        });
        const mappedVendors = vendors.map(v => ({
            ...v,
            payment_terms: v.paymentTerms,
            contact_person: v.contactPerson,
            vendor_code: v.code,
            pan: v.pan,
            gst: v.gst,
            bank_name: v.bankName,
            bank_account_no: v.bankAccountNo,
            bank_ifsc: v.bankIfsc,
            mobile_no: v.mobile,
        }));
        res.json(mappedVendors);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const createVendor = async (req: any, res: Response) => {
    try {
        const {
            payment_terms, contact_person, vendor_code, pan, gst,
            bank_name, bank_account_no, bank_ifsc, mobile_no,
            ...rest
        } = req.body;
        const vendor = await prisma.vendor.create({
            data: {
                ...rest,
                paymentTerms: payment_terms,
                contactPerson: contact_person,
                code: vendor_code || null,
                pan,
                gst,
                bankName: bank_name,
                bankAccountNo: bank_account_no,
                bankIfsc: bank_ifsc,
                mobile: mobile_no,
                userId: req.user.id,
            },
        });
        res.status(201).json({
            ...vendor,
            payment_terms: vendor.paymentTerms,
            contact_person: vendor.contactPerson,
            vendor_code: vendor.code,
            pan: vendor.pan,
            gst: vendor.gst,
            bank_name: vendor.bankName,
            bank_account_no: vendor.bankAccountNo,
            bank_ifsc: vendor.bankIfsc,
            mobile_no: vendor.mobile,
        });
    } catch (error) {
        console.error("Error creating vendor:", error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const updateVendor = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const {
            payment_terms, contact_person, vendor_code, pan, gst,
            bank_name, bank_account_no, bank_ifsc, mobile_no,
            ...rest
        } = req.body;
        const vendor = await prisma.vendor.update({
            where: { id, userId: req.user.id },
            data: {
                ...rest,
                paymentTerms: payment_terms,
                contactPerson: contact_person,
                code: vendor_code || null,
                pan,
                gst,
                bankName: bank_name,
                bankAccountNo: bank_account_no,
                bankIfsc: bank_ifsc,
                mobile: mobile_no,
            },
        });
        res.json({
            ...vendor,
            payment_terms: vendor.paymentTerms,
            contact_person: vendor.contactPerson,
            vendor_code: vendor.code,
            pan: vendor.pan,
            gst: vendor.gst,
            bank_name: vendor.bankName,
            bank_account_no: vendor.bankAccountNo,
            bank_ifsc: vendor.bankIfsc,
            mobile_no: vendor.mobile,
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const deleteVendor = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.vendor.delete({
            where: { id, userId: req.user.id },
        });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};
