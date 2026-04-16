import dotenv from "dotenv";
dotenv.config();

import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/auth";

const app: Application = express();
const PORT = process.env.PORT || 5000;

/* ---------------- MIDDLEWARE ---------------- */
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

app.use("/api", limiter);

/* ---------------- TEST ROUTE ---------------- */
app.post("/test", (req: Request, res: Response) => {
  res.json({ message: "TEST WORKING" });
});

/* ---------------- BASIC ROUTES ---------------- */
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.get("/api/v1", (req: Request, res: Response) => {
  res.json({ message: "VanTask API v1.0" });
});

/* ---------------- AUTH ROUTES ---------------- */
console.log("authRoutes =", authRoutes); // DEBUG LINE
app.use("/auth", authRoutes);

/* ---------------- ERROR HANDLER ---------------- */
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

/* ---------------- START SERVER ---------------- */
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV}`);
});