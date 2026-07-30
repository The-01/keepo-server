FROM node:20-slim

RUN apt-get update && apt-get install -y python3 python3-pip ffmpeg curl ca-certificates \
    && update-ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp

# PO Token provider for YouTube + browser impersonation to help with Instagram/Facebook bot detection
RUN pip3 install --break-system-packages bgutil-ytdlp-pot-provider curl_cffi

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

EXPOSE 3000
CMD ["node", "dist/index.js"]