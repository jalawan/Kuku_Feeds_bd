import { getDbPool } from "../db/dbconfig.js";
import axios from 'axios';
import { sendNotificationEmail } from "../utils/mailer/mailer.js"; // adjust path
import { getUserByIdService } from "../users/user.service.js"; // adjust path

interface User {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  contact_phone?: string | null;
  address?: string | null;
}

interface PaymentBooking {
    booking_id: number;
    user_id: number;
    vehicle_id: number;
    booking_date: Date;
    return_date: Date;
    total_amount: number;
    user?: User | null;   // <-- add this
}

interface PaymentResponse {
    payments_id: number;
    order_id: number;
    amount: number;
    payment_status: string;
    payment_method: string;
    transaction_ref: string;
    created_at: Date;
    updated_at: Date;
    booking?:PaymentBooking|null;
}

// Get all payments
export const getAllPaymentsService = async (): Promise<any[]> => {
    const db = getDbPool();
    const query = `
        SELECT p.*, 
               o.order_id AS b_order_id, b.user_id AS b_user_id, b.vehicle_id AS b_vehicle_id, b.booking_date, b.return_date, b.total_amount , b.booking_status,
               u.user_id AS u_user_id, u.first_name AS u_first_name, u.last_name AS u_last_name, u.email AS u_email,u.contact_phone AS u_contact_phone
        FROM Payments p
        LEFT JOIN Orders o ON p.order_id = o.order_id
        LEFT JOIN Users u ON o.user_id = u.user_id
        ORDER BY p.payments_id
    `;

    const result = await db.request().query(query);

    return result.recordset.map((row: any) => {
        const user = row.u_user_id ? {
            user_id: row.u_user_id,
            first_name: row.u_first_name,
            last_name: row.u_last_name,
            email: row.u_email,
            contact_phone:row.u_contact_phone,
            address:row.u_address
        } : null;

        const specs = row.vs_vehicleSpec_id ? {
            vehicleSpec_id: row.vs_vehicleSpec_id,
            manufacturer: row.manufacturer ?? null,
            model: row.model ?? null,
            transmission: row.transmission ?? null,
            year: row.year ?? null,
            fuel_type: row.fuel_type ?? null,
            engine_capacity: row.engine_capacity ?? null,
            seating_capacity: row.seating_capacity ?? null,
            color: row.color ?? null,
            features: row.features ?? null,
        } : null;

        const vehicle = row.v_vehicle_id ? {
            vehicle_id: row.v_vehicle_id,
            vehicle_spec_id: row.v_vehicle_spec_id,
            rental_rate: row.v_rental_rate,
            availability: Boolean(row.v_availability),
            specs,
        } : null;

        const order = row.o_order_id ? {
            order_id: row.o_order_id,
            user_id: row.b_user_id,
            vehicle_id: row.b_vehicle_id,
            booking_date: row.booking_date,
            return_date: row.return_date,
            total_amount: row.total_amount,
            vehicle,
            user,
        } : null;

        return {
            payments_id: row.payment_id,
            order_id: row.order_id,
            amount: row.amount,
            payment_status: row.payment_status,
            payment_date: row.payment_date,
            payment_method: row.payment_method,
            transaction_id: row.transaction_id,
            created_at: row.created_at,
            updated_at: row.updated_at,
            order,
        };
    });
};

