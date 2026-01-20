import { getDbPool } from "../db/dbconfig.js";

interface UserResponse {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  contact_phone?: number | null;
  role: "admin" | "user" | "banned";
  reset_token?: string | null;
  reset_token_expires?: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

// -----------------------
// REGISTER USER
// -----------------------
export const registerUserService = async (
  first_name: string,
  last_name: string,
  email: string,
  contact_phone: number,
  password: string
): Promise<UserResponse | null> => {
  const db = getDbPool();

  const query = `
    INSERT INTO Users (first_name, last_name, email, contact_phone,  password, role)
    OUTPUT INSERTED.*
    VALUES (@first_name, @last_name, @email, @contact_phone, @password, 'user')
  `;

  const result = await db.request()
    .input("first_name", first_name)
    .input("last_name", last_name)
    .input("email", email)
    .input("contact_phone", contact_phone)
    .input("password", password)
    .query(query);

  return result.recordset[0] || null;
};

// -----------------------
// LOGIN USER
// -----------------------
export const loginUserService = async (email: string): Promise<UserResponse | null> => {
  const db = getDbPool();
  const query = "SELECT * FROM Users WHERE email = @email";
  const result = await db.request().input("email", email).query(query);
  return result.recordset[0] || null;
};

// -----------------------
// GET USER BY EMAIL
// -----------------------
export const getUserByEmailService = async (email: string): Promise<UserResponse | null> => {
  const db = getDbPool();
  const query = "SELECT * FROM Users WHERE email = @email";
  const result = await db.request().input("email", email).query(query);
  return result.recordset[0] || null;
};

// -----------------------
// UPDATE RESET TOKEN
// -----------------------
export const updateUserResetTokenService = async (
  user_id: number,
  token: string,
  expires: Date
): Promise<void> => {
  const db = getDbPool();
  await db.request()
    .input("user_id", user_id)
    .input("token", token)
    .input("expires", expires)
    .query(`
      UPDATE Users
      SET reset_token = @token, reset_token_expires = @expires
      WHERE user_id = @user_id
    `);
};

// -----------------------
// GET USER BY RESET TOKEN
// -----------------------
export const getUserByResetTokenService = async (token: string): Promise<UserResponse | null> => {
  const db = getDbPool();
  const query = `
    SELECT * FROM Users
    WHERE reset_token = @token
      AND reset_token_expires > GETDATE()
  `;
  const result = await db.request().input("token", token).query(query);
  return result.recordset[0] || null;
};

// -----------------------
// RESET PASSWORD
// -----------------------
export const resetPasswordService = async (user_id: number, hashedPassword: string): Promise<void> => {
  const db = getDbPool();
  await db.request()
    .input("user_id", user_id)
    .input("password", hashedPassword)
    .query(`
      UPDATE Users
      SET password = @password,
          reset_token = NULL,
          reset_token_expires = NULL,
          updated_at = GETDATE()
      WHERE user_id = @user_id
    `);
};
