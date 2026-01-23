import jwt from "jsonwebtoken";
import { errorHandler } from "./error.js";
import User from "../models/userModel.js";
import { refreshToken } from "../controllers/authController.js";

export const verifyToken = async (req, res, next) => {
  // Check for the authorization header
  if (!req.headers.authorization) {
    return next(errorHandler(403, "bad request no header provided"));
  }

  // Extract tokens from the Authorization header
  const refreshToken = req.headers.authorization.split(" ")[1].split(",")[0];
  const accessToken = req.headers.authorization.split(" ")[1].split(",")[1];

  if (!accessToken) {
    // Logic for when only a refresh token is present
    if (!refreshToken) {
      return next(errorHandler(401, "You are not authenticated"));
    }

    try {
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN);
      const user = await User.findById(decoded.id);

      if (!user) return next(errorHandler(403, "Invalid refresh token"));

      if (user.refreshToken !== refreshToken)
        return next(errorHandler(403, "Invalid refresh token"));

      const newAccessToken = jwt.sign(
        { id: user._id },
        process.env.ACCESS_TOKEN,
        { expiresIn: "15m" }
      );
      const newRefreshToken = jwt.sign(
        { id: user._id },
        process.env.REFRESH_TOKEN,
        { expiresIn: "7d" }
      );

      // Update the refresh token in the database for the user
      await User.updateOne(
        { _id: user._id },
        { refreshToken: newRefreshToken }
      );

      req.user = decoded.id; 
      next();
    } catch (error) {
      console.log(error);
      next(error);
    }
  } else {
    // Logic for verifying an existing access token
    try {
      const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN);
      req.user = decoded.id; 
      next();
    } catch (error) {
      // START OF IMPROVED ERROR HANDLING
      if (error.name === "TokenExpiredError") {
        // Explicitly tell the frontend the token expired so it can call the refresh endpoint
        return next(errorHandler(401, "Access token expired")); 
      } else {
        return next(errorHandler(403, "Token is not valid"));
      }
      // END OF IMPROVED ERROR HANDLING
    }
  }
};