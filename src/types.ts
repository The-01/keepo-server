export type VideoFormat = {
	quality: string; // "1080p", "720p", "480p", "audio"
	url: string;
	ext: string; // "mp4", "m4a"
	filesizeApprox: number | null; // bytes, null if unknown
	hasAudio: boolean;
	hasVideo: boolean;
};

export type ResolvedVideo = {
	title: string;
	thumbnail: string;
	durationSeconds: number;
	sourceUrl: string;
	formats: VideoFormat[];
};
