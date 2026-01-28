import { type Context } from "hono"
import * as feedServices from "./feed.service.js";

//get all feeds (admin only)
export const getAllfeeds = async (c: Context) => {
    try {
        const result = await feedServices.getAllfeedsService();
        // console.log("🚀 ~ getAllfeeds ~ result:", result)
        if (result.length === 0) {
            return c.json({ message: 'No feeds found' }, 404);
        }
        return c.json(result);
    } catch (error: any) {
        console.error('Error fetching feeds:', error.message);
        return c.json({ error: 'Failed to fetch feeds' }, 500);
    }
};


//filter feeds
export const filterFeeds = async (c: Context) => {
  try {
    const minPrice = c.req.query("minPrice");
    const maxPrice = c.req.query("maxPrice");
    const feed_name = c.req.query("feed_name");
    const feed_type = c.req.query("feed_type");
    const is_active = c.req.query("is_active");
    const sort = c.req.query("sort");

    const feeds = await feedServices.filterFeedsService(
      minPrice ? Number(minPrice) : undefined,
      maxPrice ? Number(maxPrice) : undefined,
      feed_name || undefined,
      feed_type || undefined,
      is_active !== undefined ? is_active === "true" : undefined,
      sort === "asc" || sort === "desc" ? sort : undefined
    );

    return c.json(feeds, 200);
  } catch (error: any) {
    console.error("Error filtering feeds:", error);
    return c.json({ error: "Failed to filter feeds" }, 500);
  }
};



//get feed by feed_id (authenticated feeds can view themselves or any feed if admin)
export const getfeedById = async (c: Context) => {
    const feed_id = parseInt(c.req.param("feed_id"))
    
    try {
        const result = await feedServices.getfeedByIdService(feed_id);
        if (result === null) {
            return c.json({ error: 'feed not found' }, 404);
        }
      
        console.log(result)
       return c.json(result) 
        
    } catch (error) {
        console.error('Error fetching feed:', error);
        return c.json({ error: 'Failed to fetch feed' }, 500);
    }
}


/// add a new feed
export const createfeed= async(c:Context) =>{
    try{ 
        const body = await c.req.json () as { feed_id: number,feed_desc_id: number,price: number,stock:number,is_active:boolean}
        const response=await feedServices.createfeedService(body.feed_desc_id,body.price,body.stock,body.is_active)
        if(response.length===0){
            return c.json({error:'Failed to create feed'})

        }
        return c.json({message:'Successfull created Vahicle'})
    }catch(error){
        console.error('error',error)
        return c.json(error)

    }
}
//update feed by feed_id (feeds can update themselves, admins can update anyone)
export const updatefeed = async (c: Context) => {
    try {
        const feed_id = parseInt(c.req.param('feed_id'))
        const body = await c.req.json()

        //check if feed exists
        const checkExists = await feedServices.getfeedByIdService(feed_id);
        if (checkExists === null) {
            return c.json({ error: 'feed not found' }, 404);
        }
        const result = await feedServices.updatefeedService(feed_id, body.feed_desc_id, body.stock ,body.price, body.is_active);
        if (result === null) {
            return c.json({ error: 'Failed to update feed' }, 404);
        }

        return c.json({ message: 'feed updated successfully', updated_feed: result }, 200);
    } catch (error) {
        console.error('Error updating feed:', error);
        return c.json({ error: 'Failed to update feed' }, 500);
    }
}


// delete feed by feed_id (admin only)
export const deletefeed = async (c: Context) => {
  const feed_id = parseInt(c.req.param('feed_id'));
  try {
    // check if feed exists
    const check = await feedServices.getfeedByIdService(feed_id);
    if (!check) {
      return c.json({ success: false, message: 'Feed not found' }, 404);
    }

    // delete feed if exists
    const result = await feedServices.deletefeedService(feed_id);
    if (!result) {
      return c.json({ success: false, message: 'Failed to delete feed' }, 400);
    }

    return c.json({ success: true, message: 'Feed deleted successfully', deleted_feed: result }, 200);

  } catch (error: any) {
    console.error('Error deleting feed:', error);

    // Check for SQL foreign key constraint violation
    if (error?.originalError?.number === 547) {
      return c.json({
        success: false,
        message: 'Cannot delete feed: existing bookings found',
      }, 400);
    }

    return c.json({ success: false, message: 'Failed to delete feed' }, 500);
  }
};
