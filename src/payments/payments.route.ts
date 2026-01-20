import { Hono } from 'hono'
import {getAllPayments,getPaymentById,createPaystackPayment,updatePayment,deletePayment, refundPayment} from './payments.controller.js'
import { bothRolesAuth, adminAuth,staffOrAdminAuth } from '../middleware/bearerAuth.js'
import { confirmPayment } from './payments.controller.js';

const paymentRoutes = new Hono()

// GET all payments (admin only)
paymentRoutes.get('/payments', getAllPayments)

// GET a payment by ID (user can view their own booking payments, admin can view any)
paymentRoutes.get('/payments/:payment_id', bothRolesAuth, getPaymentById)


paymentRoutes.patch( '/payments/:payment_id/confirm',  bothRolesAuth, confirmPayment);
// POST create payment
paymentRoutes.post('/payments/paystack', createPaystackPayment)

// PUT update a payment
paymentRoutes.patch('/payments/:payment_id', bothRolesAuth, updatePayment)


//get payment by booking Id
paymentRoutes.post("/payments/refund/:booking_id", refundPayment);

// DELETE a payment (admin only)
paymentRoutes.delete('/payments/:payment_id', adminAuth, deletePayment)

export default paymentRoutes
