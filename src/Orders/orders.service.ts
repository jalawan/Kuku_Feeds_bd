import { getDbPool } from "../db/dbconfig.js";

interface OrderResponse {
  order_id: number;
  user_id: number;
  total_amount: number;
  payment_method: string;
  status: string;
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
  user_id: number,
  total_amount: number,
  payment_method: string,
  status: string,
): Promise<string> => {
  const db = getDbPool();
  const query = `
    INSERT INTO Orders ( user_id, total_amount,payment_method, status)
    OUTPUT INSERTED.*
    VALUES ( @user_id,@total_amount, @payment_method, @status )
  `;
  const result = await db
    .request()
    .input("user_id", user_id)
    .input("total_amount", total_amount)
    .input("payment_method", payment_method)
    .input("status", status)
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
