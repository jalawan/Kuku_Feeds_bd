import { getDbPool } from '../db/config.js';
import sql from 'mssql';

// Get all menu items (optionally filter by restaurant or category)
export const getAllMenuItems = async (filters?: {
  restaurant_id?: number;
  category_id?: number;
}) => {
  const pool = getDbPool();
  let query = 'SELECT * FROM MenuItems WHERE 1=1';
  const request = pool.request();

  if (filters?.restaurant_id) {
    query += ' AND restaurant_id = @restaurant_id';
    request.input('restaurant_id', sql.Int, filters.restaurant_id);
  }

  if (filters?.category_id) {
    query += ' AND category_id = @category_id';
    request.input('category_id', sql.Int, filters.category_id);
  }

  const result = await request.query(query);
  return result.recordset;
};

// Get single menu item by ID
export const getMenuItemById = async (id: number) => {
  const pool = getDbPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM MenuItems WHERE menu_item_id = @id');
  return result.recordset[0];
};

// Create new menu item
export const createMenuItem = async (data: {
  restaurant_id: number;
  category_id: number;
  name: string;
  description?: string;
  price: number;
}) => {
  const pool = getDbPool();
  const result = await pool
    .request()
    .input('restaurant_id', sql.Int, data.restaurant_id)
    .input('category_id', sql.Int, data.category_id)
    .input('name', sql.NVarChar, data.name)
    .input('description', sql.NVarChar, data.description || null)
    .input('price', sql.Decimal(10, 2), data.price)
    .query(`
      INSERT INTO MenuItems (restaurant_id, category_id, name, description, price)
      OUTPUT INSERTED.*
      VALUES (@restaurant_id, @category_id, @name, @description, @price)
    `);
  return result.recordset[0];
};

// Update menu item
export const updateMenuItem = async (
  id: number,
  data: {
    name?: string;
    description?: string;
    price?: number;
    is_available?: boolean;
  }
) => {
  const pool = getDbPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .input('name', sql.NVarChar, data.name || null)
    .input('description', sql.NVarChar, data.description || null)
    .input('price', sql.Decimal(10, 2), data.price ?? null)
    .input('is_available', sql.Bit, data.is_available ?? 1)
    .query(`
      UPDATE MenuItems
      SET
        name = COALESCE(@name, name),
        description = COALESCE(@description, description),
        price = COALESCE(@price, price),
        is_available = COALESCE(@is_available, is_available)
      OUTPUT INSERTED.*
      WHERE menu_item_id = @id
    `);
  return result.recordset[0];
};

// Delete menu item
export const deleteMenuItem = async (id: number) => {
  const pool = getDbPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('DELETE FROM MenuItems WHERE menu_item_id = @id');
  return result.rowsAffected[0] > 0;
};
