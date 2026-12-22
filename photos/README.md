# Photos

Each folder in here is a place. The site builds the photo pages from them.

1. Put your pictures in a folder named after the place, for example `photos/madrid/` or `photos/san-sebastian/`. A new folder is a new place, and nothing else has to change.
2. Run `npm run photos`. It removes the location, camera and other hidden data from the pictures and makes very large ones smaller. Do this **before** you commit: the repository is public, so anyone can download what is in it.
3. Commit and push. The photo pages, and a photo board in the world on the home page for Wenxi, Madrid and Trondheim, appear by themselves.

JPEG, PNG, WebP, AVIF and TIFF work. iPhone HEIC files have to be exported as JPEG first.

If you upload through the GitHub website instead, step 2 does not run. The published pictures are still clean, but the originals in the repository keep their location, and the build shows a warning for each of them.

## Names, text and captions

All optional. Add a `place.json` next to the pictures. Any text can be one string, or one per language:

```json
{
  "name": { "en": "San Sebastián", "es": "San Sebastián", "zh": "圣塞瓦斯蒂安" },
  "text": { "en": "Two days in March.", "es": "Dos días de marzo.", "zh": "三月的两天。" },
  "captions": {
    "IMG_1234.jpg": "The bay from Monte Igueldo"
  }
}
```

Pictures are sorted by the date they were taken, newest first.
