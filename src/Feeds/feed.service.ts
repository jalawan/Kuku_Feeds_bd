import { getDbPool } from '../db/dbconfig.js';
import sql from 'mssql';

// Get all feeds (optionally filter by field_type or stock)
export const getAllfeedsService = async (filters?: {
  feed_type?: string;
  stock?: number;
}) => {
  const pool = getDbPool();
  let query = 'SELECT * FROM feeds WHERE 1=1';
  const request = pool.request();

  if (filters?.feed_type) {
    query += ' AND feed_type = @feed_type';
    request.input('feed_type', sql.Int, filters.feed_type);
  }

  if (filters?.stock) {
    query += ' AND stock = @stock';
    request.input('stock', sql.Int, filters.stock);
  }

  const result = await request.query(query);
  return result.recordset;
};

// Get single feed by ID
export const getfeedByIdService = async (feed_id: number) => {
  const pool = getDbPool();
  const result = await pool
    .request()
    .input('feed_id', sql.Int, feed_id)
    .query('SELECT * FROM Feeds WHERE feed_id = @feed_id');
  return result.recordset[0];
};

// Create new feed
export const createFeedService = async (data: {
    feed_name: string;
    feed_type: string;
    price: number;
    stock: number;
    description?: string;
}) => {
  const pool = getDbPool();
  const result = await pool
    .request()
    .input('feed_name', sql.NVarChar, data.feed_name)
    .input('feed_type', sql.NVarChar, data.feed_type)
    .input('price', sql.Decimal(10, 2), data.price)
    .input('stock', sql.Int, data.stock)
    .input('description', sql.NVarChar, data.description || null)
    .query(`
      INSERT INTO Feeds (feed_type, stock, feed_name, description, price)
      OUTPUT INSERTED.*
      VALUES (@feed_type, @stock, @feed_name, @description, @price)
    `);
  return result.recordset[0];
};

// Update feed
export const updateFeedService = async (
  feed_id: number,
  data: {
    feed_name?: string;
    feed_type?: string;
    description?: string;
    price?: number;
    is_active?: boolean;
  }
) => {
  const pool = getDbPool();
  const result = await pool
    .request()
    .input('feed_id', sql.Int, feed_id)
    .input('feed_name', sql.NVarChar, data.feed_name || null)
    .input('feed_type', sql.NVarChar, data.feed_type || null)
    .input('description', sql.NVarChar, data.description || null)
    .input('price', sql.Decimal(10, 2), data.price ?? null)
    .input('is_active', sql.Bit, data.is_active ?? 1)
    .query(`
      UPDATE Feeds
      SET
        feed_name = COALESCE(@feed_name, feed_name),
        description = COALESCE(@description, description),
        price = COALESCE(@price, price),
        is_active = COALESCE(@is_active, is_active)
      OUTPUT INSERTED.*
      WHERE feed_id = @feed_id
    `);
  return result.recordset[0];
};

// Delete feed
export const deleteFeedService = async (feed_id: number) => {
  const pool = getDbPool();
  const result = await pool
    .request()
    .input('feed_id', sql.Int, feed_id)
    .query('DELETE FROM Feeds WHERE feed_id = @feed_id');
  return result.rowsAffected[0] > 0;
};
