import { isRole, isUser } from '@/auth/v1/user/middleware';
import express from 'express';
import GeofenceZoneController from './controller';

const router = express.Router();

router.get('/:companyId', [isUser, isRole(['companyAdmin'])], GeofenceZoneController.retrieve); // Retrieve a geofence zone
router.post('/:companyId', [isUser, isRole(['companyAdmin'])], GeofenceZoneController.create); // Create a geofence zone with client info id

export default router;
