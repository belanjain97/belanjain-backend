const express = require("express");
const router = express.Router();
const transaksiController = require("../controllers/transaksi");
const { verifyToken, checkRole } = require("../middleware/auth");

router.get(
  "/",
  verifyToken,
  checkRole(["admin"]),
  transaksiController.getAllTransaksi,
);

router.get(
  "/pengguna/:id_pengguna",
  verifyToken,
  transaksiController.getTransaksiByPengguna,
);

router.get("/:id", verifyToken, transaksiController.getTransaksiById);

module.exports = router;
