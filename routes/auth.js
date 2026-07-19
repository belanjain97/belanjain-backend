const express = require("express");
const router = express.Router();
const passport = require("passport");
const googleAuthController = require("../controllers/googleAuth");
const { verifyToken } = require("../middleware/auth");

router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);

router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/login" }),
  googleAuthController.googleCallback,
);

router.get("/status", verifyToken, googleAuthController.googleStatus);

router.post("/logout", googleAuthController.googleLogout);

module.exports = router;
