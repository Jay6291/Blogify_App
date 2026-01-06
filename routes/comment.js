const express = require("express");
const Comment = require("../models/comment");
const router = express.Router();

// POST comment
router.post("/:blogId", async (req, res) => {
  try {
    if (!req.user) return res.redirect("/signin");

    // Create comment
    await Comment.create({
      content: req.body.content,
      blogId: req.params.blogId,
      createdBy: req.user._id,
    });

    // Redirect back to the blog page
    res.redirect(`/blog/${req.params.blogId}`);
  } catch (err) {
    console.log("Error adding comment:", err);
    res.redirect(`/blog/${req.params.blogId}`);
  }
});

module.exports = router;
