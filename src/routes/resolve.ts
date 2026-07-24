import { Router } from "express";
import { resolveVideo } from "../services/ytdlp";

export const resolveRouter = Router();

resolveRouter.post("/resolve", async (req, res) => {
	const { url } = req.body;

	if (!url || typeof url !== "string") {
		return res.status(400).json({ error: "A valid url is required." });
	}

	try {
		const result = await resolveVideo(url);
		res.json(result);
	} catch (err) {
		console.error("Resolve failed:", err);
		res.status(422).json({ error: "Couldn't resolve this link. It may be private, deleted, or unsupported." });
	}
});
