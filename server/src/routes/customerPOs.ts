import express from 'express';
import { getCustomerPOs, createCustomerPO, updateCustomerPO, deleteCustomerPO } from '../controllers/customerPOController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getCustomerPOs);
router.post('/', createCustomerPO);
router.put('/:id', updateCustomerPO);
router.delete('/:id', deleteCustomerPO);

export default router;