// Get payment by ID
export const getPaymentByIdService = async (
    payment_id: number
): Promise<PaymentResponse | null> => {
    const db = getDbPool();
    const query = `
        SELECT p.*, 
               b.booking_id AS b_booking_id, b.user_id AS b_user_id, b.vehicle_id AS b_vehicle_id, b.booking_date, b.return_date, b.total_amount,b.booking_status,
               u.user_id AS u_user_id, u.first_name AS u_first_name, u.last_name AS u_last_name, u.email AS u_email,u.contact_phone AS u_contact_phone, u.address AS u_address,
               v.vehicle_id AS v_vehicle_id, v.vehicle_spec_id AS v_vehicle_spec_id, v.rental_rate AS v_rental_rate, v.availability AS v_availability,
               vs.vehicleSpec_id AS vs_vehicleSpec_id, vs.manufacturer, vs.model, vs.year, vs.fuel_type, vs.engine_capacity, vs.transmission, vs.seating_capacity, vs.color, vs.features
        FROM Payments p
        LEFT JOIN Bookings b ON p.booking_id = b.booking_id
        LEFT JOIN Users u ON b.user_id = u.user_id
        LEFT JOIN Vehicles v ON b.vehicle_id = v.vehicle_id
        LEFT JOIN VehicleSpecifications vs ON v.vehicle_spec_id = vs.vehicleSpec_id
        WHERE p.payment_id = @payment_id
    `;

    const result = await db
        .request()
        .input("payment_id", payment_id)
        .query(query);

    const row = result.recordset[0];
    if (!row) return null;

    const user = row.u_user_id ? {
        user_id: row.u_user_id,
        first_name: row.u_first_name,
        last_name: row.u_last_name,
        email: row.u_email,
        contact_phone:row.u_contact_phone,

    } : null;

    const specs = row.vs_vehicleSpec_id ? {
        vehicleSpec_id: row.vs_vehicleSpec_id,
        manufacturer: row.manufacturer ?? null,
        model: row.model ?? null,
        transmission: row.transmission ?? null,
        year: row.year ?? null,
        fuel_type: row.fuel_type ?? null,
        engine_capacity: row.engine_capacity ?? null,
        seating_capacity: row.seating_capacity ?? null,
        color: row.color ?? null,
        features: row.features ?? null,
    } : null;

    const vehicle = row.v_vehicle_id ? {
        vehicle_id: row.v_vehicle_id,
        vehicle_spec_id: row.v_vehicle_spec_id,
        rental_rate: row.v_rental_rate,
        availability: Boolean(row.v_availability),
        specs,
    } : null;

    const booking = row.b_booking_id ? {
        booking_id: row.b_booking_id,
        user_id: row.b_user_id,
        vehicle_id: row.b_vehicle_id,
        booking_date: row.booking_date,
        return_date: row.return_date,
        total_amount: row.total_amount,
        vehicle,
        user,
    } : null;

    return {
        payments_id: row.payment_id,
        order_id: row.booking_id,
        amount: row.amount,
        payment_status: row.payment_status,
        payment_method: row.payment_method,
        transaction_ref: row.transaction_ref,
        created_at: row.created_at,
        updated_at: row.updated_at,
        booking,
    };
};

export const verifyPaystackPayment = async (reference: string) => {
  try {
    const res = await axios.get(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
      }
    });
    if (res.data.status && res.data.data.status === 'success') {
      return {
        amount: res.data.data.amount / 100, // convert from kobo to KES
        paid_at: new Date(res.data.data.paid_at),
        currency: res.data.data.currency,
      };
    }
    throw new Error('Payment verification failed');
  } catch (err) {
    throw err;
  }
};

export const createPaymentService = async (
  booking_id: number,
  amount: number,
  payment_status: string,
  payment_date: Date,
  payment_method: string,
  transaction_id: string
) => {
  const db = getDbPool();
  const query = `
    INSERT INTO Payments
      (booking_id, amount, payment_status, payment_date, payment_method, transaction_id)
    VALUES
      (@booking_id, @amount, @payment_status, @payment_date, @payment_method, @transaction_id)
  `;
  await db.request()
    .input('booking_id', booking_id)
    .input('amount', amount)
    .input('payment_status', payment_status)
    .input('payment_date', payment_date)
    .input('payment_method', payment_method)
    .input('transaction_id', transaction_id)
    .query(query);

  // Fetch booking and user info
  const payment = await getPaymentByBookingIdService(booking_id);
  if (payment?.booking?.user_id) {
    try {
      const user = await getUserByIdService(payment.booking.user_id);
      if (user) {
        await sendNotificationEmail(
          user.email,
          `${user.first_name} ${user.last_name}`,
          "Payment Confirmation 💳",
          `Hi ${user.first_name}, your payment of KES ${amount} for booking ID ${booking_id} has been successfully received. Thank you!`
        );
      }
    } catch (err) {
      console.error("Error sending payment email:", err);
    }
  }
};

