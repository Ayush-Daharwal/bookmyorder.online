import express from 'express';
import {
  submitRestaurantApplication,
  checkApplicationStatus,
  completeOnboarding,
  updateSeatingBreakdown,
  partnerLogin,
  getPartnerAnalytics,
  registerRestaurant,
  getMyRestaurant,
  saveMenuItem,
  getMenuByRestaurant,
  deleteMenuItem,
  getKdsOrders,
  updateOrderStatus,
  createWalkInBooking,
  releaseTable,
  verifyOwnerPassword,
  getStaffList,
  createStaff,
  updateStaff,
  deleteStaff,
  resendStaffVerification,
  getAttendance,
  markAttendance,
  markBulkAttendance,
  getMonthlyPayroll,
  calculateMonthlyPayroll,
  dispatchPayslipEmail,
} from '../controllers/providerController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register-application', submitRestaurantApplication);
router.get('/application-status', checkApplicationStatus);
router.post('/complete-onboarding', completeOnboarding);
router.put('/seating-breakdown', protect, requireRole(['provider', 'admin']), updateSeatingBreakdown);
router.post('/partner-login', partnerLogin);
router.get('/partner-analytics', getPartnerAnalytics);
router.post('/register-restaurant', protect, registerRestaurant);

router.get('/my-restaurant', protect, getMyRestaurant);
router.post('/menu-items', protect, requireRole(['provider', 'admin']), saveMenuItem);
router.get('/menu-items/:restaurantId', getMenuByRestaurant);
router.delete('/menu-items/:id', protect, requireRole(['provider', 'admin']), deleteMenuItem);
router.get('/kds/:restaurantId', protect, requireRole(['provider', 'admin']), getKdsOrders);
router.patch('/orders/:orderId/status', protect, requireRole(['provider', 'admin']), updateOrderStatus);
router.post('/walkin-booking', protect, requireRole(['provider', 'admin']), createWalkInBooking);
router.post('/release-table', protect, requireRole(['provider', 'admin']), releaseTable);
router.post('/verify-owner-password', protect, verifyOwnerPassword);

// Staff Management Routes (Protected by provider/admin role & owner password verification)
router.get('/staff/:restaurantId', protect, requireRole(['provider', 'admin']), getStaffList);
router.post('/staff', protect, requireRole(['provider', 'admin']), createStaff);
router.post('/staff/:id/resend-verification', protect, requireRole(['provider', 'admin']), resendStaffVerification);
router.put('/staff/:id', protect, requireRole(['provider', 'admin']), updateStaff);
router.delete('/staff/:id', protect, requireRole(['provider', 'admin']), deleteStaff);

// Staff Attendance Routes
router.get('/attendance/:restaurantId', protect, requireRole(['provider', 'admin']), getAttendance);
router.post('/attendance', protect, requireRole(['provider', 'admin']), markAttendance);
router.post('/attendance/bulk', protect, requireRole(['provider', 'admin']), markBulkAttendance);

// Monthly Payroll & Payslip Dispatch Routes
router.get('/payroll/:restaurantId', protect, requireRole(['provider', 'admin']), getMonthlyPayroll);
router.post('/payroll/calculate', protect, requireRole(['provider', 'admin']), calculateMonthlyPayroll);
router.post('/payroll/send-email', protect, requireRole(['provider', 'admin']), dispatchPayslipEmail);

export default router;

