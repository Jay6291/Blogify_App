const { Schema, model } = require("mongoose");

const blogSchema = new Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    coverImageURL: { type: String }, // optional
    createdBy: { type: Schema.Types.ObjectId, ref: "User" }, // capital U
  },
  { timestamps: true }
);

const Blog = model("Blog", blogSchema); // capitalize model name
module.exports = Blog;
