const express = require("express");
const router = express.Router();
const pesananController = require("../controllers/pesanan");
const { verifyToken, checkRole } = require("../middleware/auth");

router.get(
  "/",
  verifyToken,
  checkRole(["admin"]),
  pesananController.getAllPesanan,
);

router.get(
  "/pengguna/:id_pengguna",
  verifyToken,
  pesananController.getPesananByPengguna,
);
router.get("/:id", verifyToken, pesananController.getPesananById);
router.post("/", verifyToken, pesananController.createPesanan);
router.put("/:id/pembayaran", verifyToken, pesananController.updatePembayaran);

router.put(
  "/:id/payment-status",
  verifyToken,
  pesananController.updateStatusAfterPayment,
);

router.put("/:id/cancel", verifyToken, pesananController.cancelPesanan);

router.get(
  "/toko/:id_toko",
  verifyToken,
  checkRole(["penjual", "admin"]),
  pesananController.getPesananByToko,
);

router.put("/:id/status", verifyToken, pesananController.updateStatusPesanan);

module.exports = router;
