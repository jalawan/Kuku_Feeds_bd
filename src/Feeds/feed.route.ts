import { Hono } from 'hono';
import {getAllfeeds,updateFeed,deleteFeed, getFeedById, createFeed,} from '../Feeds/feed.controller.js';
// import { bothRolesAuth } from '../middleware/bearerAuth.js';

const feedRoutes = new Hono();

feedRoutes.get('/feeds', getAllfeeds);
feedRoutes.get('/feed/:feed_id', getFeedById);
feedRoutes.post('/feed', createFeed);
feedRoutes.put('/feed/:feed_id', updateFeed);//, bothRolesAuth
feedRoutes.delete('/feed/:feed_id', deleteFeed);

export default feedRoutes;
