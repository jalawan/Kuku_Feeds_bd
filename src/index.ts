import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import userRoutes from './users/user.route.js'
import initDatabaseConnection from './db/dbconfig.js' 
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import authRoutes from './Auth/auth.route.js'
import bookingRoutes from './bookings/bookings.route.js'
import orderRoutes from './Orders/orders.routes.js'
import orderItemRoutes from './OrderItems/orderitems.routes.js'
import feedRoutes from './Feeds/feed.route.js'
import paymentRoutes from './payments/payments.route.js'
import supportTicketRoutes from './support -tickets/customer.route.js'
import feedDescRoutes from './Feeddesc/feeddesc.route.js'
import dataRoutes from './dashboard-data/dashboard-data.route.js'


const app = new Hono()


// Apply middlewares
app.use('*', logger());



//enable cors
app.use(cors())


app.get('/', (c) => {
  return c.text('Hello Hono!')
})

// Mount Routes
app.route('/api',authRoutes)
app.route('/api', userRoutes)
app.route('/api',bookingRoutes)
app.route('/api',orderRoutes)
app.route('/api',orderItemRoutes)
app.route('/api',feedRoutes)
app.route('/api',paymentRoutes)
app.route('/api',supportTicketRoutes)
app.route('/api',feedDescRoutes)
app.route('/api',dataRoutes)




//404 handler
app.notFound((c) =>
  c.json(
    {
      success: false,
      message: 'Route not found',
      path: c.req.path,
    },
    404
  )
);



// Initialize database connection
initDatabaseConnection()
.then(() => {
  serve({
    fetch: app.fetch,
    port: 3000,
  }, (info) => {
    console.log(`Server is running on http://localhost:${info.port}`)
  })
})
.catch((error) => {
  console.error('Failed to initialize database connection:', error);
});

