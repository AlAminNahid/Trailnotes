---
title: Links and images
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Links** connect pages together, and **images** make them come alive. Both are written with tags that need a *location*: a link needs to know where to go, and an image needs to know which file to show.

## Think of a library catalogue and a photo album

A link is like a catalogue card that says "this book is on shelf 12": you follow it and arrive somewhere else. An image is like a photo in an album, placed on a page next to a caption that describes it.

## Links: the `<a>` element

The "a" stands for **anchor**. The `href` attribute (hypertext reference) holds the destination:

```html
<a href="https://www.wikipedia.org">Visit Wikipedia</a>
```

The text between the tags is what the user sees and clicks. It is shown in blue and underlined by default.

### Link text should make sense on its own

Screen reader users can list all the links on a page. A list that says "click here, click here, click here" is useless.

```html
<a href="/pricing">See our pricing plans</a>   <!-- clear -->
<a href="/pricing">Click here</a>              <!-- unclear -->
```

### Absolute and relative paths

A **path** says where something is.

- An **absolute** path (a full URL) contains everything, including `https://` and the website name. Use it for **other websites**.
- A **relative** path is relative to the file you are writing in. Use it for **your own pages and files**.

Suppose your files are organised like this:

```text
website/
├── index.html
├── about.html
├── images/
│   └── logo.png
└── blog/
    └── post.html
```

From `index.html`:

```html
<a href="about.html">About</a>            <!-- same folder -->
<a href="blog/post.html">A blog post</a>  <!-- go into the blog folder -->
<img src="images/logo.png" alt="Logo" />
```

From `blog/post.html`, to reach the home page or the image, you must go **up** one level with `../`:

```html
<a href="../index.html">Home</a>
<img src="../images/logo.png" alt="Logo" />
```

Paths starting with `/` (such as `/about.html`) begin at the **root of the website**. Also, URLs are resolved against the current page's address, so the same relative path can mean different things in different folders.

### Other kinds of links

```html
<a href="#contact">Jump to the contact section</a>   <!-- a place on the same page -->
...
<h2 id="contact">Contact</h2>                         <!-- the target has a matching id -->

<a href="mailto:hello@example.com">Email us</a>      <!-- opens the mail app -->
<a href="tel:+911234567890">Call us</a>              <!-- opens the phone app on a phone -->
<a href="report.pdf" download>Download the report</a> <!-- saves the file -->
```

### Opening in a new tab

By default a link opens in the same tab. To open it in a new one, use `target="_blank"`:

```html
<a href="https://example.com" target="_blank" rel="noopener noreferrer">Example</a>
```

The `rel="noopener noreferrer"` part is a safety habit for links to other sites. It stops the new page from controlling the old one through `window.opener`. (Modern browsers already treat `_blank` links as `noopener`, but writing it is a clear and harmless habit.) Use new tabs sparingly, because they take control away from the user.

## Images: the `<img>` element

```html
<img src="images/cat.jpg" alt="A grey cat asleep on a sofa" width="600" height="400" />
```

`<img>` is a void element (no closing tag). Its important attributes:

| Attribute | Purpose |
| --- | --- |
| `src` | The path or URL of the image file. **Required.** |
| `alt` | Alternative text. **Always write it.** |
| `width` and `height` | The size in pixels. They let the browser reserve space before the image loads, so the page does not jump. |

### Why `alt` matters

The `alt` text is used when:

- the image **fails to load** (slow network, wrong path), when the browser shows the text instead;
- a **screen reader** reads the page to a blind user;
- a **search engine** tries to understand the image.

How to write good alt text:

- **Describe the purpose,** briefly: "Graph showing sales rising 20% in 2026".
- Skip "image of" and "picture of". The screen reader already says it is an image.
- For a **purely decorative** image, use an empty `alt=""`, so screen readers skip it. Do not leave the attribute out, because then some readers announce the file name.

### Image formats

| Format | Best for |
| --- | --- |
| **JPEG** | Photos |
| **PNG** | Graphics needing sharp edges or transparency |
| **WebP** and **AVIF** | Modern formats that are smaller for the same quality (most browsers support them) |
| **SVG** | Logos and icons. They are drawn from shapes, so they stay sharp at any size |
| **GIF** | Simple animations (video is usually better today) |

Keep image files small. Large images are one of the biggest reasons pages load slowly.

### A picture with a caption

```html
<figure>
  <img src="images/taj-mahal.jpg" alt="The Taj Mahal at sunrise" />
  <figcaption>The Taj Mahal at sunrise.</figcaption>
</figure>
```

`<figure>` groups an image (or a diagram or code sample) with its `<figcaption>`.

### An image that is also a link

Put the image inside the anchor:

```html
<a href="/home"><img src="images/logo.png" alt="Go to the home page" /></a>
```

Here the `alt` text becomes the link text, so describe where the link goes.

## Common mistakes

- **Wrong paths.** A broken image usually means the path is wrong. Check folders, spelling and uppercase letters (some servers care about case).
- **Missing `alt`.** It hurts accessibility and search.
- **"Click here" links.**
- **Opening everything in new tabs.**
- **Huge images** displayed small. Resize the file, not just the picture on the page.
- **Using a space or capital letters in file names** (`My Photo.JPG`). Use lowercase with hyphens: `my-photo.jpg`.

## Check yourself

1. You are writing `blog/post.html` and want to show `images/logo.png`, which sits next to the `blog` folder. What is the correct `src`?
2. What `alt` text do you give a photo of your team, and what do you give a decorative line?
3. Why should an image have `width` and `height` attributes, even if CSS changes its size?
4. What is wrong with "To see our prices, click here", with the link on "here"?

## Answers

1. `../images/logo.png`. The `..` goes up out of `blog`, and then the path goes down into `images`.
2. The photo needs a real description, such as `alt="Our five team members in the office"`. The decorative line gets an empty `alt=""`, so screen readers skip it.
3. They tell the browser the shape of the image before it arrives. The browser keeps the space free, and the text does not jump.
4. "Here" means nothing on its own, and many screen reader users go through a list of links. Write "See our prices" and make those words the link.
