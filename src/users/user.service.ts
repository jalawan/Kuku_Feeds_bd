import { getDbPool } from "../db/dbconfig.js";
import { sendNotificationEmail } from "../utils/mailer/mailer.js";

 interface UserResponse{
     user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    password:string;
    contact_phone: number;
    role: 'admin' | 'user' |'banned'| 'staff';
    created_at?: Date;
    updated_at?: Date;
 }

 //Get all Users
export const getAllUsersService =async () :Promise <UserResponse[]> =>{
    const db=getDbPool();
    const query='SELECT * FROM Users ORDER BY user_id DESC';
    const result =await db.request().query(query);
    return result.recordset
}

//Get User by ID
export const getUserByIdService=async ( user_id:number):Promise<UserResponse | null> =>{
    const db=getDbPool();
    const query='SELECT * FROM Users WHERE user_id = @user_id';
    const result=await db.request()
    .input('user_id',user_id)
    .query(query)
    return result.recordset[0] ||null;
};

 //Get user by email
export const getUserByEmailService = async (email: string): Promise<UserResponse | null> => {
    const db = getDbPool();
    const query = 'SELECT * FROM Users WHERE email = @email';
    const result = await db.request()
        .input('email', email)
        .query(query);
    return result.recordset[0] || null;
};

// ✅ BAN USER
export const banUserService = async (user_id: number): Promise<string> => {
  const db = getDbPool();

  const result = await db.request()
    .input("user_id", user_id)
    .query(`
      UPDATE Users 
      SET role = 'banned' 
      WHERE user_id = @user_id
    `);

  return result.rowsAffected[0] === 1
    ? "User banned successfully"
    : "Failed to ban user";
};

// ✅ UNBAN USER
export const unbanUserService = async (user_id: number): Promise<string> => {
  const db = getDbPool();

  const result = await db.request()
    .input("user_id", user_id)
    .query(`
      UPDATE Users 
      SET role = 'user' 
      WHERE user_id = @user_id
    `);

  return result.rowsAffected[0] === 1
    ? "User unbanned successfully"
    : "Failed to unban user";
};



// Create/Register a new user
export const registerUserService =async (
    first_name: string,
    last_name: string,
    email: string,
    contact_phone: number,
    password: string
 ):Promise<UserResponse |null>=>{
    const db=getDbPool();
    const query=`
    INSERT INTO Users (first_name, last_name, email, contact_phone, password, role)
    OUTPUT INSERTED.*
    VALUES (@first_name, @last_name, @email, @contact_phone, @password, 'user')
  `;
  const result= await db.request()
  .input("first_name",first_name)
  .input("last_name",last_name)
  .input("email",email)
  .input("contact_phone",contact_phone)
  .input("password",password)
  .query(query);
  const user=result.recordset[0] || null;
  if (user === null){
    return null;
  }

  // Send welcome email
    await sendNotificationEmail(
        user.email,
        `${user.first_name} ${user.last_name}`,
        "Welcome to Kuku Feeds Web Application 🎉",
        `Thank you for registering! We are excited to have you on board.
            You can now proceed to Log in to book your type of feeds and enjoy our services.
        `
    );
    return user;
}
 //Update user
 export const updateUserService =async(
    user_id:number,
    first_name: string,
    last_name: string,
    email: string,
    contact_phone: number,
    
 ):Promise<UserResponse|null> =>{
    const db=getDbPool();
    const query=`
     UPDATE Users
        SET first_name = @first_name,last_name = @last_name,email = @email,contact_phone = @contact_phone,
            updated_at = GETDATE()
        OUTPUT INSERTED.*
        WHERE user_id = @user_id
    `;
    const result=await db.request()
        .input('user_id', user_id)
        .input('first_name', first_name)
        .input('last_name', last_name)
        .input('email', email)
        .input('contact_phone', contact_phone)
        .query(query);
    return result.recordset[0] || null;
 };

 //Delete User By Id
 export const deleteUserService=async( user_id:number):Promise<string> =>{
    const db=getDbPool();
    const query='DELETE FROM Users WHERE user_id=@user_id';
    const result=await db.request()
    .input ("user_id ", user_id)
    .query(query)
    return result.rowsAffected[0]===1? "User Deleted Successfull" :"Fsiled to delete user";

 };

// Update user status
export const updateUserStatusService = async (user_id: number, status: string): Promise<void> => {
  const db = getDbPool();
  await db
    .request()
    .input("user_id", user_id)
    .input("status", status)
    .query(`UPDATE Users SET user_type = @status WHERE user_id = @user_id`);
};
//Get users with their orders
export const getUsersWithOrdersService = async ( user_id: number): Promise<any[]> => {
    const db = getDbPool(); 
    const query = `
      SELECT 
        u.user_id, u.first_name, u.last_name, u.email, u.contact_phone,
        o.order_id, o.feed_type, o.quantity, o.order_date
      FROM 
        Users u 
        LEFT JOIN Orders o ON u.user_id = o.user_id
      ORDER BY 
        u.user_id, o.order_date DESC
    `;
    const result = await db.request()
    .input("user_id", user_id)
    .query(query);
    return result.recordset;

};