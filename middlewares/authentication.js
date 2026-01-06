const jwt = require("jsonwebtoken");
const User = require("../models/user");

function checkForAuthenticationCookie(cookieName) {
  return async (req, res, next) => {
    const token = req.cookies?.[cookieName];

    if (!token) {
      req.user = null;
      res.locals.user = null;
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded.id || decoded._id;

      const user = await User.findById(userId).select("-password");

      req.user = user;
      res.locals.user = user;
    } catch (err) {
      req.user = null;
      res.locals.user = null;
    }

    next();
  };
}

module.exports = { checkForAuthenticationCookie };
