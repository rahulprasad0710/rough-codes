import { isUser } from '@/auth/v1/user/middleware';
import express from 'express';
import MapController from './controller';

const router = express.Router();

router.get('/locations', [isUser], MapController.locations); // Search locations by query
router.get('/map', [isUser], MapController.map); // Get the map JSON

export default router;
