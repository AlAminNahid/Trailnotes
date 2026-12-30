---
title: Audio, video and embeds
reviewed: 2026-12-30
reviewEveryMonths: 12
---

HTML can play **sound** and **video** directly, without any extra plug-ins, and it can **embed** another web page, such as a YouTube video or a map, inside your own page.

## Think of a TV and a picture window

The `<audio>` and `<video>` elements are like putting a TV or a radio in your room: the player is built in and you control it. An embed (`<iframe>`) is a **window in your wall** that shows another house's garden. What you see is real, but it is theirs, not yours.

## Video: `<video>`

```html
<video controls width="640" poster="images/preview.jpg">
  <source src="videos/intro.webm" type="video/webm" />
  <source src="videos/intro.mp4" type="video/mp4" />
  <track kind="captions" src="captions/intro.en.vtt" srclang="en" label="English" />
  Your browser does not support the video tag.
</video>
```

| Part | Purpose |
| --- | --- |
| `controls` | Shows play, pause, volume and fullscreen buttons. Without it, there is no way to play, unless you use JavaScript. |
| `width`, `height` | Size of the player. |
| `poster` | An image shown before the video plays. |
| `<source>` | A file to try. The browser uses the **first format it can play**, so put the **smaller file first** and the most widely supported one last. |
| `<track>` | **Captions** or subtitles. |
| Text inside | Fallback for very old browsers. |

Other useful attributes:

```html
<video src="loop.mp4" autoplay muted loop playsinline></video>
```

- `autoplay` starts playing when the page loads. Browsers usually **block autoplay with sound**. It is normally allowed only if the video is also `muted`, which is why ads and background videos have no sound.
- `loop` restarts it at the end.
- `playsinline` stops iPhones from forcing fullscreen.
- `preload="none | metadata | auto"` controls how much is downloaded before the user presses play. `preload="none"` saves data.

## Audio: `<audio>`

```html
<audio controls>
  <source src="audio/song.ogg" type="audio/ogg" />
  <source src="audio/song.mp3" type="audio/mpeg" />
  Your browser does not support the audio element.
</audio>
```

It works like `<video>`, but it shows only a small player bar.

## File formats

| Media | Common formats | Notes |
| --- | --- | --- |
| Video | **MP4** (H.264), **WebM** | MP4 plays almost everywhere. WebM files are often smaller, so list WebM first and MP4 last. |
| Audio | **MP3**, **AAC**, **OGG**, **WAV** | MP3 and AAC are very widely supported. |

If you are unsure, an MP4 video and an MP3 audio file work in all modern browsers.

## Captions and accessibility

Many people watch video with the sound off, and some people cannot hear. Add a `<track>` with captions (a `.vtt` text file with times and words). It makes your video usable for deaf users, for people in noisy places and for people who prefer to read. If a video contains important information, always provide captions or a transcript.

## Embedding other pages: `<iframe>`

An **iframe** (inline frame) shows another web page inside a box on your page. The most common use is to embed a YouTube video, a Google Map or a payment widget.

```html
<iframe
  src="https://www.youtube.com/embed/VIDEO_ID"
  title="Intro to HTML (video)"
  width="560"
  height="315"
  loading="lazy"
  referrerpolicy="strict-origin-when-cross-origin"
  allowfullscreen
></iframe>
```

- **`title`** is required for accessibility. It describes what is inside the frame.
- **`loading="lazy"`** delays loading until the iframe is near the screen, which helps speed.
- **`referrerpolicy`** decides how much of your page's address is sent to YouTube. The player wants to know which site it is on. If your site hides that completely, the video can fail with "Error 153".
- **`allowfullscreen`** lets the user go fullscreen.

To get this code for a YouTube video, click **Share** and then **Embed** under the video, and copy the snippet it gives you.

### Safety with embeds

An iframe loads content you do not control. Keep in mind:

- **Only embed sources you trust.**
- You can **restrict** what an embedded page may do with the `sandbox` attribute. For example, `sandbox` with no values blocks scripts, forms and more, and you add back only the permissions you need.
- **Many sites refuse to be embedded.** They send headers (`X-Frame-Options` or a `Content-Security-Policy` `frame-ancestors` rule) that stop it, to protect their users from "clickjacking". If an iframe stays blank, this is a likely reason. Use the official embed link instead of the page's normal address.
- **Embeds add weight and tracking.** A page with many embeds loads slower.

## Other media tools

- `<img>` and `<picture>` for images (see *Links and images* and *Modern HTML*).
- `<svg>` for sharp, scalable graphics drawn directly in the page.
- `<canvas>` for drawing with JavaScript, such as charts and games.
- `<embed>` and `<object>` are older tools for plug-ins. You will rarely need them now.

## Common mistakes

- **Autoplay with sound,** which most browsers block and users hate.
- **Forgetting `controls`,** so nobody can press play.
- **Very large video files,** which load slowly. Compress them, or host them on a video service.
- **No captions** on videos that people need to understand.
- **An iframe without a `title`.**
- **Embedding a page that blocks embedding,** then wondering why it is empty.

## Check yourself

1. You want a short silent video to loop quietly in the background of your home page. Which attributes would you add to the `<video>` tag?
2. You offer a WebM and an MP4 version. Which `<source>` goes first, and why?
3. Why does an `<iframe>` need a `title`?

## Answers

1. `autoplay muted loop playsinline`. Browsers normally allow autoplay only if the video is muted, and `playsinline` stops iPhones from going to fullscreen.
2. WebM, if it is the smaller file. The browser takes the **first** format it can play, so an MP4 in first place would nearly always win. The MP4 at the end is the safety net.
3. A screen reader announces the title, so the user knows what is inside the frame and can decide whether to enter it.
