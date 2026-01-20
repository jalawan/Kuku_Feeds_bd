import {Hono} from 'hono'
import * as authControllers from '../Auth/auth.controller.js'

const authRoutes = new Hono()

//route register and login
authRoutes.post('auth/register',authControllers.registerUser)

authRoutes.post('auth/login',authControllers.loginUser )

authRoutes.post('auth/forgot-password',authControllers.forgotPassword )

authRoutes.post('auth/reset-password',authControllers.loginUser )







export default authRoutes