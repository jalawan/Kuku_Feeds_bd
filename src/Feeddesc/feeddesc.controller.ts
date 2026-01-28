import { type Context } from "hono";
import * as feedDescServices from "./feeddesc.service.js";

// get all feed desc (admin only)
export const getAllfeedDescs = async (c: Context) => {
    try {
        const result = await feedDescServices.getAllfeedDescService();

        if (result.length === 0) {
            return c.json({ message: 'No feed desc found' }, 404);
        }

        return c.json(result);
    } catch (error: any) {
        console.error('Error fetching feed desc:', error.message);
        return c.json({ error: 'Failed to fetch feed desc' }, 500);
    }
};

// get feed desc by ID
export const getfeedDescById = async (c: Context) => {
    const feedDesc_id = parseInt(c.req.param("feedDesc_id"));

    try {
        const result = await feedDescServices.getfeedDescById(feedDesc_id);

        if (result === null) {
            return c.json({ error: 'Feed desc not found' }, 404);
        }

        return c.json(result);
    } catch (error) {
        console.error('Error fetching feed desc:', error);
        return c.json({ error: 'Failed to fetch feed desc' }, 500);
    }
};

// create new feed desc
export const createfeedDesc = async (c: Context) => {
    try {
        const body = await c.req.json() as {
            feed_name:string,
            feed_type: string,
            description:string,
            imageURL:string,
        };

        const response = await feedDescServices.createfeedDescService(
            body.feed_name,
            body.feed_type,
            body.description,
            body.imageURL
        );

        if (response === 'Failed to create feedDesc') {
            return c.json({ error: 'Failed to create feed desc' }, 400);
        }

        return c.json({ message: 'Feed desc created successfully' });
    } catch (error) {
        console.error('Error creating feed desc:', error);
        return c.json({ error: 'Failed to create feed desc' }, 500);
    }
};

// update feed desc by ID
export const updatefeedDesc = async (c: Context) => {
    try {
        const feedDesc_id = parseInt(c.req.param("feedDesc_id"));
        const body = await c.req.json();

        // check if feed desc exists
        const existing = await feedDescServices.getfeedDescById(feedDesc_id);
        if (existing === null) {
            return c.json({ error: 'Feed desc not found' }, 404);
        }

        const result = await feedDescServices.updatefeedDesc(
            feedDesc_id,
            body.feed_name,
            body.feed_type,
            body.description,
            body.imageURL
        );

        if (result === "Failed to update feedDesc") {
            return c.json({ error: 'Failed to update feed desc' }, 400);
        }

        return c.json({ message: 'Feed desc updated successfully' });
    } catch (error) {
        console.error("Error updating feed desc:", error);
        return c.json({ error: "Failed to update feed desc" }, 500);
    }
};

// delete feed desc by ID
export const deletefeedDesc = async (c: Context) => {
    const feedDesc_id = parseInt(c.req.param("feedDesc_id"));

    try {
        // check if record exists
        const existing = await feedDescServices.getfeedDescById(feedDesc_id);
        if (existing === null) {
            return c.json({ error: 'Feed descriptionnot found' }, 404);
        }

        const result = await feedDescServices.deletefeedDesc(feedDesc_id);

        if (result === "Failed to delete feedDesc") {
            return c.json({ error: "Failed to delete feed descifications" }, 400);
        }

        return c.json({ message: "Feed desc deleted successfully" });
    } catch (error) {
        console.error("Error deleting feed desc:", error);
        return c.json({ error: "Failed to delete feed descifications" }, 500);
    }
};
