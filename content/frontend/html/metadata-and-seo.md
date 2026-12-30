---
title: Metadata and SEO
reviewed: 2026-12-30
reviewEveryMonths: 6
---

**Metadata** is information **about** your page: its title, description, language, preview image and so on. It lives in the `<head>`, so users do not see it on the page itself, but browsers, search engines and social apps all read it. **SEO (Search Engine Optimization)** is the practice of making your pages easy for search engines to find, understand and show.

## Think of the cover of a book

You judge a book by its cover and back-cover blurb before you open it: the title, a short description and a picture. Metadata is that cover for your web page. It decides what shows up on a browser tab, in a Google result, or when someone shares your link in a chat.

## What goes in the `<head>`

```html
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Learn HTML for Beginners | Trailnotes</title>
  <meta
    name="description"
    content="A friendly introduction to HTML: tags, links, images, lists, tables and forms, with simple examples."
  />
  <link rel="canonical" href="https://example.com/learn-html" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="stylesheet" href="/styles.css" />
  <script src="/app.js" defer></script>
</head>
```

Let us go through the important ones.

### `<title>`

The text on the **browser tab**, in bookmarks, and the **blue clickable headline** in search results. It is the most important piece of metadata.

- Make it **unique** for every page and describe that page.
- Put the main topic first and the site name last.
- Keep it short, around **60 characters**, because search engines cut off longer titles.

### `meta name="description"`

A one or two sentence summary, often shown under the title in search results.

- About **150 to 160 characters** is a good length.
- Write it for a human, and make it make them want to click.
- It does **not** directly raise your ranking, and a search engine may show a different snippet if it thinks that suits the search better. But a clear description gets more clicks.

### Character set and viewport

- `<meta charset="UTF-8" />` makes sure every language and emoji display properly. Put it first in the `<head>`.
- `<meta name="viewport" content="width=device-width, initial-scale=1.0" />` tells **phones** to use the real screen width. Without it, mobile browsers pretend the page is about 980 pixels wide and shrink it, so everything looks tiny. It is essential for responsive pages.

### The language

`<html lang="en">` is on the opening tag, not in the head, but it is metadata too. It helps search engines, translation tools and screen readers.

### Canonical link

If the same content can be reached through several addresses (with and without `www`, with tracking parameters, and so on), the canonical tag tells search engines which one is the **main** address:

```html
<link rel="canonical" href="https://example.com/learn-html" />
```

### Robots

You can tell search engines **not** to list a page:

```html
<meta name="robots" content="noindex" />
```

Use it for thank-you pages, admin screens and test pages. (Note: `noindex` asks search engines not to list the page. It is not a way to keep information private.)

### Favicon

The little icon on the browser tab:

```html
<link rel="icon" href="/favicon.ico" sizes="32x32" />
<link rel="icon" href="/icon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<!-- the icon on an iPhone home screen -->
```

An SVG icon stays sharp at every size. Keep the `.ico` as a fallback.

You can also colour the browser's own bar on some phones:

```html
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#121212" media="(prefers-color-scheme: dark)" />
```

### Stylesheets and scripts

The `<head>` is also where you connect your other files:

```html
<link rel="stylesheet" href="styles.css" />
<script src="app.js" defer></script>
```

- `defer` downloads the script while the page is being read, and runs it **after** the HTML is parsed, in order. It is the usual choice.
- `async` runs the script as soon as it arrives, in **any order**, which suits independent scripts such as analytics.

- `<script type="module" src="app.js"></script>` loads a modern JavaScript module. Modules are **deferred automatically**, so they need no `defer`.

Without any of these, a script in the head **stops the page** from loading until it has finished.

## Social previews: Open Graph

When someone pastes your link into WhatsApp, LinkedIn, Slack or X, the app builds a preview card. It reads **Open Graph** tags:

```html
<meta property="og:title" content="Learn HTML for Beginners" />
<meta
  property="og:description"
  content="A friendly introduction to HTML with simple examples."
/>
<meta property="og:image" content="https://example.com/images/html-cover.png" />
<meta property="og:url" content="https://example.com/learn-html" />
<meta property="og:type" content="article" />
<meta name="twitter:card" content="summary_large_image" />
```

- Use a clear image, commonly about 1200 by 630 pixels, and a full (absolute) web address for it.
- Preview apps remember what they saw, so if you change the tags, you may need to use the app's "refresh the preview" tool.

## The HTML side of SEO

A search engine is a program that reads your HTML. These habits help it (and your users) a lot:

1. **A clear `<title>` and description** on every page.
2. **One `<h1>`** that says what the page is about, and a sensible heading outline.
3. **Semantic HTML** (`main`, `article`, `nav`), so the main content is clear.
4. **Meaningful link text,** and links between your own pages, so crawlers can discover them.
5. **Alt text on images,** which also lets images appear in image search.
6. **Readable URLs,** like `/learn-html`, not `/page?id=83923`.
7. **Fast, mobile-friendly pages.** Speed and mobile usability matter to users and to search engines.
8. **Original, useful content.** No tag can replace it.

### Structured data

You can describe your content in a way that machines understand even better, using **structured data** in JSON-LD, which can make results richer (star ratings, event dates, recipes):

```html
<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "Learn HTML for Beginners",
    "datePublished": "2026-12-20",
    "author": { "@type": "Person", "name": "Asha" }
  }
</script>
```

This is an advanced step, so it is fine to come back to it later.

## What SEO is not

- It is not a trick. Search engines reward pages that actually help people.
- Stuffing a page with repeated keywords hurts rather than helps.
- Nobody can promise a number-one ranking. HTML gives your page a fair chance. Good content and good sites win over time.

## Common mistakes

- **The same title on every page,** or no title at all.
- **No viewport meta tag,** so the page looks zoomed out on phones.
- **Missing or copied descriptions.**
- **A relative `og:image` address,** which many apps cannot load.
- **`noindex` left on after launch,** so the site disappears from search.
- **Blocking the page with big scripts in the head** without `defer`.
- **Focusing on tags and forgetting content.**

## Check yourself

1. Your site has ten pages, and they all have the title "Home". Which two problems does this cause, and how do you fix it?
2. You share a link in a chat, but no picture appears. Your tag is `<meta property="og:image" content="/cover.png">`. What is wrong?
3. What is the difference between `defer` and `async`?

## Answers

1. Search engines cannot tell the pages apart in their results, and people cannot tell their tabs and bookmarks apart. Give each page its own title, such as "Contact | My Shop".
2. The address is relative. Write the full address, such as `https://example.com/cover.png`.
3. Both download the script without stopping the page. `defer` runs the scripts **in order, after** the HTML has been read. `async` runs each one **as soon as it arrives**, in any order.
