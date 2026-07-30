import { Router } from "express";
import fs from "fs";
import { downloadVideoFile } from "../services/ytdlp";
import { uploadAndGetPublicUrl } from "../services/storage";

export const downloadRouter = Router();

downloadRouter.get("/download", async (req, res) => {
	const { sourceUrl, quality } = req.query;

	if (!sourceUrl || typeof sourceUrl !== "string") {
		return res.status(400).json({ error: "sourceUrl is required." });
	}

	let filePath: string | null = null;

	try {
		filePath = await downloadVideoFile(sourceUrl, (quality as string) ?? "");
		const publicUrl = await uploadAndGetPublicUrl(filePath);
		res.json({ downloadUrl: publicUrl });
	} catch (err) {
		console.error("Download/upload failed:", err);
		res.status(500).json({ error: "Could not download this video." });
	} finally {
		if (filePath) fs.unlink(filePath, () => {});
	}
});
