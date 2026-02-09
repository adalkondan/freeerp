import express from 'express';
import { getVendorPOs, createVendorPO, updateVendorPO, deleteVendorPO } from '../controllers/vendorPOController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getVendorPOs);
router.post('/', createVendorPO);
router.put('/:id', updateVendorPO);
router.delete('/:id', deleteVendorPO);

export default router;
