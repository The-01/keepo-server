export type VideoFormat = {
	quality: string;
	url: string;
	ext: string;
	filesizeApprox: number | null;
	hasAudio: boolean;
	hasVideo: boolean;
	httpHeaders?: Record<string, string>;
};

export type ResolvedVideo = {
	title: string;
	thumbnail: string;
	durationSeconds: number;
	sourceUrl: string;
	formats: VideoFormat[];
};
