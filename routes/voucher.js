const express = require("express");
const router = express.Router();
const voucherController = require("../controllers/voucher");
const { verifyToken, checkRole } = require("../middleware/auth");

router.get("/", voucherController.getAllVoucher);
router.get("/kode/:kode", voucherController.getVoucherByKode);
router.get("/:id", voucherController.getVoucherById);

router.get(
  "/admin",
  verifyToken,
  checkRole(["admin"]),
  voucherController.getAllVoucherAdmin,
);

router.post(
  "/",
  verifyToken,
  checkRole(["admin"]),
  voucherController.createVoucher,
);
router.put(
  "/:id",
  verifyToken,
  checkRole(["admin"]),
  voucherController.updateVoucher,
);
router.delete(
  "/:id",
  verifyToken,
  checkRole(["admin"]),
  voucherController.deleteVoucher,
);

module.exports = router;
