import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { resolveRouter } from "./routes/resolve";
import { downloadRouter } from "./routes/download";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", resolveRouter);
app.use("/api", downloadRouter);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Keepo server running on port ${PORT}`));
