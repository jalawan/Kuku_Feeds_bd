import { getDbPool } from "../db/dbconfig.js";

interface feedDescResponse {
    feedDesc_id: number;
    feed_name:string;
    feed_type: string;
    description:string;
    imageURL:string;
}

// Get all vehicle desc
export const getAllfeedDescService = async (): Promise<feedDescResponse[]> => {
    const db = getDbPool(); 
    const query = "SELECT * FROM FeedDescription ORDER BY feedDesc_id";
    const result = await db.request().query(query);
    return result.recordset;
};

// Get feedDesc by ID
export const getfeedDescById = async (
    feedDesc_id: number
): Promise<feedDescResponse[] | null> => {
    const db = getDbPool();
    const result = await db
        .request()
        .input("feedDesc_id", feedDesc_id)
        .query("SELECT * FROM FeedDescription WHERE feedDesc_id = @feedDesc_id");

    return result.recordset.length > 0 ? result.recordset : null;
};

// Create a new vehicle desc
export const createfeedDescService = async (
    feed_name:string,
    feed_type: string,
    description:string,
    imageURL:string,
  
):Promise<string>  => {
  const db = getDbPool()
  const query = `
    INSERT INTO FeedDescription
    (feed_name,feed_type,description,imageURL)
    OUTPUT INSERTED.feedDesc_id
    VALUES (@feed_name,@feed_type,@description,@imageURL)
  `
  const result = await db.request()
    .input('feed_name', feed_name)
    .input('feed_type', feed_type)
    .input('descriptiion', description)
    .input('imageURL',imageURL)
    .query(query)

  return result.recordset[0].feedDesc_id
}

// Update feedDesc by ID
export const updatefeedDesc = async (
    feedDesc_id: number,
    feed_name:string,
    feed_type: string,
    description:string,
    imageURL:string
): Promise<string> => {
    const db = getDbPool();

    const query = `
        UPDATE feedDescription
        SET 
            feed_name=@feed_name
            feed_type=@feed_type
            description=@description
            imageURL = @imageURL
        WHERE feedDesc_id = @feedDesc_id
    `;

    const result = await db
        .request()
        .input('feedDesc_id',feedDesc_id)
        .input('feed_name', feed_name)
        .input('feed_type', feed_type)
        .input('descriptiion', description)
        .input("imageURL", imageURL)
        .query(query);

    return result.rowsAffected[0] === 1 ? "feedDesc updated successfully": "Failed to update feedDesc";
};

// Delete feedDesc with ID
export const deletefeedDesc = async (feedDesc_id: number): Promise<string> => {
    const db = getDbPool();

    const result = await db
        .request()
        .input("feedDesc_id", feedDesc_id)
        .query("DELETE FROM FeedDescription WHERE feedDesc_id = @feedDesc_id");

    return result.rowsAffected[0] === 1? "feedDesc deleted successfully": "Failed to delete feedDesc";
};
