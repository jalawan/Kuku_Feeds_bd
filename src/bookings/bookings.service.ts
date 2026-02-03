import { getDbPool } from "../db/dbconfig.js";
import { refundPaymentService } from "../payments/payments.service.js"; 
import { getUserByIdService } from "../users/user.service.js"; // adjust path
import { sendNotificationEmail } from "../utils/mailer/mailer.js"; // adjust path

interface BookingResponse {
    booking_id: number;
    user_id: number;
    feed_id: number;
    booking_date: Date;
    total_amount: number;
    booking_status: string;
    created_at: Date;
    updated_at: Date;
}

// Get all bookings
export const getAllBookingsService = async (): Promise<any[]> => {
    const db = getDbPool();
    const query = `
        SELECT b.*, 
               u.user_id AS u_user_id, u.first_name AS u_first_name, u.last_name AS u_last_name, u.email AS u_email,u.contact_phone AS u_contact_phone,
               f.feed_id AS f_feed_id, f.price AS f_price, f.stock AS f_stock,f.is_active AS f_is_active,
               o.order_id AS o_order_id, o.total_amount AS o_total_amount ,o.payment_method AS o_payment_method, o.status AS o_status
        FROM Bookings b
        LEFT JOIN Users u ON b.user_id = u.user_id
        LEFT JOIN Feeds f ON b.feed_id = f.feed_id
        LEFT JOIN Orders o ON u.user_id = o.order_id
        
        ORDER BY b.created_at DESC
    `;

    const result = await db.request().query(query);

    return result.recordset.map((row: any) => {
        const user = row.u_user_id ? {
            user_id: row.u_user_id,
            first_name: row.u_first_name,
            last_name: row.u_last_name,
            email: row.u_email,
            contact_phone: row.u_contact_phone,
        } : null;

        const orders = row.o_order_id ? {
            order_id: row.o_order_id,
            total_amount: row.total_amount ?? null,
            payment_method: row.payment_method ?? null,
            status: row.status?? null,
        } : null;

        const feed = row.f_feed_id ? {
            feed_id: row.f_feed_id,
            order_items_id: row.oi_order_items_id,
            is_active: Boolean(row.f_is_active),
            orders,
        } : null;

        return {
            booking_id: row.booking_id,
            user_id: row.user_id,
            feed_id: row.feed_id,
            total_amount: row.total_amount,
            status: row.status,
            created_at: row.created_at,
            updated_at: row.updated_at,
            user,
            feed,
        };
    });
};

// get booking by user ID
export const getBookingsByUserIdService = async (user_id: number): Promise<any[] | null> => {
    try {
        const db = getDbPool();
        const query = `
            SELECT
                b.booking_id, b.user_id, b.feed_id, b.status,b.quantity,
                 u.user_id AS u_user_id, u.first_name, u.last_name, u.email,  u.contact_phone,
                f.feed_id AS f_feed_id, f.feed_name AS f_feed_name, f.feed_type AS f_feed_type, f.price AS f_price, f.stock AS f_stock, f.description AS f_description,f.is_active AS f_is_active
                
            FROM Bookings b
            LEFT JOIN users u ON b.user_id = u.user_id 
            LEFT JOIN Feeds f ON b.feed_id = f.feed_id
            WHERE b.user_id = @user_id
            ORDER BY b.booking_id DESC
        `;

        const result = await db
            .request()
            .input("user_id", user_id)
            .query(query);

        if (result.recordset.length === 0) return null;

        // Map to cleaner structure
        return result.recordset.map((row: any) => ({
            booking_id: row.booking_id,
            user_id: row.user_id,
            total_amount: row.total_amount,
            status: row.status,
            user: {
                user_id: row.u_user_id,
                first_name: row.first_name,
                last_name: row.last_name,
                email: row.email,
                contact_phone: row.contact_phone,
                address: row.address
            },
            feed: {
                feed_id: row.f_feed_id,
                feed_name: row.f_feed_name,
                feed_type:row.f_feed_type,
                price:row.f_price,
                stock:row.f_stock,
                description:row.f_description,
                is_active: row.f_is_active
            }
        }));

    } catch (error) {
        throw error;
    }
};



// Get booking by  booking ID
export const getBookingByIdService = async (
    booking_id: number
): Promise<any | null> => {
    const db = getDbPool();
    const query = `
        SELECT b.*, 
               u.user_id AS u_user_id, u.first_name AS u_first_name, u.last_name AS u_last_name, u.email AS u_email,u.contact_phone AS u_contact_phone,
               f.feed_id AS f_feed_id, f.feed_name AS f_feed_name, f.feed_type AS f_feed_type, f.price AS f_price, f.stock AS f_stock, f.description AS f_description,f.is_active AS f_is_active
               
        FROM Bookings b
        LEFT JOIN Users u ON b.user_id = u.user_id
        LEFT JOIN Feeds f ON b.feed_id = f.feed_id
        
        WHERE b.booking_id = @booking_id
    `;

    const result = await db
        .request()
        .input("booking_id", booking_id)
        .query(query);

    const row = result.recordset[0];
    if (!row) return null;

    const user = row.u_user_id ? {
        user_id: row.u_user_id,
        first_name: row.u_first_name,
        last_name: row.u_last_name,
        email: row.u_email,
        contact_phone: row.u_contact_phone,
        address :row.u_address
    } : null;

   

    const feed = row.f_feed_id ? {
        feed_id: row.f_feed_id,
        order_items_id: row.v_order_items_id,
        rental_rate: row.v_rental_rate,
        availability: Boolean(row.v_availability),
        specs:{
                    order_id: row.vs_order_id,
                    manufacturer: row.vs_manufacturer,
                    model: row.vs_model,
                    year: row.year,
                    fuel_type: row.vs_fuel_type,
                    engine_capacity: row.engine_capacity,
                    transmission: row.transmission,
                    seating_capacity: row.seating_capacity,
                    color: row.color,
                    features: row.features
                },
    } : null;

    return {
        booking_id: row.booking_id,
        user_id: row.user_id,
        feed_id: row.feed_id,
        total_amount: row.total_amount,
        status: row.status,
        created_at: row.created_at,
        updated_at: row.updated_at,
        user,
        feed,
    };
};