export const updatePaymentService = async (
  payment_id: number,
  payment_status: string
): Promise<string> => {
  const db = getDbPool();

  const query = `
    UPDATE Payments
    SET    
      payment_status = ISNULL(@payment_status, payment_status),
      updated_at = GETDATE()
    WHERE payment_id = @payment_id;
    
    -- Update booking status if payment is Completed
    DECLARE @currentStatus NVARCHAR(50);
     SELECT @currentStatus = payment_status FROM Payments WHERE payment_id = @payment_id;
    IF @currentStatus = 'Completed'
    BEGIN
        UPDATE Bookings
        SET booking_status = 'paid'
        WHERE booking_id = (SELECT booking_id FROM Payments WHERE payment_id = @payment_id);
    END
  `;

  const payment = await db
    .request()
    .input("payment_id", payment_id)
    .query(`
      SELECT p.*, b.user_id, u.first_name, u.last_name, u.email
      FROM Payments p
      JOIN Bookings b ON p.booking_id = b.booking_id
      JOIN Users u ON b.user_id = u.user_id
      WHERE p.payment_id = @payment_id
    `);

  const row = payment.recordset[0];
  if (row && payment_status === "Completed") {
    try {
      await sendNotificationEmail(
        row.email,
        `${row.first_name} ${row.last_name}`,
        "Payment Successful 💰",
        `Hi ${row.first_name},<br><br>
        Your payment of ${row.amount} was successful. Your booking is now confirmed.<br><br>
        Thank you for using our service!`
      );
    } catch (err) {
      console.error("Failed to send payment confirmation email:", err);
    }

    // Update booking status to 'paid'
    await db
      .request()
      .input("booking_id", row.booking_id)
      .input("status", "paid")
      .query(`UPDATE Bookings SET booking_status = @status WHERE booking_id = @booking_id`);
  }

  return "Payment updated successfully";
};

// UPDATE BOOKING STATUS
export const updateBookingStatusService = async (
  booking_id: number,
  status: string
): Promise<string> => {
  const db = getDbPool();
  const result = await db
    .request()
    .input("booking_id", booking_id)
    .input("status", status)
    .query(`UPDATE Bookings SET booking_status = @status WHERE booking_id = @booking_id`);

  return result.rowsAffected[0] === 1
    ? "Booking status updated successfully"
    : "Failed to update booking status";
};



// ✅ DELETE PAYMENT
export const deletePaymentService = async (
  payment_id: number
): Promise<string> => {
  const db = getDbPool();

  const result = await db
    .request()
    .input("payment_id", payment_id)
    .query("DELETE FROM Payments WHERE payment_id = @payment_id");

  return result.rowsAffected[0] === 1
    ? "Payment deleted successfully"
    : "Failed to delete payment";
};
// total revenue
export const getTotalRevenueService = async (): Promise<number> => {
  try {
    const db = getDbPool();
    const result = await db.request()
      .query("SELECT SUM(amount) AS totalRevenue FROM Payments WHERE payment_status = 'Completed'");
    return result.recordset[0].totalRevenue || 0;
  } catch (err) {
    throw err;
  }
};


export const refundPaymentService = async (
  payment_id: number,
  status: "Refunded"
): Promise<string> => {
  const db = getDbPool();

  const result = await db
    .request()
    .input("payment_id", payment_id)
    .input("status", status)
    .query(`
      UPDATE Payments
      SET payment_status = @status, updated_at = GETDATE()
      WHERE payment_id = @payment_id
    `);

  return result.rowsAffected[0] === 1
    ? "Payment refunded successfully"
    : "Failed to refund payment";
};


export const getPaymentByBookingIdService = async (booking_id: number) => {
  const db = getDbPool();
  const result = await db
    .request()
    .input("booking_id", booking_id)
    .query("SELECT * FROM Payments WHERE booking_id = @booking_id");

  return result.recordset[0] ?? null;
};

