import YTDlpWrap from "yt-dlp-wrap";
import { ResolvedVideo, VideoFormat } from "../types";

const ytDlpWrap = new YTDlpWrap();

export async function resolveVideo(url: string): Promise<ResolvedVideo> {
	const raw = await ytDlpWrap.execPromise([url, "-j", "--no-warnings"]);
	const data = JSON.parse(raw);

	const formats: VideoFormat[] = (data.formats ?? [])
		.filter((f: any) => f.vcodec !== "none" || f.acodec !== "none")
		.map((f: any) => ({
			quality: f.format_note || f.height ? `${f.height}p` : "audio",
			url: f.url,
			ext: f.ext,
			filesizeApprox: f.filesize ?? f.filesize_approx ?? null,
			hasAudio: f.acodec !== "none",
			hasVideo: f.vcodec !== "none"
		}))
		// Keep only formats with both audio+video for simple single-file downloads,
		// sorted best quality first
		.filter((f: VideoFormat) => f.hasAudio && f.hasVideo)
		.sort((a: VideoFormat, b: VideoFormat) => parseInt(b.quality) - parseInt(a.quality));

	return {
		title: data.title ?? "Untitled",
		thumbnail: data.thumbnail ?? "",
		durationSeconds: data.duration ?? 0,
		sourceUrl: url,
		formats
	};
}
