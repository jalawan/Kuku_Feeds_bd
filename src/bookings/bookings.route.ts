import { Hono } from 'hono'
import {getAllBookings,getBookingById,createBooking,updateBooking,deleteBooking, cancelBooking} from './bookings.controller.js'
import { bothRolesAuth, adminAuth,staffOrAdminAuth } from '../middleware/bearerAuth.js'
import { getBookingByUserId } from './bookings.controller.js'

const bookingRoutes = new Hono()

// GET all bookings (admin only)
bookingRoutes.get('/bookings', getAllBookings)

// GET a booking by ID (user can view their own, admin can view any)
bookingRoutes.get('/bookings/:booking_id',  getBookingById)

//GET a booking using user id
bookingRoutes.get('/bookings/user/:user_id',getBookingByUserId)

// POST create a new booking
bookingRoutes.post('/bookings', bothRolesAuth, createBooking)

//cancel bookings
bookingRoutes.put('/payments/bookings/:booking_id', bothRolesAuth, cancelBooking)

// PUT update a booking
bookingRoutes.put('/bookings/:booking_id', bothRolesAuth, updateBooking)

// DELETE a booking - admin only
bookingRoutes.delete('/bookings/:booking_id', deleteBooking)




export default bookingRoutes
