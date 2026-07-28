import { Router } from "express";
import fs from "fs";
import { downloadVideoFile } from "../services/ytdlp";

export const downloadRouter = Router();

downloadRouter.get("/download", async (req, res) => {
	const { sourceUrl, quality } = req.query;

	if (!sourceUrl || typeof sourceUrl !== "string") {
		return res.status(400).send("sourceUrl is required.");
	}

	try {
		const filePath = await downloadVideoFile(sourceUrl, (quality as string) ?? "");
		const stats = fs.statSync(filePath);

		res.setHeader("Content-Type", "video/mp4");
		res.setHeader("Content-Length", stats.size.toString());

		const stream = fs.createReadStream(filePath);
		stream.pipe(res);
		stream.on("close", () => fs.unlink(filePath, () => {}));
		stream.on("error", (err) => {
			console.error("Stream error:", err);
			if (!res.headersSent) res.status(500).send("Streaming failed.");
		});
	} catch (err) {
		console.error("yt-dlp download failed:", err);
		res.status(500).send("Could not download this video.");
	}
});
