const { Schema, model } = require("mongoose");
const { createHmac, randomBytes } = require("crypto");
const { createTokenForUser } = require("../services/authentication");

const UserSchema = new Schema(
  {
    fullName: { type: String, required: true },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    salt: {
      type: String,
    },

    password: {
      type: String,
      required: true,
    },

    profileImageURL: {
      type: String,
      default: "images/default.png",
    },

    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER",
    },
  },
  { timestamps: true }
);

/* 🔐 PASSWORD HASH */
UserSchema.pre("save", async function () {
  // password change nahi hua to re-hash mat karo
  if (!this.isModified("password")) return;

  const salt = randomBytes(16).toString("hex");

  this.password = createHmac("sha256", salt)
    .update(this.password)
    .digest("hex");

  this.salt = salt;
});

/* 🔑 LOGIN CHECK */
UserSchema.statics.matchPasswordAndGenerateToken = async function (
  email,
  password
) {
  const user = await this.findOne({ email });

  if (!user) {
    throw new Error("User not found");
  }

  const userProvidedHash = createHmac("sha256", user.salt)
    .update(password)
    .digest("hex");

  if (userProvidedHash !== user.password) {
    throw new Error("Invalid password");
  }

  // safe payload (no password, no salt)
  const token = createTokenForUser({
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    profileImageURL: user.profileImageURL,
  });

  return token;
};

const User = model("User", UserSchema);
module.exports = User;
