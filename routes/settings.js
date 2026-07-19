const express = require("express");
const router = express.Router();
const settingsController = require("../controllers/settings");
const { verifyToken, checkRole } = require("../middleware/auth");
const { upload } = require("../middleware/upload");

router.get("/", settingsController.getAllSettings);
router.get("/:key", settingsController.getSettingByKey);

router.post(
  "/",
  verifyToken,
  checkRole(["admin"]),
  settingsController.createSetting,
);
router.put(
  "/:key",
  verifyToken,
  checkRole(["admin"]),
  settingsController.updateSetting,
);
router.delete(
  "/:key",
  verifyToken,
  checkRole(["admin"]),
  settingsController.deleteSetting,
);

router.post(
  "/upload-logo",
  verifyToken,
  checkRole(["admin"]),
  upload.single("logo"),
  settingsController.uploadLogoPerusahaan,
);

module.exports = router;
