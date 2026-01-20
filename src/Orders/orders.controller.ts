import { type Context } from "hono";
import * as ordersServices from "./orders.service.js";

// Get all orders
export const getAllOrders = async (c: Context) => {
  try {
    const result = await ordersServices.getAllOrdersService();
    if (result.length === 0) {
      return c.json({ message: "No orders found" }, 404);
    }
    return c.json(result);
  } catch (error: any) {
    console.error("Error fetching orders:", error.message);
    return c.json({ error: "Failed to fetch orders" }, 500);
  }
};

// Get order by order_id
export const getOrderById = async (c: Context) => {
  const order_id = parseInt(c.req.param("order_id"));
  try {
    const result = await ordersServices.getOrderByIdService(order_id);
    if (result === null) {
      return c.json({ error: "Order not found" }, 404);
    }
    return c.json(result);
  } catch (error) {
    console.error("Error fetching order:", error);
    return c.json({ error: "Failed to fetch order" }, 500);
  }
};

// Create new order
export const createOrder = async (c: Context) => {
  try {
    const body = await c.req.json();
    const { restaurant_id, customer_id, order_type, status, total_amount } = body;

    const result = await ordersServices.createOrderService(
      restaurant_id,
      customer_id,
      order_type,
      status,
      total_amount
    );

    return c.json({ message: result }, 201);
  } catch (error) {
    console.error("Error creating order:", error);
    return c.json({ error: "Failed to create order" }, 500);
  }
};
// Update order by order_id
export const updateOrder = async (c: Context) => {
  try {
    const order_id = parseInt(c.req.param("order_id"));
    const body = await c.req.json();

    const existingOrder = await ordersServices.getOrderByIdService(order_id);
    if (!existingOrder) return c.json({ error: "Order not found" }, 404);

    const result = await ordersServices.updateOrderService(
      order_id,
      body.status,
      body.total_amount
    );

    return c.json({ message: "Order updated successfully", updated_order: result });
  } catch (error) {
    console.error("Error updating order:", error);
    return c.json({ error: "Failed to update order" }, 500);
  }
};
// Delete order by order_id
export const deleteOrder = async (c: Context) => {
  const order_id = parseInt(c.req.param("order_id"));
  try {
    // Check if order exists
    const check = await ordersServices.getOrderByIdService(order_id);
    if (check === null) {
      return c.json({ error: "Order not found" }, 404);
    }

    // Delete order if exists
    const result = await ordersServices.deleteOrderService(order_id);
    if (result === null) {
      return c.json({ error: "Failed to delete order" }, 404);
    }

    return c.json({ message: "Order deleted successfully", deleted_order: result }, 200);
  } catch (error) {
    console.error("Error deleting order:", error);
    return c.json({ error: "Failed to delete order" }, 500);
  }
};
