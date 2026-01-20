// notifications.ts
interface User {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
}

export const sendNotification = async (user: User, message: string) => {
  // Here you can implement real notification logic (email, push, etc.)
  console.log(`Notification to ${user.email}: ${message}`);
};
