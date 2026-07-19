const express = require("express");
const router = express.Router();
const penggunaController = require("../controllers/pengguna");
const { verifyToken, checkRole } = require("../middleware/auth");
const { upload } = require("../middleware/upload");

router.get("/", penggunaController.getAllPengguna);
router.get("/role/:role", penggunaController.getPenggunaByRole);
router.post("/register", penggunaController.register);
router.post("/login", penggunaController.login);

router.get("/me", verifyToken, penggunaController.getMe);

router.get("/:id", penggunaController.getPenggunaById);

router.put("/:id", verifyToken, penggunaController.updatePengguna);
router.put(
  "/:id/role",
  verifyToken,
  checkRole(["admin"]),
  penggunaController.updateRolePengguna,
);
router.delete(
  "/:id",
  verifyToken,
  checkRole(["admin"]),
  penggunaController.deletePengguna,
);

router.post(
  "/:id/upload-foto",
  verifyToken,
  upload.single("foto"),
  penggunaController.uploadFotoProfil,
);

module.exports = router;
