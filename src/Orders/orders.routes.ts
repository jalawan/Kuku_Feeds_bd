import { Hono } from 'hono';
import * as ordersControllers from './orders.controller.js';
//import { adminRoleAuth } from '../middleware/bearAuth.js';

const orderRoutes = new Hono();

// Get all orders
orderRoutes.get('/orders', ordersControllers.getAllOrders);

// Get order by order_id
orderRoutes.get('/orders/:order_id', ordersControllers.getOrderById);

// Create a new order
orderRoutes.post('/orders', ordersControllers.createOrder);

// Update order by order_id
orderRoutes.put('/orders/:order_id', ordersControllers.updateOrder);

// Delete order by order_id
orderRoutes.delete('/orders/:order_id', ordersControllers.deleteOrder);

export default orderRoutes;
