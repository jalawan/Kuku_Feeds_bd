

import {Hono} from 'hono'
import { createfeedDesc, deletefeedDesc, getAllfeedDescs, getfeedDescById, updatefeedDesc } from './feeddesc.controller.js'
import { bothRolesAuth, adminAuth,staffOrAdminAuth } from '../middleware/bearerAuth.js'


const feedDescRoutes = new Hono()

//  GET all vehiclesSpec - admin only
feedDescRoutes.get('/feedDesc', getAllfeedDescs)

// GET a specific feedDesc by ID - authenticated vehicles (can view own or admin can view any)
feedDescRoutes.get('/feedDesc/:feedDesc_id',bothRolesAuth, getfeedDescById)

//POST create a new feedDesc
feedDescRoutes.post('/feedDesc',adminAuth ,createfeedDesc)

//  PUT - Update a specific feedDesc (vehicles can update own profile or admin can update any)
feedDescRoutes.put('/feedDesc/:feedDesc_id', staffOrAdminAuth, updatefeedDesc)

// DELETE - Delete a specific feedDesc - admin only
feedDescRoutes.delete('/feedDesc/:feedDesc_id', adminAuth, deletefeedDesc)

export default feedDescRoutes;