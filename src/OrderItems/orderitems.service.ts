import { getDbPool } from "../db/dbconfig.js";

interface OrderItemResponse {
  order_item_id: number;
  order_id: number;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
}

// Get all order items
export const getAllOrderItemsService = async (): Promise<OrderItemResponse[]> => {
  const db = getDbPool(); // Get existing connection instead of creating new one
  const query = "SELECT * FROM Order_items";
  const result = await db.request().query(query);
  return result.recordset;
};

// Get order item by order_item_id
export const getOrderItemByIdService = async (
  order_item_id: number
): Promise<OrderItemResponse | null> => {
  const db = getDbPool(); // Get existing connection
  const query = "SELECT * FROM Order_items WHERE order_item_id = @order_item_id";
  const result = await db.request().input("order_item_id", order_item_id).query(query);
  return result.recordset[0] || null;
};

// Create new order item
export const createOrderItemService = async (
  order_id: number,
  menu_item_id: number,
  quantity: number,
  unit_price: number,
  total_price: number
): Promise<OrderItemResponse> => {
  const db = getDbPool(); 
  const query =
    "INSERT INTO Order_items (order_id, menu_item_id, quantity, unit_price, total_price) OUTPUT INSERTED.* VALUES (@order_id, @menu_item_id, @quantity, @unit_price, @total_price)";
  const result = await db.request()
    .input("order_id",  order_id)
    .input("menu_item_id",menu_item_id)
    .input("quantity", quantity)
    .input("unit_price", unit_price)
    .input("total_price", total_price)
    .query(query);
  return result.recordset[0];
    
};

// Update order item by order_item_id
export const updateOrderItemService = async (
  order_item_id: number,
  order_id: number,
  menu_item_id:number,
  quantity: number,
  unit_price: number,
  total_price: number
): Promise<OrderItemResponse | null> => {
  const db = getDbPool();
  const query =
    "UPDATE Order_items SET order_item_id=@order_item_id, order_id=@order_id, menu_item_id=@menu_item_id, quantity=@quantity, unit_price=@unit_price, total_price=@total_price OUTPUT INSERTED.* WHERE order_item_id = @order_item_id";
  const result = await db
    .request()
    .input("order_item_id", order_item_id)
    .input("order_id", order_id)
    .input("menu_item_id",menu_item_id)
    .input("quantity", quantity)
    .input("unit_price", unit_price)
    .input("total_price", total_price)
    .query(query);
  return result.recordset[0] || null;
};

// Delete order item by order_item_id
export const deleteOrderItemService = async (
  order_item_id: number
): Promise<string> => {
  const db = getDbPool(); // Get existing connection
  const query = "DELETE FROM Order_items WHERE order_item_id = @order_item_id";
  const result = await db.request().input("order_item_id", order_item_id).query(query);
  return result.rowsAffected[0] === 1
    ? "Order item deleted successfully 🎊"
    : "Failed to delete order item";
};
