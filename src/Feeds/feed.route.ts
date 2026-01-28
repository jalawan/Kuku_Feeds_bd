import { Hono } from 'hono';
import {getAllfeeds,updatefeed,deletefeed, getfeedById, createfeed,} from '../Feeds/feed.controller.js';
// import { bothRolesAuth } from '../middleware/bearerAuth.js';

const feedRoutes = new Hono();

feedRoutes.get('/feeds', getAllfeeds);
feedRoutes.get('/feed/:feed_id', getfeedById);
feedRoutes.post('/feed', createfeed);
feedRoutes.put('/feed/:feed_id', updatefeed);//, bothRolesAuth
feedRoutes.delete('/feed/:feed_id', deletefeed);

export default feedRoutes;
