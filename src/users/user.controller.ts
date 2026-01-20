import * as userService from "./user.service.js"
import { type Context } from "hono"
import { sendNotificationEmail} from "../utils/mailer/mailer.js"
import { banUserService } from "./user.service.js";

// get all users
export const getAllUsers =async( c:Context)=>{
    try{
        const result =await userService.getAllUsersService();
        // console.log("~getAllUsers~result:",result)
        if(result.length ===0){
            return c.json({message:'No Users Found'},404);
        }
        return c.json(result);
    } catch (error:any){
        console.error('Error fetching users:',error.message);
        return c.json({error:"Failed to Fetch Users"},500)
    }
}

// get User by ID
export const getUserById =async(c:Context)=>{
    const user_id =parseInt(c.req.param("user_id"))
    // const authUser:any =c.get('user');
    try{
        // // Allow if user is viewing their own profile or if user is admin
        // if (authUser.user_id !== user_id && authUser.user_type !=='admin') {
        //     return c.json ({error:'Access denied .Yoou can only view your own profile'},403)
        // }
        const result = await userService.getUserByIdService(user_id);
        if(result === null){
            return c.json({error:'User not Found'},404);
        }
        console.log(result)
        return c.json(result);
    }catch (error){
        console.error('Error fetching User:',error);
        return c.json({error: 'Failed to fetch user'},500)
    }
}

// create/Register a new user
export const registerUser =async (c:Context)=>{
    const {first_name, last_name, email, contact_phone, password}=await c.req.json();   
    try{
        const existingUser=await userService.getUserByEmailService(email);  
        if(existingUser){
            return c.json({error:'Email already in use'},409);
        }
        const newUser=await userService.registerUserService(
            first_name,
            last_name,
            email,
            contact_phone,
            password
        );  
        if(newUser === null){
            return c.json({error:'Failed to register user'},500);
        }
        // Optionally send a welcome email
        // await sendNotificationEmail(email, 'Welcome to Our Service', 'Thank you for registering!');
        return c.json(newUser,201);
    } catch (error){
        console.error('Error registering user:',error);
        return c.json({error:'Failed to register user'},500);
    }   
}
//update user by user_id (users can update themselves, admins can update anyone)
export const updateUser = async (c: Context) => {
    try {
        const user_id = parseInt(c.req.param('user_id'))
        const authUser: any = c.get('user');
        const body = await c.req.json()

        // Allow if user is updating their own profile or if user is admin
        if (authUser.user_id !== user_id && authUser.user_type !== 'admin') {
            return c.json({ error: 'Access denied. You can only update your own profile.' }, 403);
        }

        //check if user exists
        const checkExists = await userService.getUserByIdService(user_id);
        if (checkExists === null) {
            return c.json({ error: 'User not found' }, 404);
        }
        const result = await userService.updateUserService(user_id, body.first_name, body.last_name, body.email, body.contact_phone);
        if (result === null) {
            return c.json({ error: 'Failed to update user' }, 404);
        }

        return c.json({ message: 'User updated successfully', updated_user: result }, 200);
    } catch (error) {
        console.error('Error updating user:', error);
        return c.json({ error: 'Failed to update user' }, 500);
    }
}


//delete user by user_id (admin only)
export const deleteUser = async (c: Context) => {
    const user_id = parseInt(c.req.param('user_id'))
    try {
        //check if user exists
        const check = await userService.getUserByIdService(user_id);
        if (check === null) {
            return c.json({ error: 'User not found' }, 404);
        }

        //delete user if exists
        const result = await userService.deleteUserService(user_id);
        if (result === null) {
            return c.json({ error: 'Failed to delete user' }, 404);
        }

        return c.json({ message: 'User deleted successfully', deleted_user: result }, 200);
    } catch (error) {
        console.error('Error deleting user:', error);
        return c.json({ error: 'Failed to delete user' }, 500);
    }
}


export const banUser = async (c: Context) => {
  try {
    const user_id = parseInt(c.req.param("user_id"));

    const user = await userService.getUserByIdService(user_id);
    if (!user) return c.json({ success: false, message: "User not found" }, 404);

    if (user.role === "banned") {
      return c.json({ success: false, message: "User already banned" });
    }

    const result = await banUserService(user_id);

    return c.json({
      success: true,
      message: result
    });
  } catch (error) {
    console.error("Ban user error:", error);
    return c.json({ success: false, message: "Failed to ban user" }, 500);
  }
};

export const unbanUser = async (c: Context) => {
  try {
    const user_id = parseInt(c.req.param("user_id"));

    const user = await userService.getUserByIdService(user_id);
    if (!user) return c.json({ success: false, message: "User not found" }, 404);

    const result = await userService.unbanUserService(user_id);

    return c.json({
      success: true,
      message: result
    });
  } catch (error) {
    console.error("Unban user error:", error);
    return c.json({ success: false, message: "Failed to unban user" }, 500);
  }
};




// PATCH /api/user/user-status/:user_id
export const updateUserStatus = async (c: Context) => {
  try {
    const user_id = parseInt(c.req.param("user_id"));
    const { status } = await c.req.json();

    if (!["user", "admin", "banned"].includes(status)) {
      return c.json({ error: "Invalid status value" }, 400);
    }

    // 1️⃣ Fetch user
    const user = await userService.getUserByIdService(user_id);
    if (!user) return c.json({ error: "User not found" }, 404);

    // 2️⃣ Update user status
    await userService.updateUserStatusService(user_id, status);
    // 3️⃣ Send email notification
    const emailMessage = 
      status === "banned"
        ? "Your account has been temporarily suspended. Please contact support for more information."
        : "Your account status has been restored. You can now access all services.";

    await sendNotificationEmail(
      user.email,
      `${user.first_name} ${user.last_name}`,
      `Account Status Updated`,
      emailMessage
    );

    return c.json({ success: true, message: `User status updated to '${status}' and email sent.` });
  } catch (err) {
    console.error(err);
    return c.json({ error: "Failed to update user status" }, 500);
  }
};
