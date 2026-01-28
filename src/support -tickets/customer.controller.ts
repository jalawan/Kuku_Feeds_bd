import { type Context } from "hono";
import * as supportTicketServices from "./customer.service.js";

// Get all support tickets
export const getAllSupportTickets = async (c: Context) => {
    try {
        const result = await supportTicketServices.getAllSupportTicketsService();

        if (result.length === 0) {
            return c.json({ message: 'No support tickets found' }, 404);
        }

        return c.json(result);
    } catch (error: any) {
        console.error('Error fetching support tickets:', error.message);
        return c.json({ error: 'Failed to fetch support tickets' }, 500);
    }
};

// Get support ticket by ID
export const getSupportTicketById = async (c: Context) => {
    const ticket_id = parseInt(c.req.param("ticket_id"));

    try {
        const result = await supportTicketServices.getSupportTicketByIdService(ticket_id);

        if (result === null) {
            return c.json({ error: 'Support ticket not found' }, 404);
        }

        return c.json(result);
    } catch (error) {
        console.error('Error fetching support ticket:', error);
        return c.json({ error: 'Failed to fetch support ticket' }, 500);
    }
};
// Get support tickets by USER ID
// ✅ Get support tickets by USER ID
export const getSupportTicketsByUserId = async (c: Context) => {
  const user_id = parseInt(c.req.param("user_id"));

  try {
    const result = await supportTicketServices.getSupportTicketsByUserIdService(user_id);

    // ✅ DO NOT return 404 for empty array
    return c.json(result, 200);

  } catch (error) {
    console.error("Error fetching support tickets by user:", error);
    return c.json({ error: "Failed to fetch support tickets" }, 500);
  }
};



// Create support ticket
export const createSupportTicket = async (c: Context) => {
    try {
        const body = await c.req.json() as {
            user_id: number,
            booking_id:number,
            subject: string,
            description: string
        };

        const response = await supportTicketServices.createSupportTicketService(
            body.user_id,
            body.booking_id,
            body.subject,
            body.description
        );

        return c.json({ message: response });
    } catch (error) {
        console.error('Error creating support ticket:', error);
        return c.json({ error: 'Failed to create support ticket' }, 500);
    }
};

// Update support ticket
export const updateSupportTicket = async (c: Context) => {
    try {
        const ticket_id = parseInt(c.req.param("ticket_id"));
        const body = await c.req.json();

        const exists = await supportTicketServices.getSupportTicketByIdService(ticket_id);
        if (exists === null) {
            return c.json({ error: 'Support ticket not found' }, 404);
        }

        const result = await supportTicketServices.updateSupportTicketService(
            ticket_id,
            body.subject,
            body.description,
            body.status,
            body.admin_reply
        );

        return c.json({ message: result });
    } catch (error) {
        console.error("Error updating support ticket:", error);
        return c.json({ error: "Failed to update support ticket" }, 500);
    }
};

// Delete support ticket
export const deleteSupportTicket = async (c: Context) => {
    const ticket_id = parseInt(c.req.param("ticket_id"));

    try {
        const exists = await supportTicketServices.getSupportTicketByIdService(ticket_id);
        if (exists === null) {
            return c.json({ error: 'Support ticket not found' }, 404);
        }

        const response = await supportTicketServices.deleteSupportTicketService(ticket_id);

        return c.json({ message: response });
    } catch (error) {
        console.error("Error deleting support ticket:", error);
        return c.json({ error: "Failed to delete support ticket" }, 500);
    }
};
