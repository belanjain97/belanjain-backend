const express = require("express");
const router = express.Router();
const keranjangController = require("../controllers/keranjang");
const { verifyToken } = require("../middleware/auth");

router.get(
  "/pengguna/:id_pengguna",
  verifyToken,
  keranjangController.getKeranjangByPengguna,
);

router.post("/", verifyToken, keranjangController.addToKeranjang);

router.put("/:id", verifyToken, keranjangController.updateKeranjang);

router.delete("/:id", verifyToken, keranjangController.deleteFromKeranjang);

router.delete(
  "/pengguna/:id_pengguna/clear",
  verifyToken,
  keranjangController.clearKeranjang,
);

module.exports = router;
