import { type Context } from 'hono'
import * as feedService from './feed.service.js'

// Get all feeds
export const getAllfeeds = async (c: Context) => {
  try {
    const feed_type= c.req.query('feed_type')
      ? String(c.req.query('feed_type'))
      : undefined;
    const stock = c.req.query('stock')
      ? Number(c.req.query('stock'))
      : undefined;

    const result= await feedService.getAllfeedsService({ feed_type: feed_type, stock: stock });
    return c.json(result, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// Get single feed
export const getFeedById = async (c: Context) => {
  try {
    const feed_id = Number(c.req.param('feed_id'));
    const result = await feedService.getfeedByIdService(feed_id);
    if (!result ) return c.json({ error: 'feed not found' }, 404);
    return c.json(result, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// Create new feed
export const createFeed = async (c: Context) => {
  try {
      const data = await c.req.json();
      const required = [ 'feed_name','feed_type', 'price','stock' ];

    for (const field of required) {
      if (!data[field]) return c.json({ error: `${field} is required` }, 400);
    }

    const newItem = await feedService.createFeedService(data);
    return c.json(newItem, 201);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// Update feed
export const updateFeed = async (c: Context) => {
  try {
    const feed_id = Number(c.req.param('feed_id'));
    const data = await c.req.json();
    const result = await feedService.updateFeedService(feed_id, data);
    if (!result) return c.json({ error: 'feed not found' }, 404);
    return c.json({message:'Feed updated successfully '}, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// Delete feed
export const deleteFeed = async (c: Context) => {
  try {
    const feed_id = Number(c.req.param('feed_id'));
    const result= await feedService.deleteFeedService(feed_id);
    if (!result) return c.json({ error: 'feed not found' }, 404);
    return c.json({ message: 'feed deleted successfully' }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};
