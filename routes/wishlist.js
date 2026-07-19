const express = require("express");
const router = express.Router();
const wishlistController = require("../controllers/wishlist");
const { verifyToken } = require("../middleware/auth");

router.get(
  "/pengguna/:id_pengguna",
  verifyToken,
  wishlistController.getWishlistByPengguna,
);

router.get(
  "/cek/:id_pengguna/:id_produk",
  verifyToken,
  wishlistController.cekWishlist,
);

router.post("/", verifyToken, wishlistController.addToWishlist);

router.delete(
  "/:id_pengguna/:id_produk",
  verifyToken,
  wishlistController.removeFromWishlist,
);

module.exports = router;
