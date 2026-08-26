import { isRole, isUser } from '@/auth/v1/user/middleware';
import express from 'express';
import GeofenceBoundaryController from './controller';

const router = express.Router();

router.post('/:companyId', [isUser, isRole(['companyAdmin'])], GeofenceBoundaryController.create); // Create a boundary
router.patch('/:companyId/:id', [isUser, isRole(['companyAdmin'])], GeofenceBoundaryController.update); // Update a boundary by id
router.delete('/:companyId/:id', [isUser, isRole(['companyAdmin'])], GeofenceBoundaryController.delete); // Delete a boundary by id

export default router;
