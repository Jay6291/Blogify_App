const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const Blog = require("./models/Blog");
const {
  checkForAuthenticationCookie,
} = require("./middlewares/authentication");

dotenv.config();

const userRoute = require("./routes/user");
const blogRoute = require("./routes/blog");
const commentRoute = require("./routes/comment");

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// Authentication middleware
app.use(checkForAuthenticationCookie("token"));

// Static folders
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err));

// View engine
app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

// Routes
app.use("/user", userRoute);
app.use("/blog", blogRoute);
app.use("/comment", commentRoute);

// Home route → show all blogs
app.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find()
      .sort({ createdAt: -1 })
      .populate("createdBy", "fullName profileImageURL"); // fetch profile image too

    res.render("home", { user: req.user || null, blogs });
  } catch (err) {
    console.log("Error fetching blogs:", err);
    res.status(500).send("Error fetching blogs");
  }
});

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
