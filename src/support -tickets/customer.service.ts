import { getDbPool } from "../db/dbconfig.js";
interface SupportTicketUser_id{
    user_id: number;
    first_name:string;
    last_name:string;
    email:string
}
export interface SupportTicketResponse {
  ticket_id: number;
  booking_id: {
        booking_id: number;
          vehicle_id: {
              vehicle_id: number;
              vehicle_spec_id: number;
              manufacturer: string;
              model: string;
           } | null;
    } | null;
  subject: string;
  description: string;
  status: string;
  admin_reply: string | null;
  created_at: Date;
  updated_at: Date;
  user_id: {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
  } | null;
}

//get all tickets
export const getAllSupportTicketsService = async (): Promise<SupportTicketResponse[]> => {
  const db = getDbPool();
  const query = `
    SELECT 
      s.*,
  u.user_id AS u_user_id,
  u.first_name AS u_first_name,
  u.last_name AS u_last_name,
  u.email AS u_email,
  b.booking_id AS b_booking_id,
  v.vehicle_id AS v_vehicle_id,
  v.vehicle_spec_id AS v_vehicle_spec_id,
  vs.manufacturer AS vs_manufacturer,
  vs.model AS vs_model
    FROM SupportTickets s
    LEFT JOIN Users u ON s.user_id = u.user_id
    LEFT JOIN Bookings b ON s.booking_id = b.booking_id
    LEFT JOIN Vehicles v ON b.vehicle_id = v.vehicle_id
    LEFT JOIN VehicleSpecifications vs ON v.vehicle_spec_id = vs.vehicleSpec_id

    ORDER BY s.ticket_id DESC
  `;

  const result = await db.request().query(query);

  return result.recordset.map((row: any) => ({
  ticket_id: row.ticket_id,
  booking_id: row.b_booking_id
    ? {
        booking_id: row.b_booking_id,
        vehicle_id: row.v_vehicle_id
          ? {
              vehicle_id: row.v_vehicle_id,
              vehicle_spec_id: row.v_vehicle_spec_id,
              manufacturer: row.vs_manufacturer,
              model: row.vs_model,
            }
          : null,
      }
    : null,
  subject: row.subject,
  description: row.description,
  status: row.status,
  admin_reply: row.admin_reply,
  created_at: row.created_at,
  updated_at: row.updated_at,
  user_id: row.u_user_id
    ? {
        user_id: row.u_user_id,
        first_name: row.u_first_name,
        last_name: row.u_last_name,
        email: row.u_email,
      }
    : null,
}));
};

// Get support ticket by ID WITH VEHICLE + SPEC
export const getSupportTicketByIdService = async (
  ticket_id: number
): Promise<SupportTicketResponse | null> => {
  const db = getDbPool();

 const query = `
  SELECT 
    s.*,
    u.user_id AS u_user_id,
    u.first_name AS u_first_name,
    u.last_name AS u_last_name,
    u.email AS u_email,
    b.booking_id AS b_booking_id,
    v.vehicle_id AS v_vehicle_id,
    v.vehicle_spec_id AS v_vehicle_spec_id,
    vs.manufacturer AS vs_manufacturer,
    vs.model AS vs_model
  FROM SupportTickets s
  LEFT JOIN Users u ON s.user_id = u.user_id
  LEFT JOIN Bookings b ON s.booking_id = b.booking_id
  LEFT JOIN Vehicles v ON b.vehicle_id = v.vehicle_id
  LEFT JOIN VehicleSpecifications vs ON v.vehicle_spec_id = vs.vehicleSpec_id
  WHERE s.ticket_id = @ticket_id
`;



  const result = await db
    .request()
    .input("ticket_id", ticket_id)
    .query(query);

  const row = result.recordset[0];
  if (!row) return null;

  return {
    ticket_id: row.ticket_id,
    booking_id: row.b_booking_id
      ? {
          booking_id: row.b_booking_id,
          vehicle_id: row.v_vehicle_id
            ? {
                vehicle_id: row.v_vehicle_id,
                vehicle_spec_id: row.v_vehicle_spec_id,
                manufacturer: row.vs_manufacturer,
                model: row.vs_model,
              }
            : null,
        }
      : null,

    subject: row.subject,
    description: row.description,
    status: row.status,
    admin_reply: row.admin_reply,
    created_at: row.created_at,
    updated_at: row.updated_at,

    user_id: row.u_user_id
      ? {
          user_id: row.u_user_id,
          first_name: row.u_first_name,
          last_name: row.u_last_name,
          email: row.u_email,
        }
      : null,
  };
};

