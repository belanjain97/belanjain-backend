// routes/laporan.js
const express = require("express");
const router = express.Router();
const laporanController = require("../controllers/laporan");
const { verifyToken, checkRole } = require("../middleware/auth");

// ================= CUSTOMER ROUTES =================
// Buat laporan
router.post("/", verifyToken, laporanController.createLaporan);

// Lihat laporan sendiri
router.get(
  "/pelapor/:id_pelapor",
  verifyToken,
  laporanController.getLaporanByPelapor,
);

// ================= SELLER ROUTES =================
// Lihat laporan masuk ke toko
router.get(
  "/seller/:id_toko",
  verifyToken,
  checkRole(["penjual"]),
  laporanController.getLaporanByToko,
);

// Seller respon komplain
router.put(
  "/:id/seller-response",
  verifyToken,
  checkRole(["penjual"]),
  laporanController.sellerResponLaporan,
);

// Statistik laporan untuk seller
router.get(
  "/seller/:id_toko/statistik",
  verifyToken,
  checkRole(["penjual"]),
  laporanController.getStatistikLaporanSeller,
);

// ================= ADMIN ROUTES =================
// Lihat semua laporan
router.get(
  "/",
  verifyToken,
  checkRole(["admin"]),
  laporanController.getAllLaporan,
);

// Admin beri catatan/teguran
router.put(
  "/:id/admin-note",
  verifyToken,
  checkRole(["admin"]),
  laporanController.adminNoteLaporan,
);

// Admin blokir produk dari laporan
router.put(
  "/:id_laporan/block",
  verifyToken,
  checkRole(["admin"]),
  laporanController.blockProduct,
);

// ================= SHARED ROUTES =================
// Detail laporan
router.get("/:id", verifyToken, laporanController.getLaporanById);

// Update status
router.put("/:id/status", verifyToken, laporanController.updateStatusLaporan);

module.exports = router;
