import { Router } from "express";
import { Readable } from "stream";

export const downloadRouter = Router();

downloadRouter.get("/proxy-download", async (req, res) => {
	const { url, headers } = req.query;

	if (!url || typeof url !== "string") {
		return res.status(400).send("Missing url parameter.");
	}

	let parsedHeaders: Record<string, string> = {};
	try {
		parsedHeaders = headers ? JSON.parse(headers as string) : {};
	} catch {
		// ignore malformed headers
	}

	try {
		const upstream = await fetch(url, { headers: parsedHeaders });

		if (!upstream.ok || !upstream.body) {
			const bodyText = await upstream.text().catch(() => "(could not read body)");
			console.error("Proxy upstream failed. Status:", upstream.status, upstream.statusText);
			console.error("Upstream response body:", bodyText.slice(0, 500));
			return res.status(502).send("Failed to fetch source video.");
		}

		res.setHeader("Content-Type", upstream.headers.get("content-type") || "video/mp4");
		const contentLength = upstream.headers.get("content-length");
		if (contentLength) res.setHeader("Content-Length", contentLength);

		Readable.fromWeb(upstream.body as any).pipe(res);
	} catch (err) {
		console.error("Proxy download error (network/fetch threw):", err);
		res.status(500).send("Proxy download failed.");
	}
});
