import { getDbPool } from "../db/dbconfig.js";

interface OrderResponse {
  order_id: number;
  restaurant_id: number;
  customer_id: number;
  order_type: string;
  status: string;
  total_amount: number;
  created_at: string;
}

// Get all orders
export const getAllOrdersService = async (): Promise<OrderResponse[]> => {
  const db = getDbPool();
  const query = "SELECT * FROM Orders";
  const result = await db.request().query(query);
  return result.recordset;
};

// Get order by ID
export const getOrderByIdService = async (order_id: number): Promise<OrderResponse | null> => {
  const db = getDbPool();
  const query = "SELECT * FROM Orders WHERE order_id = @order_id";
  const result = await db.request().input("order_id", order_id).query(query);
  return result.recordset[0] || null;
};

// Create new order
export const createOrderService = async (
  restaurant_id: number,
  customer_id: number,
  order_type: string,
  status: string,
  total_amount: number
): Promise<string> => {
  const db = getDbPool();
  const query = `
    INSERT INTO Orders (restaurant_id, customer_id, order_type, status, total_amount)
    OUTPUT INSERTED.*
    VALUES (@restaurant_id, @customer_id, @order_type, @status, @total_amount)
  `;
  const result = await db
    .request()
    .input("restaurant_id", restaurant_id)
    .input("customer_id", customer_id)
    .input("order_type", order_type)
    .input("status", status)
    .input("total_amount", total_amount)
    .query(query);

  return result.rowsAffected[0] === 1
    ? "Order created successfully 🎉"
    : "Failed to create order";
};

// Update order
export const updateOrderService = async (
  order_id: number,
  status: string,
  total_amount: number
): Promise<OrderResponse | null> => {
  const db = getDbPool();
  const query = `
    UPDATE Orders
    SET status = @status, total_amount = @total_amount
    OUTPUT INSERTED.*
    WHERE order_id = @order_id
  `;
  const result = await db
    .request()
    .input("order_id", order_id)
    .input("status", status)
    .input("total_amount", total_amount)
    .query(query);
  return result.recordset[0] || null;
};

// Delete order
export const deleteOrderService = async (order_id: number): Promise<string> => {
  const db = getDbPool();
  const query = "DELETE FROM Orders WHERE order_id = @order_id";
  const result = await db.request().input("order_id", order_id).query(query);
  return result.rowsAffected[0] === 1
    ? "Order deleted successfully 🎉"
    : "Failed to delete order";
};
