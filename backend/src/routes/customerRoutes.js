import express from 'express';
import {
  getRestaurants,
  getRestaurantById,
  getRestaurantPhoto,
  getRestaurantLogo,
  getMenuItemImage,
  checkRestaurantAvailability,
  getRestaurantAvailableSlots,
  createBooking,
  addFoodToBooking,
  getMyHistory,
  addReview,
} from '../controllers/customerController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/restaurants', getRestaurants);
router.get('/restaurants/:id/photo/:index', getRestaurantPhoto);
router.get('/restaurants/:id/logo', getRestaurantLogo);
router.get('/menu-items/:id/image', getMenuItemImage);
router.get('/restaurants/:id/check-availability', checkRestaurantAvailability);
router.get('/restaurants/:id/available-slots', getRestaurantAvailableSlots);
router.get('/restaurants/:id', getRestaurantById);
router.post('/bookings', protect, createBooking);
router.post('/bookings/:id/add-food', protect, addFoodToBooking);
router.get('/my-history', protect, getMyHistory);
router.post('/reviews', protect, addReview);

export default router;
