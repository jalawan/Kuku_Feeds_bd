import { type Context } from "hono";
import * as paymentServices from "./payments.service.js";
import { sendNotification } from "../utils/notifications.js";
import { getPaymentByIdService,getPaymentByBookingIdService, updatePaymentService, updateBookingStatusService } from "./payments.service.js";



//confirms

export const confirmPayment = async (c: Context) => {
  try {
    const payment_id = parseInt(c.req.param("payment_id"));

    // 1️⃣ Fetch payment
    const payment = await getPaymentByIdService(payment_id);
    if (!payment) return c.json({ error: "Payment not found" }, 404);

    if (payment.payment_status === "Completed") {
      return c.json({ message: "Payment already confirmed" });
    }

    // 2️⃣ Update payment to Completed
    await updatePaymentService(payment_id, "Completed");

    // 3️⃣ Update booking to paid
    if (payment.booking_id) {
      await updateBookingStatusService(payment.booking_id, "paid");

      // 4️⃣ Send notification
      if (payment.booking?.user) {
        await sendNotification(
          payment.booking.user,
          "✅ Your payment has been confirmed successfully."
        );
      }
    }

    return c.json({
      message: "Payment confirmed, booking updated, notification sent"
    });

  } catch (err) {
    console.error(err);
    return c.json({ error: "Failed to confirm payment" }, 500);
  }
};
export const refundPayment = async (c: Context) => {
  try {
    // ✅ Safely parse request body
    let body: any;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: "Invalid or missing JSON body" }, 400);
    }

    const { payment_id, amount } = body;

    if (!payment_id || !amount) {
      return c.json({ error: "payment_id and amount are required" }, 400);
    }

    // 1️⃣ Fetch the payment
    const payment = await getPaymentByIdService(payment_id);
    if (!payment) {
      return c.json({ error: "Payment not found" }, 404);
    }

    if (!payment.transaction_id) {
      return c.json({ error: "Transaction ID missing for this payment" }, 400);
    }

    // 2️⃣ Call Paystack refund
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return c.json({ error: "Paystack secret key not configured" }, 500);
    }

    const refundRes = await fetch("https://api.paystack.co/refund", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transaction: payment.transaction_id,
        amount: amount * 100,
      }),
    });

    // ✅ Safely parse Paystack response
    let refundData: any;
    const text = await refundRes.text();
    try {
      refundData = JSON.parse(text);
    } catch {
      console.error("Invalid JSON from Paystack:", text);
      return c.json({ error: "Refund service returned invalid response" }, 500);
    }

    if (!refundData.status) {
      return c.json(
        { error: "Refund failed on Paystack", details: refundData },
        400
      );
    }

    // 3️⃣ Update payment status in DB
    await updatePaymentService(payment_id, "Refunded");

    // 4️⃣ Update booking to Cancelled
    if (payment.booking_id) {
      await updateBookingStatusService(payment.booking_id, "Cancelled");
    }

    // 5️⃣ Notify user
    if (payment.booking?.user) {
      await sendNotification(
        payment.booking.user,
        `💸 Your payment of Ksh ${amount} has been refunded successfully.`
      );
    }

    return c.json({
      success: true,
      message: "Refund initiated successfully",
      refund: refundData,
    });

  } catch (err) {
    console.error("Refund error:", err);
    return c.json(
      {
        error: "Refund process failed",
        details: (err as Error).message,
      },
      500
    );
  }
};






// ✅ GET ALL PAYMENTS
export const getAllPayments = async (c: Context) => {
  try {
    const result = await paymentServices.getAllPaymentsService();

    if (result.length === 0) {
      return c.json({ message: "No payments found" }, 404);
    }

    return c.json(result);
  } catch (error: any) {
    console.error("Error fetching payments:", error.message);
    return c.json({ error: "Failed to fetch payments" }, 500);
  }
};

// ✅ GET PAYMENT BY ID
export const getPaymentById = async (c: Context) => {
  const payment_id = parseInt(c.req.param("payment_id"));

  try {
    const result = await paymentServices.getPaymentByIdService(payment_id);

    if (!result) {
      return c.json({ error: "Payment not found" }, 404);
    }

    return c.json(result);
  } catch (error) {
    console.error("Error fetching payment:", error);
    return c.json({ error: "Failed to fetch payment" }, 500);
  }
};

export const createPaystackPayment = async (c: Context) => {
  try {
    const body = await c.req.json();
    const { booking_id, payment_method, transaction_id } = body;

    if (!booking_id || !payment_method || !transaction_id) {
      return c.json({ error: 'booking_id, payment_method, and transaction_id are required' }, 400);
    }

    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) return c.json({ error: 'Paystack secret key not configured' }, 500);

    // --- 1️⃣ Verify payment with Paystack ---
    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${transaction_id}`,
      {
        method: 'GET',
        headers: { Authorization: `Bearer ${secretKey}` }
      }
    );

    const verifyData = await verifyRes.json();
    if (!verifyData.status || verifyData.data.status !== 'success') {
      return c.json({ error: 'Payment verification failed' }, 400);
    }

    const amount = verifyData.data.amount / 100;

    // --- 2️⃣ Record payment ---
    await paymentServices.createPaymentService(
      booking_id,
      amount,
      'Completed',
      new Date(),
      payment_method,
      transaction_id
    );

    // --- 3️⃣ Update booking ---
    await paymentServices.updateBookingStatusService(booking_id, 'paid');

    return c.json({ message: 'Payment verified and recorded successfully' });

  } catch (error: any) {
    console.error('Error verifying Paystack payment:', error);
    return c.json({ error: 'Failed to verify or record payment' }, 500);
  }
};


// ✅ UPDATE PAYMENT (PARTIAL UPDATE SUPPORTED)
export const updatePayment = async (c: Context) => {
  try {
    const payment_id = parseInt(c.req.param("payment_id"));
    const body = await c.req.json();

    const exists = await paymentServices.getPaymentByIdService(payment_id);
    if (!exists) {
      return c.json({ error: "Payment not found" }, 404);
    }

    const response = await paymentServices.updatePaymentService(payment_id, body.payment_status  );

    if(response === "Failed to update payment"){
       return c.json({ error: response });
    }

    return c.json({ message: response });
  } catch (error) {
    console.error("Error updating payment:", error);
    return c.json({ error: "Failed to update payment" }, 500);
  }
};

// ✅ DELETE PAYMENT
export const deletePayment = async (c: Context) => {
  const payment_id = parseInt(c.req.param("payment_id"));

  try {
    const exists = await paymentServices.getPaymentByIdService(payment_id);
    if (!exists) {
      return c.json({ error: "Payment not found" }, 404);
    }

    const response =
      await paymentServices.deletePaymentService(payment_id);

    return c.json({ message: response });
  } catch (error) {
    console.error("Error deleting payment:", error);
    return c.json({ error: "Failed to delete payment" }, 500);
  }
};




export const getPaymentByBookingId = async (c: Context) => {
  const booking_id = Number(c.req.param('booking_id'));
  if (!booking_id) {
    return c.json({ success: false, message: 'Invalid booking ID' }, 400);
  }

  try {
    const payment = await getPaymentByBookingIdService(booking_id);

    if (!payment) {
      // Always return JSON even if no payment exists
      return c.json({ success: false, message: 'No payment found' }, 404);
    }

    return c.json({ success: true, payment }); // Always valid JSON
  } catch (err) {
    console.error('Refund fetch error:', err);
    return c.json(
      { success: false, message: 'Failed to fetch payment', details: (err as Error).message },
      500
    );
  }
};
