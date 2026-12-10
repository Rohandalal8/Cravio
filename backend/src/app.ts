import cors from "cors";
import express from "express";
import { createRequire } from "node:module";
import { rateLimit } from "express-rate-limit";
import morgan from "morgan";

import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import applicationsRoutes from "./routes/applications.routes.js";
import healthRoutes from "./routes/health.routes.js";
import ordersRoutes from "./routes/orders.routes.js";
import notificationsRoutes from "./routes/notifications.routes.js";
import restaurantRoutes from "./routes/restaurant.routes.js";
import riderRoutes from "./routes/rider.routes.js";
import restaurantsRoutes from "./routes/restaurants.routes.js";
import uploadsRoutes from "./routes/uploads.routes.js";

const app = express();
app.set("trust proxy", 1);

const require = createRequire(import.meta.url);
const helmet = require("helmet") as typeof import("helmet").default;

const allowedOrigins = [
  ...env.CLIENT_URL.split(","),
  "https://cravioo.vercel.app",
  "https://cravioo-admin.vercel.app",
  "https://cravio-rider.vercel.app",
  "https://cravio-restaurant.vercel.app",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
  "http://localhost:3003",
].map((origin) => origin.trim()).filter(Boolean);

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true,
  methods: [
    "GET",
    "HEAD",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],
  optionsSuccessStatus: 204,
};

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);

app.use(cors(corsOptions));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// app.use(
//   cors({
//     origin: (origin, callback) => {
//       if (!origin || allowedOrigins.includes(origin)) {
//         callback(null, true);
//         return;
//       }
//       callback(new Error("Origin not allowed by CORS"));
//     },
//     credentials: true,
//   }),
// );

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: env.NODE_ENV === "production" ? 200 : 2000,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      name: "Cravio API",
      version: "1.0.0",
      status: "online",
    },
  });
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: "ok",
      service: "cravio-api",
      timestamp: new Date().toISOString(),
    },
  });
});

app.use("/api", healthRoutes);
app.use("/api", restaurantsRoutes);
app.use("/api", ordersRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/restaurant", restaurantRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/rider", riderRoutes);
app.use("/api/uploads", uploadsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
