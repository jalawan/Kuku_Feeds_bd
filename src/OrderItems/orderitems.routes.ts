import { Hono } from 'hono';
import * as orderItemsControllers from './orderitems.controller.js';
// import { adminRoleAuth } from '../middleware/bearAuth.js';

const orderItemRoutes = new Hono();

// Get all order items
orderItemRoutes.get('/Order_items', orderItemsControllers.getAllOrderItems);

// Get order item by order_item_id
orderItemRoutes.get('/Order_items/:order_item_id', orderItemsControllers.getOrderItemById);

// Create a new order item
orderItemRoutes.post('/Order_items', orderItemsControllers.createOrderItem);

// Update order item by order_item_id
orderItemRoutes.put('/Order_items/:order_item_id', orderItemsControllers.updateOrderItem);

// Delete order item by order_item_id
orderItemRoutes.delete('/Order_items/:order_item_id', orderItemsControllers.deleteOrderItem);

export default orderItemRoutes;
