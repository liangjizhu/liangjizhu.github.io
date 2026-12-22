const fs = require('fs');

// Made by scripts/build-photos.mjs just before this runs.
const list = 'public/photos/list.json';
const hasPhotos = fs.existsSync(list) && JSON.parse(fs.readFileSync(list, 'utf8')).length > 0;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  env: { HAS_PHOTOS: hasPhotos ? 'yes' : '' },
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

module.exports = nextConfig;
