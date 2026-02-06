import {Hono} from 'hono'
import * as dataControllers from './dashboard-data.controller.js'
import { adminAuth } from '../middleware/bearerAuth.js'

const dataRoutes = new Hono()



// Get admin data
dataRoutes.get('/admin-dashboard', dataControllers.getAdminData)

// Get user data by user_id
dataRoutes.get('/dashboard/:user_id', dataControllers.getUserDashboardById)

// Get staff data by staff_id
// dataRoutes.get('/staff-dashboard', dataControllers.getStaffDashboardById)

//get staff data



export default dataRoutes