const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/user");
require("dotenv").config(); // ✅ .env variables

// -----------------
// SIGNIN PAGE
// -----------------
router.get("/signin", (req, res) => {
  res.render("signin", { error: null });
});

// SIGNUP
router.get("/signup", (req, res) => {
  res.render("signup", { error: null });
});

// -----------------
// SIGNIN POST
// -----------------
router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    // User login validation
    const user = await User.matchPassword(email, password);

    if (!user) throw new Error("Invalid email or password");

    // JWT token using .env secret
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    // Set cookie
    res.cookie("token", token, { httpOnly: true });

    return res.redirect("/"); // req.user handled by middleware
  } catch (err) {
    return res.render("signin", { error: err.message });
  }
});

// -----------------
// SIGNUP POST
// -----------------
router.post("/signup", async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // Create new user
    const user = await User.create({ fullName, email, password });

    // 🔥 AUTO LOGIN AFTER SIGNUP
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.cookie("token", token, { httpOnly: true });

    return res.redirect("/");
  } catch (err) {
    return res.render("signup", { error: err.message });
  }
});
router.get("/logout", (req, res) => {
  res.clearCookie("token").redirect("/");
});

module.exports = router;
