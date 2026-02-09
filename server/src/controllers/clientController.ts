import { Response } from 'express';
import { prisma } from '../index';

export const getClients = async (req: any, res: Response) => {
    try {
        const clients = await prisma.client.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' },
        });
        res.json(clients);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const createClient = async (req: any, res: Response) => {
    try {
        const client = await prisma.client.create({
            data: {
                ...req.body,
                userId: req.user.id,
            },
        });
        res.status(201).json(client);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const updateClient = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const client = await prisma.client.update({
            where: { id, userId: req.user.id },
            data: req.body,
        });
        res.json(client);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const deleteClient = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.client.delete({
            where: { id, userId: req.user.id },
        });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};
