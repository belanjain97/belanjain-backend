const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blog");
const { verifyToken, checkRole } = require("../middleware/auth");
const { upload } = require("../middleware/upload");

router.get("/", blogController.getAllBlogs);
router.get("/:id", blogController.getBlogById);

router.post("/", verifyToken, checkRole(["admin"]), blogController.createBlog);
router.put(
  "/:id",
  verifyToken,
  checkRole(["admin"]),
  blogController.updateBlog,
);
router.delete(
  "/:id",
  verifyToken,
  checkRole(["admin"]),
  blogController.deleteBlog,
);

router.post(
  "/:id/upload-foto",
  verifyToken,
  checkRole(["admin"]),
  upload.single("foto"),
  blogController.uploadFotoBlog,
);

module.exports = router;
