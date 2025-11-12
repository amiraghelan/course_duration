// course_duration.js
import fs from "fs";
import path from "path";
import ffmpeg from "fluent-ffmpeg";
import ffprobePath from "@ffprobe-installer/ffprobe";

ffmpeg.setFfprobePath(ffprobePath.path);

function getVideoFiles(dir, extensions) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let videos = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      videos = videos.concat(getVideoFiles(fullPath, extensions));
    } else if (extensions.some(ext => entry.name.toLowerCase().endsWith(ext))) {
      videos.push(fullPath);
    }
  }
  return videos;
}

function getVideoDuration(filePath) {
  return new Promise((resolve) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) return resolve(0);
      resolve(metadata.format.duration || 0);
    });
  });
}

function formatTime(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

async function main() {
  const dir = process.argv[2];
  if (!dir) {
    console.error("Usage: node course_duration.js <directory-path>");
    process.exit(1);
  }

  const videoExtensions = [".mp4", ".avi", ".mkv", ".mov", ".flv", ".wmv", ".webm", ".m4v"];
  const videoFiles = getVideoFiles(dir, videoExtensions);

  if (videoFiles.length === 0) {
    console.log("No video files found.");
    return;
  }

  console.log(`Found ${videoFiles.length} videos, calculating total duration...`);

  let totalSeconds = 0;
  for (const file of videoFiles) {
    totalSeconds += await getVideoDuration(file);
  }

  console.log("\n==== Total Video Duration ====");
  console.log(`Normal speed: ${formatTime(totalSeconds)}`);

  const speeds = [1.25, 1.5, 1.75, 2, 2.5, 3];
  for (const speed of speeds) {
    const adjusted = totalSeconds / speed;
    console.log(`At ${speed}x: ${formatTime(adjusted)}`);
  }
}

main();
