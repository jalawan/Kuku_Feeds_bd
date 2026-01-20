import type { Context } from "hono";
import * as authServices from "../Auth/auth.service.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { sendNotificationEmail } from "../utils/mailer/mailer.js";

dotenv.config();

interface UserPayLoad {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  
  role: "admin" | "user" | "banned";
}

// -----------------------
// REGISTER USER
// -----------------------
export const registerUser = async (c: Context) => {
  try {
    const body = await c.req.json() as {
      first_name: string;
      last_name: string;
      email: string;
      contact_phone: number;
      address: string;
      password: string;
    };

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(body.password, 10);

    const user = await authServices.registerUserService(
      body.first_name,
      body.last_name,
      body.email,
      body.contact_phone,
      body.password,
     
    );

    if (!user) {
      return c.json({ error: "Failed to create user" }, 500);
    }

    // Send welcome email
    try {
      await sendNotificationEmail(
        user.email,
        `${user.first_name} ${user.last_name}`,
        "Welcome to Our  🎉",
        `<br><br>Thank you for registering. We're excited to have you on board!`
      );
    } catch (err) {
      console.error("Failed to send welcome email:", err);
    }

    return c.json({ message: "User registered successfully", user }, 201);
  } catch (error) {
    console.error(error);
    return c.json({ error: "Failed to register user" }, 500);
  }
};

// -----------------------
// LOGIN USER
// -----------------------
export const loginUser = async (c: Context) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    const user = await authServices.loginUserService(email);
    if (!user) return c.json({ error: "User not found" }, 404);

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return c.json({ error: "Invalid credentials" }, 401);

    const payload: UserPayLoad = {
      user_id: user.user_id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
     
      role: user.role,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET as string, {
      expiresIn: "1h",
    });

    return c.json({
      success: true,
      message: "Login Successful 🎊",
      token,
      user: payload,
    }, 200);
  } catch (error: any) {
    return c.json({ error: error.message || "Login failed" }, 500);
  }
};

// -----------------------
// FORGOT PASSWORD
// -----------------------
export const forgotPassword = async (c: Context) => {
  try {
    const { email } = await c.req.json();
    if (!email) return c.json({ error: "Email is required" }, 400);

    const user = await authServices.getUserByEmailService(email);
    if (!user) return c.json({ error: "User not found" }, 404);

    // Generate secure token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600 * 1000); // 1 hour

    // Save token + expiration in DB
    await authServices.updateUserResetTokenService(user.user_id, resetToken, expires);

    // Send password reset email
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    await sendNotificationEmail(
      user.email,
      `${user.first_name} ${user.last_name}`,
      "Password Reset 🔑",
      `Hi ${user.first_name},<br><br>
      You requested a password reset. Click the button below to reset your password:<br><br>
      <a href="${resetLink}" style="
        display:inline-block;
        padding:10px 20px;
        background-color:#007bff;
        color:#fff;
        text-decoration:none;
        border-radius:5px;
      ">Reset Password</a><br><br>
      If you didn't request this, you can ignore this email.`
    );

    return c.json({ message: "Password reset email sent" });
  } catch (error: any) {
    console.error(error);
    return c.json({ error: error.message || "Failed to generate reset link" }, 500);
  }
};

// -----------------------
// RESET PASSWORD
// -----------------------
export const resetPassword = async (c: Context) => {
  try {
    const { token, password } = await c.req.json();
    if (!token || !password)
      return c.json({ error: "Token and password are required" }, 400);

    const user = await authServices.getUserByResetTokenService(token);
    if (!user) return c.json({ error: "Invalid or expired token" }, 400);

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update password and clear token
    await authServices.resetPasswordService(user.user_id, hashedPassword);

    return c.json({ message: "Password reset successful" });
  } catch (error: any) {
    console.error(error);
    return c.json({ error: error.message || "Failed to reset password" }, 500);
  }
};
