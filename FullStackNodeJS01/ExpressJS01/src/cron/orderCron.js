const cron = require('node-cron');
const Order = require('../models/order');

const startOrderCron = () => {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);
      
      // Find orders with status 1 (New Order) that are older than 30 minutes
      const result = await Order.updateMany(
        { 
          status: 1, 
          createdAt: { $lt: thirtyMinsAgo } 
        },
        { 
          $set: { status: 2 } 
        }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`[CRON] Auto-confirmed ${result.modifiedCount} orders.`);
      }
    } catch (error) {
      console.error("[CRON] Error updating order statuses:", error);
    }
  });
  console.log("Order cron job started.");
};

module.exports = { startOrderCron };