//get support ticked by user id
export const getSupportTicketsByUserIdService = async (user_id: number) :Promise<SupportTicketResponse[]>=> {
  const db = await getDbPool();
  const query=` SELECT *
      FROM supportTickets
      WHERE user_id = @user_id
      ORDER BY created_at DESC`;

  const result = await db
    .request()
    .input("user_id", user_id)
    .query(query);

  return result.recordset;
};



// Create support ticket
export const createSupportTicketService = async (
  user_id: number,
  booking_id: number,
  subject: string,
  description: string
): Promise<string> => {
  const db = getDbPool();

  const query = `
    INSERT INTO SupportTickets (user_id, booking_id, subject, description)
    VALUES (@user_id, @booking_id, @subject, @description)
  `;

  const result = await db
    .request()
    .input("user_id", user_id)
    .input("booking_id", booking_id)
    .input("subject", subject)
    .input("description", description)
    .query(query);

  return result.rowsAffected[0] === 1
    ? "Support ticket created successfully"
    : "Failed to create support ticket";
};


// Update support ticket
export const updateSupportTicketService = async (
    ticket_id: number,
    subject: string,
    description: string,
    status: string,
    admin_reply:string
): Promise<string> => {
    const db = getDbPool();
    const query = `
        UPDATE SupportTickets
        SET 
            subject = @subject,
            description = @description,
            status = @status,
            admin_reply=@admin_reply,
            updated_at = GETDATE()
        WHERE ticket_id = @ticket_id
    `;
    const result = await db
        .request()
        .input("ticket_id", ticket_id)
        .input("subject", subject)
        .input("description", description)
        .input("status", status)
        .input("admin_reply",admin_reply)
        .query(query);

    return result.rowsAffected[0] === 1? "Support ticket updated successfully": "Failed to update support ticket";
};

// Delete support ticket
export const deleteSupportTicketService = async (
    ticket_id: number
): Promise<string> => {
    const db = getDbPool();

    const result = await db
        .request()
        .input("ticket_id", ticket_id)
        .query("DELETE FROM SupportTickets WHERE ticket_id = @ticket_id");

    return result.rowsAffected[0] === 1? "Support ticket deleted successfully": "Failed to delete support ticket";
};

//admin reply
export const replySupportTicketService = async (
  ticket_id: number,
  admin_reply: string
): Promise<string> => {
  const db = getDbPool();

  const query = `
    UPDATE SupportTickets
    SET 
      admin_reply = @admin_reply,
      status = 'Responded',
      updated_at = GETDATE()
    WHERE ticket_id = @ticket_id
  `;

  const result = await db
    .request()
    .input("ticket_id", ticket_id)
    
    .input("admin_reply", admin_reply)
    .query(query);

  return result.rowsAffected[0] === 1
    ? "Reply sent successfully"
    : "Failed to send reply";
};


//admin close response
export const closeSupportTicketService = async (
  ticket_id: number
): Promise<string> => {
  const db = getDbPool();

  const result = await db
    .request()
    .input("ticket_id", ticket_id)
    .query(`
      UPDATE SupportTickets
      SET status = 'Closed', updated_at = GETDATE()
      WHERE ticket_id = @ticket_id
    `);

  return result.rowsAffected[0] === 1
    ? "Ticket closed successfully"
    : "Failed to close ticket";
};
