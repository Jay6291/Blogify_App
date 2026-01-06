const { Router } = require("express");
const router = Router();
const Blog = require("../models/Blog");
const Comment = require("../models/comment");
const upload = require("../middlewares/upload");
const {
  checkForAuthenticationCookie,
} = require("../middlewares/authentication");

// ---------------------------
// GET all blogs → /blog
// ---------------------------
router.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find()
      .sort({ createdAt: -1 })
      .populate("createdBy", "fullName");

    res.render("home", { user: req.user || null, blogs }); // ✅ pass blogs
  } catch (err) {
    console.log("Error fetching blogs:", err);
    res.status(500).send("Error fetching blogs");
  }
});

// ---------------------------
// GET add blog form → /blog/add-new
// ---------------------------
router.get("/add-new", checkForAuthenticationCookie("token"), (req, res) => {
  if (!req.user) return res.redirect("/user/signin");
  return res.render("addBlog", { user: req.user });
});

// ---------------------------
// POST add blog → /blog/add-new
// ---------------------------
router.post(
  "/add-new",
  checkForAuthenticationCookie("token"),
  upload.single("coverImage"),
  async (req, res) => {
    if (!req.user) return res.redirect("/user/signin");

    const { title, body } = req.body;

    if (!title || !body) return res.status(400).send("Title and body required");

    try {
      const newBlog = new Blog({
        title,
        body,
        coverImageURL: req.file?.filename,
        createdBy: req.user._id,
      });

      await newBlog.save();
      res.redirect("/blog");
    } catch (err) {
      console.log(err);
      res.status(500).send("Error saving blog");
    }
  }
);

// ---------------------------
// GET single blog → /blog/:id
// ---------------------------
router.get("/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate(
      "createdBy",
      "fullName profileImageURL" // ✅ include profile image
    );

    if (!blog) return res.status(404).send("Blog not found");

    // ✅ Fetch comments for this blog
    const comments = await Comment.find({ blogId: blog._id })
      .sort({ createdAt: -1 })
      .populate("createdBy", "fullName profileImageURL");

    // ✅ Pass comments to EJS
    res.render("blogDetail", {
      blog,
      user: req.user || null,
      comments, // <-- THIS IS IMPORTANT
    });
  } catch (err) {
    console.log("Error fetching blog:", err);
    res.status(500).send("Error fetching blog");
  }
});

module.exports = router;
