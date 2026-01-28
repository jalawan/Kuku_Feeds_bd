import { getDbPool } from "../db/dbconfig.js";

interface feedResponse {
    feed_id: number;
    feed_desc_id:number;
    price: number;
    stock:number;
    is_active:boolean;
    created_at?: Date;
    updated_at?: Date;
}

//  Get all feeds
export const getAllfeedsService = async (): Promise<feedResponse[]> => {
    const db = getDbPool();
    const query = 
    `SELECT f.* ,fd.feed_name, fd.feed_type, fd.description,fd.imageURL
     FROM Feeds f
     LEFT JOIN FeedDescription fd ON f.feed_desc_id= fd.feedDesc_id`;
    const result = await db.request().query(query);
    return result.recordset;
};


// ✅ FILTER + SORT SERVICE (NEW ✅✅✅)
export const filterFeedsService = async (
  minPrice?: number,
  maxPrice?: number,
  feed_name?:string,
  feed_type?: string,
  is_active?: boolean,
  sort?: "asc" | "desc"
): Promise<feedResponse[]> => {
  const db = getDbPool();

  let query = `
    SELECT f.*,
           fd.feed_name, fd.model, fd.year,fd.feed_type, fd.description, fd.imageURL
    FROM Feeds f
    JOIN FeedDescription fd
      ON f.feed_desc_id = fd.feedDesc_id
    WHERE 1 = 1
  `;

  const request = db.request();

  if (minPrice !== undefined) {
    query += " AND f.price >= @minPrice";
    request.input("minPrice", minPrice);
  }

  if (maxPrice !== undefined) {
    query += " AND f.price <= @maxPrice";
    request.input("maxPrice", maxPrice);
  }

  if (feed_type) {
    query += " AND fd.feed_type = @feed_type";
    request.input("fuel_type", feed_type);
  }

  if (feed_name) {
    query += " AND fd.feed_name = @feed_name";
    request.input("feed_name", feed_name);
  }

  if (is_active !== undefined) {
    query += " AND f.is_active = @is_active";
    request.input("is_active", is_active);
  }

  if (sort === "asc") {
    query += " ORDER BY f.price ASC";
  } else if (sort === "desc") {
    query += " ORDER BY v.price DESC";
  }

  const result = await request.query(query);
  return result.recordset;
};

//  Get feed by ID
export const getfeedByIdService = async (feed_id: number): Promise<feedResponse | null> => {
    const db = getDbPool();
    const query = `SELECT f.feed_id, f.price, f.stock,f.is_active,
       fd.feedDesc_id, fd.feed_name, fd.feed_type, fd.description,fd.imageURL
FROM Feeds f
JOIN FeedDescription fd ON f.feed_desc_id = fd.feedDesc_id
WHERE f.feed_id = @feed_id;`
;
    const result = await db.request()
        .input('feed_id', feed_id)
        .query(query);
    return result.recordset[0] || null;
};

//  Get feed by price
// export const getfeedBypriceService = async (price: string): Promise<feedResponse | null> => {
//     const db = getDbPool();
//     const query = 'SELECT * FROM feeds WHERE price = @price';
//     const result = await db.request()
//         .input('price', price)
//         .query(query);
//     return result.recordset[0] || null;
// };

//  Create new feed (added)
export const createfeedService = async (
  feed_desc_id: number,
  price: number,
  stock:number,
  is_active: boolean = true
) => {
  const db = getDbPool()
  const query = `
    INSERT INTO Feeds (feed_desc_id, price,stock, is_active)
    OUTPUT INSERTED.*
    VALUES (@feed_desc_id, @price,@stock @is_active)
  `
  const result = await db.request()
    .input('feed_desc_id', feed_desc_id)
    .input('price', price)
    .input('stock',stock)
    .input('is_active', is_active)
    .query(query)

  return result.rowsAffected[0] === 1 ? 'Feed successfully created' : 'Failed to create feed'
};

//  Update feed by ID
export const updatefeedService = async (
    feed_id:number,
    feed_desc_id: string,
    price: string,
    stock:number,
    is_active: boolean
   
): Promise<feedResponse | null> => {
    const db = getDbPool();
    const query = `
        UPDATE Feeds
        SET feed_desc_id = @feed_desc_id,is_active=@is_active,
            updated_at = GETDATE()
        OUTPUT INSERTED.*
        WHERE feed_id = @feed_id
    `;
    const result = await db.request()
        .input('feed_id',feed_id)
        .input('feed_desc_id', feed_desc_id)
        .input('price', price)
        .input('stock',stock)
        .input('is_active',is_active)
        .query(query);
    return result.recordset[0] || null;
};

// ✅ Delete feed by ID
export const deletefeedService = async (feed_id: number): Promise<string> => {
    const db = getDbPool();
    const query = 'DELETE FROM Feeds WHERE feed_id = @feed_id';
    const result = await db.request()
        .input('feed_id', feed_id)
        .query(query);
    return result.rowsAffected[0] === 1 ? "feed deleted successfully 🎊" : "Failed to delete feed";
};
