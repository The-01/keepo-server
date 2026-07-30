import YTDlpWrap from "yt-dlp-wrap";
import path from "path";
import fs from "fs";
import { ResolvedVideo, VideoFormat } from "../types";

const ytDlpWrap = new YTDlpWrap("/usr/local/bin/yt-dlp");
const DOWNLOAD_DIR = "/tmp/keepo-downloads";

if (!fs.existsSync(DOWNLOAD_DIR)) {
	fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

// Decode cookies from env var (base64) into a temp file at startup, if provided
const COOKIES_PATH = "/tmp/youtube-cookies.txt";
if (process.env.YT_COOKIES_B64) {
	fs.writeFileSync(COOKIES_PATH, Buffer.from(process.env.YT_COOKIES_B64, "base64").toString("utf-8"));
}

const COMMON_ARGS = ["--impersonate", "chrome", "--extractor-args", "youtube:player_client=tv,web_safari", ...(process.env.YT_COOKIES_B64 ? ["--cookies", COOKIES_PATH] : [])];

export async function resolveVideo(url: string): Promise<ResolvedVideo> {
	const raw = await ytDlpWrap.execPromise([url, "-j", "--no-warnings", ...COMMON_ARGS]);
	const data = JSON.parse(raw);

	const allFormats: VideoFormat[] = (data.formats ?? [])
		.filter((f: any) => f.vcodec !== "none" && f.acodec !== "none")
		.map((f: any) => ({
			quality: f.height ? `${f.height}p` : f.format_note || "Standard",
			url: f.url,
			ext: f.ext,
			filesizeApprox: f.filesize ?? f.filesize_approx ?? 0,
			hasAudio: f.acodec !== "none",
			hasVideo: f.vcodec !== "none",
			httpHeaders: f.http_headers ?? undefined
		}));

	const bestByQuality = new Map<string, VideoFormat>();
	for (const format of allFormats) {
		const existing = bestByQuality.get(format.quality);
		if (!existing || (format.filesizeApprox ?? 0) > (existing.filesizeApprox ?? 0)) {
			bestByQuality.set(format.quality, format);
		}
	}

	const formats = Array.from(bestByQuality.values()).sort((a, b) => (parseInt(b.quality) || 0) - (parseInt(a.quality) || 0));

	return {
		title: data.title ?? "Untitled",
		thumbnail: data.thumbnail ?? "",
		durationSeconds: data.duration ?? 0,
		sourceUrl: url,
		formats
	};
}

function matchFormatSelector(quality: string): string {
	const height = parseInt(quality);
	if (!isNaN(height)) {
		return `bestvideo[height<=${height}]+bestaudio/best[height<=${height}]/best`;
	}
	return "bestvideo+bestaudio/best";
}

export async function downloadVideoFile(sourceUrl: string, formatQuality: string): Promise<string> {
	const outputTemplate = path.join(DOWNLOAD_DIR, `${Date.now()}.%(ext)s`);

	await ytDlpWrap.execPromise([sourceUrl, "-f", matchFormatSelector(formatQuality), "--merge-output-format", "mp4", "-o", outputTemplate, "--no-warnings", ...COMMON_ARGS]);

	const files = fs.readdirSync(DOWNLOAD_DIR).sort((a, b) => fs.statSync(path.join(DOWNLOAD_DIR, b)).mtimeMs - fs.statSync(path.join(DOWNLOAD_DIR, a)).mtimeMs);

	if (!files.length) throw new Error("Download produced no file.");

	return path.join(DOWNLOAD_DIR, files[0]);
}
