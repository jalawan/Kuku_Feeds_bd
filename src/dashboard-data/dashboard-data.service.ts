import { getDbPool } from "../db/dbconfig.js"

interface AdminDashboardData {
    totalBookings: number;
    totalRevenue: number;
    totalUsers: number;
    totalVehicles: number;
}

interface UserDashboardData {
    totalBookings: number,
    favoriteVehicles: number,
    totalSpent: number,
    loyaltyPoints: number
}

//get all orders,revenue, customers and totalmenuitems
export const getAdminDashboardData = async (): Promise<AdminDashboardData> => {
    const db = getDbPool(); // Get existing connection instead of creating new one

    // Get total bookings
    const BookingsResult = await db.request().query('SELECT COUNT(*) as totalBookings FROM Bookings');
    const totalBookings = BookingsResult.recordset[0].totalBookings;

    // Get total revenue (sum of all completed orders)
    const revenueResult = await db.request().query("SELECT ISNULL(SUM(total_amount), 0) as totalRevenue FROM Bookings  WHERE booking_status = 'paid'");
    const totalRevenue = revenueResult.recordset[0].totalRevenue;

    // Get total customers (users with customer type)
    const UsersResult = await db.request().query("SELECT COUNT(*) as totalUsers  FROM Users WHERE role = 'user'");
    const totalUsers = UsersResult.recordset[0].totalUsers;

    // Get total vehicles
    const VehiclesResult = await db.request().query('SELECT COUNT(*) as totalVehicles FROM Vehicles WHERE availability = 1');
    const totalVehicles = VehiclesResult.recordset[0].totalVehicles;

    const data: AdminDashboardData = {
        totalBookings,
        totalRevenue,
        totalUsers,
        totalVehicles
    };

    return data;
}

//get user dashboard data - bookings, favorite items, total spent, loyalty points
export const getUserDashboardData = async (user_id: number): Promise<UserDashboardData> => {
    const db = getDbPool(); // Get existing connection instead of creating new one

    // Get user's total orders
    const BookingsResult = await db.request()
        .input('user_id', user_id)
        .query('SELECT COUNT(*) as totalBookings FROM Bookings  WHERE user_id = @user_id');
    const totalBookings = BookingsResult.recordset[0].totalBookings;

    // Get user's total spent (sum of completed orders)
    const spentResult = await db.request()
        .input('user_id', user_id)
        .query("SELECT ISNULL(SUM(total_amount), 0) as totalSpent FROM Bookings WHERE user_id = @user_id AND booking_status = 'paid'");
    const totalSpent = spentResult.recordset[0].totalSpent;

    // Get user's favorite items count (distinct menu items ordered)
    const favoritesResult = await db.request()
        .input('user_id', user_id)
        .query('SELECT COUNT(DISTINCT vehicle_id) as favoriteVehicles FROM Bookings WHERE user_id = @user_id');
    const favoriteVehicles = favoritesResult.recordset[0].favoriteVehicles;

    // Calculate loyalty points (1 point per 100 spent)
    const loyaltyPoints = Math.floor(totalSpent / 100);

    const data: UserDashboardData = {
        totalBookings,
        favoriteVehicles,
        totalSpent,
        loyaltyPoints
    };

    return data;
}
//get staff dashboard data - total handled bookings, total revenue generated, average rating
export const getStaffDashboardData = async (staff_id: number): Promise<any> => {
    const db = getDbPool(); // Get existing connection instead of creating new one
    // Get total bookings handled by staff
    const BookingsResult = await db.request()
        .input('staff_id', staff_id)
        .query('SELECT COUNT(*) as totalHandledBookings FROM Bookings WHERE staff_id = @staff_id');
    const totalHandledBookings = BookingsResult.recordset[0].totalHandledBookings;  
    // Get total revenue generated from bookings handled by staff
    const revenueResult = await db.request()
        .input('staff_id', staff_id)
        .query("SELECT ISNULL(SUM(total_amount), 0) as totalRevenueGenerated FROM Bookings WHERE staff_id = @staff_id AND booking_status = 'paid'");
    const totalRevenueGenerated = revenueResult.recordset[0].totalRevenueGenerated;
    // Get average rating received by staff from completed bookings
    const ratingResult = await db.request()
        .input('staff_id', staff_id)
        .query("SELECT AVG(rating) as averageRating FROM Bookings WHERE staff_id = @staff_id AND rating IS NOT NULL");
    const averageRating = ratingResult.recordset[0].averageRating || 0;
    const data = {
        totalHandledBookings,
        totalRevenueGenerated,
        averageRating: parseFloat(averageRating.toFixed(2))
    };
    return data;
}

