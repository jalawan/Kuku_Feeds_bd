import { type Context } from "hono";
import * as bookingServices from "./bookings.service.js";
import { cancelBookingService } from "./bookings.service.js";
import { sendNotification } from "../utils/notifications.js";
import { getPaymentByIdService, updatePaymentService } from "../payments/payments.service.js";

// Get all bookings
export const getAllBookings = async (c: Context) => {
    try {
        const result = await bookingServices.getAllBookingsService();
console.log(result)
        if (result.length === 0) {
            return c.json({ message: 'No bookings found' }, 404);
        }

        return c.json(result);
    } catch (error: any) {
        console.error('Error fetching bookings:', error.message);
        return c.json({ error: 'Failed to fetch bookings' }, 500);
    }
};

////get booking by userID

export const getBookingByUserId = async (c: Context) => {
  try {
    const user_id = parseInt(c.req.param("user_id"));

    if (isNaN(user_id)) {
      return c.json({ message: "Invalid user ID" }, 400);
    }

    const result = await bookingServices.getBookingsByUserIdService(user_id);

    if (!result || result.length === 0) {
      return c.json({ message: "No bookings found for this user" }, 404);
    }

    return c.json(result, 200);
  } catch (error: any) {
    console.error(error);
    return c.json(
      { message: "Failed to fetch bookings", error: error.message },
      500
    );
  }
};


// Get booking by ID
export const getBookingById = async (c: Context) => {
    const booking_id = parseInt(c.req.param("booking_id"));
console.log(booking_id)
    try {
        const result = await bookingServices.getBookingByIdService(booking_id);

        if (result === null) {
            return c.json({ error: 'Booking not found' }, 404);
        }

        return c.json(result);
    } catch (error) {
        console.error('Error fetching booking:', error);
        return c.json({ error: 'Failed to fetch booking' }, 500);
    }
};

// Create booking
export const createBooking = async (c: Context) => {
    try {
        const body = await c.req.json();

        const response = await bookingServices.createBookingService(
            body.user_id,
            body.vehicle_id,
            body.booking_date,
            body.return_date,
            body.total_amount
        );

        return c.json({ message: response });
    } catch (error) {
        console.error("Error creating booking:", error);
        return c.json({ error: "Failed to create booking" }, 500);
    }
};

// Update booking
export const updateBooking = async (c: Context) => {
    try {
        const booking_id = parseInt(c.req.param("booking_id"));
        const body = await c.req.json();

        const exists = await bookingServices.getBookingByIdService(booking_id);
        if (exists === null) {
            return c.json({ error: 'Booking not found' }, 404);
        }

        const response = await bookingServices.updateBookingService(
            booking_id,
            body.booking_date,
            body.return_date,
            body.total_amount,
            body.booking_status
        );

        return c.json({ message: response });
    } catch (error) {
        console.error("Error updating booking:", error);
        return c.json({ error: "Failed to update booking" }, 500);
    }
};

// Delete booking
export const deleteBooking = async (c: Context) => {
    const booking_id = parseInt(c.req.param("booking_id"));

    try {
        const exists = await bookingServices.getBookingByIdService(booking_id);
        if (exists === null) {
            return c.json({ error: 'Booking not found' }, 404);
        }

        const response = await bookingServices.deleteBookingService(booking_id);

        return c.json({ message: response });
    } catch (error) {
        console.error("Error deleting booking:", error);
        return c.json({ error: "Failed to delete booking" }, 500);
    }
};




// POST /api/bookings/:booking_id/cancel
export const cancelBooking = async (c: Context) => {
  try {
    const booking_id = parseInt(c.req.param("booking_id"));

    // 1️⃣ Fetch payment for this booking
    const payment = await getPaymentByIdService(booking_id);
    if (!payment) return c.json({ error: "Payment not found" }, 404);

    // 2️⃣ Only allow cancel if paid
    if (payment.payment_status !== "Completed") {
      return c.json({ error: "Booking cannot be cancelled before payment" }, 400);
    }

    // 3️⃣ Process refund (example with Paystack)
    // Make sure you have your Paystack key set in env
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) return c.json({ error: "Paystack key not configured" }, 500);

    const refundRes = await fetch("https://api.paystack.co/refund", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transaction: payment.transaction_id,
        amount: payment.amount * 100, // amount in kobo
      }),
    });

    const refundData = await refundRes.json();
    if (!refundData.status) {
      return c.json({ error: "Refund failed", details: refundData }, 500);
    }

    // 4️⃣ Update payment status in DB
    await updatePaymentService(payment.payment_id, "Refunded");

    // 5️⃣ Update booking status in DB
    await cancelBookingService(booking_id);

    // 6️⃣ Send notification to user
    if (payment.booking?.user) {
      await sendNotification(
        payment.booking.user,
        "💸 Your booking has been cancelled and refund has been initiated."
      );
    }

    return c.json({ message: "Booking cancelled and refund initiated successfully" });

  } catch (err: unknown) {
    console.error("Cancel booking error:", err);
    return c.json({ error: "Failed to cancel booking" }, 500);
  }
};

