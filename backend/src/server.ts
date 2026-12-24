import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes";
import documentRoutes from "./routes/document.routes";
import noteRoutes from "./routes/note.routes";
import flashcardRoutes from "./routes/flashcard.routes";
import quizRoutes from "./routes/quiz.routes";
import quizAttemptRoutes from "./routes/quiz-attempt.routes";
import analyticsRoutes from "./routes/analytics.routes";
import weakTopicRoutes from "./routes/weak-topic.routes";
import revisionRoutes from "./routes/revision.routes";
import chatRoutes from "./routes/chat.routes";

const app = express();

import cors from "cors";
import redisClient from "./lib/redis";
import { flush } from "./services/redis.services";

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
].filter((origin): origin is string => Boolean(origin));

const isDevelopmentOrigin = (origin: string) =>
  process.env.NODE_ENV !== "production" &&
  /^https?:\/\/(localhost|127\.0\.0\.1|(?:\d{1,3}\.){3}\d{1,3}):\d+$/.test(
    origin,
  );

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        isDevelopmentOrigin(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use((req, res, next) => {
  res.on("finish", () => {
    console.log(`Status: ${res.statusCode}`);
  });

  next();
});

app.get("/", (req, res) => {
  res.json({
    msg: "Server is running",
  });
});
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/documents", documentRoutes);
app.use("/api/v1", noteRoutes);
app.use("/api/v1", flashcardRoutes);
app.use("/api/v1", quizRoutes);
app.use("/api/v1", quizAttemptRoutes);
app.use("/api/v1", analyticsRoutes);
app.use("/api/v1", weakTopicRoutes);
app.use("/api/v1", revisionRoutes);
app.use("/api/v1", chatRoutes);
app.post("/flush-redis", async (req, res) => {
  await flush();
  res.json({
    msg: "flushed",
  });
});

const PORT = process.env.PORT || 5000;

function startServer() {
  redisClient.connect().catch((error) => {
    console.error("Redis connection failed; starting without cache:", error);
  });

  app.listen(PORT, () => {
    console.log("Server running on port", PORT);
  });
}
startServer();
