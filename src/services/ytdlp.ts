import YTDlpWrap from "yt-dlp-wrap";
import { ResolvedVideo, VideoFormat } from "../types";

const ytDlpWrap = new YTDlpWrap("/usr/local/bin/yt-dlp");

export async function resolveVideo(url: string): Promise<ResolvedVideo> {
	const raw = await ytDlpWrap.execPromise([url, "-j", "--no-warnings"]);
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

	// Dedupe by quality label — keep the largest file at each resolution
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
