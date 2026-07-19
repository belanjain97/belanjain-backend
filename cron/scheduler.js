const cron = require("node-cron");
const {
  checkDiscountedWishlist,
  checkOldWishlist,
  checkLowStock,
  deleteExpiredWishlist,
} = require("./wishlistReminder");
const { checkUnresolvedComplaints } = require("./komplainReminder");

cron.schedule("0 8,12,18 * * *", () => {
  console.log("[SCHEDULER] Running checkDiscountedWishlist...");
  checkDiscountedWishlist();
});

cron.schedule("0 9 * * *", () => {
  console.log("[SCHEDULER] Running checkOldWishlist...");
  checkOldWishlist();
});

cron.schedule("0 7,14,20 * * *", () => {
  console.log("[SCHEDULER] Running checkLowStock...");
  checkLowStock();
});

cron.schedule("0 1 * * 0", () => {
  console.log("[SCHEDULER] Running deleteExpiredWishlist...");
  deleteExpiredWishlist();
});

cron.schedule("0 8,18 * * *", () => {
  console.log("[SCHEDULER] Running checkUnresolvedComplaints...");
  checkUnresolvedComplaints();
});

console.log("[SCHEDULER] All cron jobs started successfully!");
console.log("  - Wishlist discount check: 08:00, 12:00, 18:00");
console.log("  - Old wishlist reminder: 09:00");
console.log("  - Low stock alert: 07:00, 14:00, 20:00");
console.log("  - Wishlist expiry deletion: Every Sunday at 01:00");
console.log("  - Komplain reminder: 08:00, 18:00");
