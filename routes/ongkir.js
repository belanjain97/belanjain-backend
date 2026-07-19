const express = require("express");
const router = express.Router();
const ongkirController = require("../controllers/ongkir");
const { verifyToken } = require("../middleware/auth");

router.post("/cost", verifyToken, ongkirController.checkOngkir);
router.get(
  "/tracking/:tracking_id",
  verifyToken,
  ongkirController.checkTracking,
);
router.get("/search-area", verifyToken, ongkirController.searchArea);

module.exports = router;
