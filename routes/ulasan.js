const express = require("express");
const router = express.Router();
const ulasanController = require("../controllers/ulasan");
const { verifyToken } = require("../middleware/auth");

router.get("/produk/:id_produk", ulasanController.getUlasanByProduk);

router.post("/", verifyToken, ulasanController.createUlasan);

router.delete("/:id", verifyToken, ulasanController.deleteUlasan);

module.exports = router;
