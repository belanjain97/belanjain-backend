const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/payment");
const { verifyToken, checkRole } = require("../middleware/auth");

router.post("/webhook", paymentController.paymentWebhook);

router.get("/methods", verifyToken, paymentController.getPaymentMethods);

router.post("/create", verifyToken, paymentController.createPayment);

router.get(
  "/status/:payment_id",
  verifyToken,
  paymentController.checkPaymentStatus,
);

router.post(
  "/cancel/:payment_id",
  verifyToken,
  paymentController.cancelPayment,
);

module.exports = router;
