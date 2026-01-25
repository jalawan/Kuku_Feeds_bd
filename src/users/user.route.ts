import { Hono } from "hono";
import {deleteUser, getAllUsers, getUserById, updateUser} from "./user.controller.js"
import { bothRolesAuth } from "../middleware/bearerAuth.js";

const userRoutes=new Hono()
// Get all users
userRoutes.get('/users',bothRolesAuth, getAllUsers)

// Get User by Id
userRoutes.get('/user/:user_id', bothRolesAuth, getUserById)

// Update a aUser
userRoutes.put('/users/:user_id',updateUser)

// Delete a User
userRoutes.delete('/users/:user_id',deleteUser)

export default userRoutes;