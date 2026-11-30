import express from 'express';
import {
  adminLogin,
  requestAdminPasswordOtp,
  resetAdminPassword,
  getAdminMetrics,
  getAdminRestaurants,
  getRestaurantDossier,
  togglePromoteRestaurant,
  updateRestaurantStatus,
  deleteRestaurant,
  scheduleRestaurantRemoval,
  cancelRestaurantRemoval,
  getAdminReviews,
  deleteAdminReview,
  getAdminUsers,
  getUserDossier,
  deleteAdminUser,
  getPendingApplications,
  approveRestaurantApplication,
  approveAllRestaurantApplications,
  rejectRestaurantApplication,
  getPlatformSettings,
  updatePlatformSettings,
  getPlatformExpenses,
  addPlatformExpense,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public Admin Auth Routes
router.post('/login', adminLogin);
router.post('/request-password-otp', requestAdminPasswordOtp);
router.post('/reset-password', resetAdminPassword);

// Protected Admin Dashboard Routes
router.get('/metrics', protect, authorize('admin'), getAdminMetrics);
router.get('/restaurants', protect, authorize('admin'), getAdminRestaurants);
router.get('/restaurants/:id/dossier', protect, authorize('admin'), getRestaurantDossier);
router.patch('/restaurants/:id/promote', protect, authorize('admin'), togglePromoteRestaurant);
router.patch('/restaurants/:id/status', protect, authorize('admin'), updateRestaurantStatus);
router.delete('/restaurants/:id', protect, authorize('admin'), deleteRestaurant);
router.post('/restaurants/:id/schedule-removal', protect, authorize('admin'), scheduleRestaurantRemoval);
router.post('/restaurants/:id/cancel-removal', protect, authorize('admin'), cancelRestaurantRemoval);
router.get('/reviews', protect, authorize('admin'), getAdminReviews);
router.delete('/reviews/:id', protect, authorize('admin'), deleteAdminReview);
router.get('/users', protect, authorize('admin'), getAdminUsers);
router.get('/users/:id/dossier', protect, authorize('admin'), getUserDossier);
router.delete('/users/:id', protect, authorize('admin'), deleteAdminUser);
router.get('/restaurant-applications', protect, authorize('admin'), getPendingApplications);
router.post('/approve-all-applications', protect, authorize('admin'), approveAllRestaurantApplications);
router.post('/approve-restaurant-application/:id', protect, authorize('admin'), approveRestaurantApplication);
router.post('/reject-restaurant-application/:id', protect, authorize('admin'), rejectRestaurantApplication);
router.get('/settings', protect, authorize('admin'), getPlatformSettings);
router.put('/settings', protect, authorize('admin'), updatePlatformSettings);
router.get('/expenses', protect, authorize('admin'), getPlatformExpenses);
router.post('/expenses', protect, authorize('admin'), addPlatformExpense);

export default router;
