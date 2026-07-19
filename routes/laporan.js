const express = require("express");
const router = express.Router();
const laporanController = require("../controllers/laporan");
const { verifyToken, checkRole } = require("../middleware/auth");

router.post("/", verifyToken, laporanController.createLaporan);

router.get(
  "/pelapor/:id_pelapor",
  verifyToken,
  laporanController.getLaporanByPelapor,
);

router.get(
  "/seller/:id_toko",
  verifyToken,
  checkRole(["penjual"]),
  laporanController.getLaporanByToko,
);

router.put(
  "/:id/seller-response",
  verifyToken,
  checkRole(["penjual"]),
  laporanController.sellerResponLaporan,
);

router.get(
  "/seller/:id_toko/statistik",
  verifyToken,
  checkRole(["penjual"]),
  laporanController.getStatistikLaporanSeller,
);

router.get(
  "/",
  verifyToken,
  checkRole(["admin"]),
  laporanController.getAllLaporan,
);

router.put(
  "/:id/admin-note",
  verifyToken,
  checkRole(["admin"]),
  laporanController.adminNoteLaporan,
);

router.put(
  "/:id_laporan/block",
  verifyToken,
  checkRole(["admin"]),
  laporanController.blockProduct,
);

router.get("/:id", verifyToken, laporanController.getLaporanById);

router.put("/:id/status", verifyToken, laporanController.updateStatusLaporan);

module.exports = router;
