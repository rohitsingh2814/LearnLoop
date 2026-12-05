import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  try {
    const token = req.cookies?.learnloop_token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please sign in to continue"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.userId = decoded.userId;

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session"
    });
  }
};

export const optionalAuthMiddleware = (req, res, next) => {
  try {
    const token = req.cookies?.learnloop_token;
    if (token && process.env.JWT_SECRET) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.userId = decoded.userId;
    } else {
      req.userId = null;
    }
  } catch {
    req.userId = null;
  }

  next();
};

export default authMiddleware;
