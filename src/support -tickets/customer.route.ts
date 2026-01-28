import { Hono } from 'hono'
import {getAllSupportTickets,getSupportTicketById,createSupportTicket, getSupportTicketsByUserId,updateSupportTicket,deleteSupportTicket} from './customer.controller.js'
import { bothRolesAuth, adminAuth ,staffOrAdminAuth} from '../middleware/bearerAuth.js'

const supportTicketRoutes = new Hono()

// GET all support tickets (admin only)
supportTicketRoutes.get('/supportTickets', staffOrAdminAuth, getAllSupportTickets)

// GET a support ticket by ID (user can view their own, admin can view any)
supportTicketRoutes.get('/supportTickets/:ticket_id', bothRolesAuth, getSupportTicketById)

//Get a support ticket by user Id
supportTicketRoutes.get('/supportTickets/user/:user_id', bothRolesAuth,getSupportTicketsByUserId)

// POST create a new support ticket
supportTicketRoutes.post('/supportTickets', bothRolesAuth, createSupportTicket)

// PUT update a support ticket
supportTicketRoutes.put('/supportTickets/:ticket_id', staffOrAdminAuth, updateSupportTicket)

// DELETE a ticket - admin only
supportTicketRoutes.delete('/supportTickets/:ticket_id', adminAuth, deleteSupportTicket)

export default supportTicketRoutes
