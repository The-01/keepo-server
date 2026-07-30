import { Storage } from "@google-cloud/storage";
import path from "path";

const storage = new Storage();
const BUCKET_NAME = "keepo-downloads-atiff";

export async function uploadAndGetPublicUrl(localFilePath: string): Promise<string> {
	const bucket = storage.bucket(BUCKET_NAME);
	const destination = `${Date.now()}-${path.basename(localFilePath)}`;

	await bucket.upload(localFilePath, { destination });

	return `https://storage.googleapis.com/${BUCKET_NAME}/${destination}`;
}
