# Moztabir Islam Photography
A static, responsive portfolio. No npm, frameworks, external images, or external font services.

## Deploy to GitHub Pages
1. Extract the ZIP into a folder. Open the folder in VS Code if desired.
2. Create a public GitHub repository named `photography` (or use your existing photography repository). Do not overwrite unrelated websites.
3. Upload the contents of this folder, including `index.html`, `assets`, `css`, `js`, `tools` and `.nojekyll`, to the repository root. Commit to `main`.
4. In repository Settings → Pages, choose Deploy from a branch, `main`, `/ (root)` and Save.
5. Open the URL shown by GitHub Pages. The expected project URL is https://moztabir.github.io/photography/ if your username is moztabir and the repository is photography.

## Add or replace images
Keep the original photographs and RAW files offline. Install Python and run `python -m pip install Pillow` once. From the site root run:

```
python tools/publish_photo.py "C:/private/original.jpg" assets/photos/new-photo.webp
```

The tool produces a maximum 1400 px long-edge WebP with the approved MI logo, copyright name and XMP rights metadata; it strips source EXIF (including GPS). It prints the output width and height. Add an object in `js/photos.js` with a unique id, title, category (Portraits, Landscapes, Nature, Travel, Creative), alt, src, width, height. Use an existing entry as a template. To replace an image, keep its ID and filename, update dimensions if needed. Edit the featured and hero ID arrays in `js/main.js` to change those selections; the first hero image is also set in `index.html` for fast initial loading.

## Branding and contact
`assets/logo.svg` is the editable approved MI logo, also used for favicon. `css/style.css` contains colors and typography. `index.html` contains the biography, Instagram, email and licensing text. `js/main.js` contains viewer, filtering, slideshow and deterrent functionality.

## Protection and publishing
Watermarks are baked into the image copies, and right-click/drag deterrents are enabled. Hero and featured tiles may crop the baked-in watermark, so they also display an overlay. No public website can prevent all downloads or screenshots, and public GitHub repository assets can be downloaded. Only upload watermarked web copies. If an original has been committed previously, deletion from the latest version alone does not remove Git history. Some source images already had copyright marks; those remain. Do not publish portraits without appropriate permission. Public email and Instagram details were supplied by the owner; remove them if desired. There is no server or contact form backend: contact uses email and Instagram links.
