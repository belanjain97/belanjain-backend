const express = require("express");
const router = express.Router();
const statistikController = require("../controllers/statistik");
const { verifyToken, checkRole } = require("../middleware/auth");

router.get(
  "/admin",
  verifyToken,
  checkRole(["admin"]),
  statistikController.getStatistikAdmin,
);

router.get(
  "/penjual/:id_toko",
  verifyToken,
  statistikController.getStatistikPenjual,
);

module.exports = router;