//Create Booking
export const createBookingService = async (
    user_id: number,
    feed_id: number,
    booking_date: Date,
    return_date: Date,
    total_amount: number
): Promise<string> => {
    const db = getDbPool();

    const query = `
        INSERT INTO Bookings
        (user_id, feed_id, booking_date, return_date, total_amount)
        VALUES
        (@user_id, @feed_id,  @booking_date, @return_date, @total_amount)
    `;

    const result = await db
        .request()
        .input("user_id", user_id)
        .input("feed_id", feed_id)
        .input("booking_date", booking_date)
        .input("return_date", return_date)
        .input("total_amount", total_amount)
        .query(query);

    if (result.rowsAffected[0] === 1) {
        // Send booking confirmation email
        try {
            const user = await getUserByIdService(user_id);
            if (user) {
                await sendNotificationEmail(
                    user.email,
                    `${user.first_name} ${user.last_name}`,
                    "Booking Confirmation ✅",
                    `Hi ${user.first_name}, your booking for vehicle ID ${feed_id} has been created from ${new Date(booking_date).toDateString()} to ${new Date(return_date).toDateString()} has been successfully created. Total amount: $${total_amount}.`
                );
            }
        } catch (err) {
            console.error("Error sending booking email:", err);
        }

        return "Booking created successfully and email sent";
    } else {
        return "Failed to create booking";
    }
};


// Update booking
export const updateBookingService = async (
    booking_id: number,
    booking_date: Date,
    return_date: Date,
    total_amount: number,
    booking_status: 'paid' |'pending' |'Failed'
): Promise<string> => {
    const db = getDbPool();

    const query = `
        UPDATE Bookings
        SET 
            
            booking_date = @booking_date,
            return_date = @return_date,
            total_amount = @total_amount,
            booking_status = @booking_status,
            updated_at = GETDATE()
        WHERE booking_id = @booking_id
    `;

    const result = await db
        .request()
        .input("booking_id", booking_id)
        .input("booking_date", booking_date)
        .input("return_date", return_date)
        .input("total_amount", total_amount)
        .input("booking_status", booking_status)
        .query(query);

    return result.rowsAffected[0] === 1
        ? "Booking updated successfully"
        : "Failed to update booking";
};

// Delete booking
export const deleteBookingService = async (
    booking_id: number
): Promise<string> => {
    const db = getDbPool();

    const result = await db
        .request()
        .input("booking_id", booking_id)
        .query("DELETE FROM Bookings WHERE booking_id = @booking_id");

    return result.rowsAffected[0] === 1
        ? "Booking deleted successfully"
        : "Failed to delete booking";
};



// implement this in your payment service

export const cancelBookingService = async (booking_id: number): Promise<string> => {
    const db = getDbPool();

    // 1️⃣ Get the booking and its payment
    const bookingQuery = `
        SELECT b.booking_id, b.booking_status, p.payment_id, p.amount
        FROM Bookings b
        LEFT JOIN Payments p ON b.booking_id = p.booking_id
        WHERE b.booking_id = @booking_id
    `;
    const result = await db.request()
        .input("booking_id", booking_id)
        .query(bookingQuery);

    const booking = result.recordset[0];
    if (!booking) return "Booking not found";

    // 2️⃣ If booking is paid, initiate refund
    if (booking.booking_status === "paid" && booking.payment_id) {
        try {
            await refundPaymentService(booking.payment_id, booking.amount);
        } catch (err: unknown) {
            if (err instanceof Error) {
                console.error("Refund failed:", err.message);
                return `Refund failed: ${err.message}`;
            }
            return "Refund failed: unknown error";
        }
    }

    // 3️⃣ Update booking status to 'cancelled'
    const updateQuery = `
        UPDATE Bookings
        SET booking_status = 'cancelled', updated_at = GETDATE()
        WHERE booking_id = @booking_id
    `;
    const updateResult = await db.request()
        .input("booking_id", booking_id)
        .query(updateQuery);

    return updateResult.rowsAffected[0] === 1
        ? "Booking cancelled successfully"
        : "Failed to cancel booking";
};




export const updateBookingStatusService = async (
  booking_id: number,
  status: 'paid' | 'pending' | 'Failed'
): Promise<string> => {
  const db = getDbPool();
  const query = `
    UPDATE Bookings
    SET booking_status = @status, updated_at = GETDATE()
    WHERE booking_id = @booking_id
  `;
  const result = await db
    .request()
    .input("booking_id", booking_id)
    .input("status", status)
    .query(query);

  return result.rowsAffected[0] === 1
    ? "Booking status updated successfully"
    : "Failed to update booking status";
};

