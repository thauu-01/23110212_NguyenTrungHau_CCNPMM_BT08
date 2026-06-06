require('dotenv').config();
const jwt = require('jsonwebtoken');
const auth = (req, res, next) => {
  const white_lists = ["/", "/register", "/login", "/seed", "/refresh", "/logout"];
  
  // Allow product routes without authentication (refined to not match wishlist/history sub-routes)
  const publicPatterns = [
    /^\/v1\/api\/products\/?(\?.*)?$/,                 // GET /v1/api/products
    /^\/v1\/api\/products\/search\/?(\?.*)?$/,          // GET /v1/api/products/search
    /^\/v1\/api\/products\/top\/?$/,                   // GET /v1/api/products/top
    /^\/v1\/api\/products\/category\/[^/]+\/?$/,       // GET /v1/api/products/category/:category
    /^\/v1\/api\/products\/new\/?$/,                   // GET /v1/api/products/new
    /^\/v1\/api\/products\/best-seller\/?$/,           // GET /v1/api/products/best-seller
    /^\/v1\/api\/products\/promotion\/?$/,             // GET /v1/api/products/promotion
    /^\/v1\/api\/products\/[^/]+\/view\/?$/,           // POST /v1/api/products/:id/view
    /^\/v1\/api\/products\/[^/]+\/similar\/?$/,        // GET /v1/api/products/:id/similar
    /^\/v1\/api\/products\/[^/]+\/?(\?.*)?$/,          // GET /v1/api/products/:id
    /^\/v1\/api\/reviews\/product\/[^/]+\/?/,          // GET /v1/api/reviews/product/:id (public)
  ];
  const isPublicRoute = publicPatterns.some(pattern => pattern.test(req.originalUrl));
  const isWhiteListed = white_lists.find(item => "/v1/api" + item === req.originalUrl);

  let tokenVerified = false;
  if (req?.headers?.authorization?.split(' ')?.[1]) {
    const token = req.headers.authorization.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = {
        id: decoded.id,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role,
        createdby: "holdonit"
      }
      tokenVerified = true;
      console.log(">>> check token: ", decoded)
    } catch (error) {
      console.log(">>> token verify error: ", error.message)
    }
  }

  if (isPublicRoute || isWhiteListed) {
    next();
  } else {
    if (tokenVerified) {
      next();
    } else {
      return res.status(401).json({
        message: "Bạn chưa truyền Access Token ở header/Hoặc token bị hết hạn"
      });
    }
  }
}
module.exports = auth;
