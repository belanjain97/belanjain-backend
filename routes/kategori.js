const express = require("express");
const router = express.Router();
const kategoriController = require("../controllers/kategori");
const { verifyToken, checkRole } = require("../middleware/auth");

router.get("/", kategoriController.getAllKategori);
router.get("/:id", kategoriController.getKategoriById);

router.post(
  "/",
  verifyToken,
  checkRole(["admin"]),
  kategoriController.createKategori,
);

router.put(
  "/:id",
  verifyToken,
  checkRole(["admin"]),
  kategoriController.updateKategori,
);

router.delete(
  "/:id",
  verifyToken,
  checkRole(["admin"]),
  kategoriController.deleteKategori,
);

module.exports = router;
