import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import userRoute from "./routes/userRoute.js";
import authRoute from "./routes/authRoute.js";
import adminRoute from './routes/adminRoute.js'
import vendorRoute from './routes/venderRoute.js'
import cors from 'cors'
import cookieParser from "cookie-parser";
import { cloudinaryConfig } from "./utils/cloudinaryConfig.js";
import morgan from 'morgan'; // NEW: Import morgan for request logging
import { specs, swaggerUi } from './utils/swagger.js';

const App = express();

App.use(express.json());
App.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
// NEW: Added Morgan logging middleware
// This will log every incoming request (method, status, response time) to the console
// only when the application is running in a development environment.
if (process.env.NODE_ENV === 'development') {
  App.use(morgan('dev'));
}

App.use(cookieParser())

dotenv.config();

// NEW: Environment Variable Validation
const requiredEnvs = ['mongo_uri', 'ACCESS_TOKEN', 'REFRESH_TOKEN'];
requiredEnvs.forEach((name) => {
  if (!process.env[name]) {
    console.error(`Error: Environment variable ${name} is missing.`);
    process.exit(1);
  }
});

const port = 3000;

mongoose
  .connect(process.env.mongo_uri)
  .then(console.log("connected"))
  .catch((error) => console.error(error));

App.listen(port, () => {
  console.log("server listening !");
});

const allowedOrigins = ['https://rent-a-ride-two.vercel.app', 'http://localhost:5173']; 

App.use(
  cors({
    origin: allowedOrigins,
    methods:['GET', 'PUT', 'POST' ,'PATCH','DELETE'],
    credentials: true, 
  })
);

App.use('*', cloudinaryConfig);

App.use("/api/user", userRoute);
App.use("/api/auth", authRoute);
App.use("/api/admin",adminRoute);
App.use("/api/vendor",vendorRoute)

App.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "internal server error";
  return res.status(statusCode).json({
    succes: false,
    message,
    statusCode,
  });
});