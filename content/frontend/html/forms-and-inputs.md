---
title: Forms and inputs
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **form** collects information from the user and sends it somewhere, such as a login, a sign-up, a search box or a checkout. Forms are how a visitor *talks back* to a website.

## Think of a paper application form

A paper form has labelled boxes to fill in, tick boxes, a "choose one" section and a submit tray. HTML forms are the same: the page shows the fields, the user fills them in, and pressing **Submit** sends everything off.

## A first form

```html
<form action="/signup" method="post">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" />

  <label for="email">Email</label>
  <input type="email" id="email" name="email" />

  <button type="submit">Sign up</button>
</form>
```

| Part | Purpose |
| --- | --- |
| `<form>` | Wraps all the fields. |
| `action` | **Where** the data is sent (a URL on the server). |
| `method` | **How** it is sent: `get` or `post` (explained below). |
| `<label>` | The visible name of a field. |
| `<input>` | A field the user fills in. |
| `<button type="submit">` | Sends the form. |

## `id` and `name` are different jobs

This confuses almost everybody at the start, so it is worth being very clear:

- **`id`** connects the input to its **label** and lets CSS and JavaScript find it. It must be unique on the page.
- **`name`** is the **key under which the value is sent to the server**. **An input with no `name` is not sent at all.**

If a user types "asha" in the box with `name="username"`, the server receives `username=asha`. Without the `name`, the server receives nothing from that box.

## Always use labels

```html
<label for="email">Email</label>
<input type="email" id="email" name="email" />
```

When `for` matches the input's `id`, clicking the label puts the cursor in the field, and a screen reader announces the label when the field gets focus. You can also wrap the input inside the label, and then `for` is not needed:

```html
<label>Email <input type="email" name="email" /></label>
```

The `placeholder` attribute (grey hint text) is **not a replacement for a label**: it disappears when the user starts typing and is not reliably read by assistive technology.

## Input types

The `type` attribute changes what kind of data the field accepts, and on phones it changes the keyboard that appears.

| `type` | For | Notes |
| --- | --- | --- |
| `text` | Any short text | The default |
| `email` | Email address | Checks for an `@` format |
| `password` | Passwords | Characters are hidden |
| `number` | Numbers | Supports `min`, `max`, `step` |
| `tel` | Phone numbers | Shows a phone keypad on mobile |
| `url` | Web addresses | Checks the format |
| `date`, `time`, `datetime-local` | A date, a time, or both | A date picker |
| `search` | A search box | |
| `checkbox` | Yes/no, or many choices | Several can be ticked |
| `radio` | Choose exactly one | Radios with the same `name` form a group |
| `file` | Uploading files | The form needs `enctype` (see below) |
| `range` | A slider | |
| `color` | A colour picker | |
| `hidden` | Data the user does not see | Still submitted |

### Checkboxes and radio buttons

```html
<fieldset>
  <legend>Which languages do you know?</legend>
  <label><input type="checkbox" name="lang" value="html" /> HTML</label>
  <label><input type="checkbox" name="lang" value="css" /> CSS</label>
  <label><input type="checkbox" name="lang" value="js" /> JavaScript</label>
</fieldset>

<fieldset>
  <legend>Choose your level</legend>
  <label><input type="radio" name="level" value="beginner" /> Beginner</label>
  <label><input type="radio" name="level" value="expert" /> Expert</label>
</fieldset>
```

- The question goes in a **`<legend>`**, not in a plain paragraph. A screen reader then says the question together with the options. Otherwise a user may hear only "Beginner, radio button" and not know what is being asked.

- For **radio buttons**, the **same `name`** puts them in one group, so choosing one un-chooses the others. Different names would let a user pick several.
- Each option needs its own **`value`**, which is what the server receives when it is chosen. A checkbox without a `value` sends the word "on".

### File uploads

```html
<form action="/profile" method="post" enctype="multipart/form-data">
  <label for="photo">Profile photo</label>
  <input id="photo" name="photo" type="file" accept="image/png, image/jpeg" />
  <button type="submit">Upload</button>
</form>
```

Without **`enctype="multipart/form-data"`** (and `method="post"`), the server receives only the **name** of the file and not the file itself. `accept` filters the file picker, but the server must still check the type and size.

## Dropdowns: `<select>`

```html
<label for="city">City</label>
<select id="city" name="city">
  <option value="">-- choose --</option>
  <option value="mumbai">Mumbai</option>
  <option value="delhi">Delhi</option>
  <option value="pune" selected>Pune</option>
</select>
```

`selected` marks the default choice. Related options can be grouped with `<optgroup label="...">`. For choosing from a long list, a `<select>` is shorter than many radio buttons.

## Longer text: `<textarea>`

```html
<label for="msg">Message</label>
<textarea id="msg" name="msg" rows="5" cols="40"></textarea>
```

`rows` and `cols` set the visible size. Its content goes between the tags, and it has a closing tag, unlike `<input>`.

## Buttons

```html
<button type="submit">Send</button>   <!-- sends the form -->
<button type="reset">Clear</button>   <!-- resets all fields -->
<button type="button">Click me</button>  <!-- does nothing by itself; for JavaScript -->
```

A `<button>` inside a form is a submit button **unless** you set `type="button"`. Forgetting this is a common cause of forms that "refresh by themselves".

## Grouping fields

```html
<fieldset>
  <legend>Delivery address</legend>
  <label for="street">Street</label>
  <input id="street" name="street" />
</fieldset>
```

`<fieldset>` draws a box around related fields, and `<legend>` is its title. It is especially useful for groups of radio buttons.

## Built-in validation

Browsers can check input **before** the form is sent, using attributes:

| Attribute | Effect |
| --- | --- |
| `required` | The field cannot be empty |
| `minlength`, `maxlength` | Limits on text length |
| `min`, `max` | Limits for numbers and dates |
| `pattern` | Must match a regular expression |
| `type="email"` | Must look like an email |

```html
<label for="pin">6 digit PIN</label>
<input id="pin" name="pin" type="text" inputmode="numeric" required pattern="[0-9]{6}" title="Enter a 6 digit PIN" />
```

`inputmode="numeric"` opens the number keypad on a phone. For PINs, codes and card numbers this is better than `type="number"`, which is meant for amounts and drops the leading zero in `012345` when it is treated as a number.

If a rule fails, the browser shows a message and stops the form from being sent.

> **Never rely on this alone.** Browser checks help honest users, but anyone can bypass them. **The server must always check the data again.**

### An error message that everyone can use

When you show your own message, connect it to its field:

```html
<label for="email">Email</label>
<input id="email" name="email" type="email" aria-invalid="true" aria-describedby="email-error" />
<p id="email-error">Enter an address like name@example.com</p>
```

- `aria-describedby` makes a screen reader read the message together with the field. It is also good for hints, such as "At least 12 characters".
- `aria-invalid="true"` says that the field has a problem. Add it only when there is an error.

## GET and POST

- **`method="get"`** puts the data in the address: `/search?q=shoes`. Good for **searching and filtering**, because the result can be bookmarked and shared. Never use it for passwords or private data, since the address is visible and saved in history.
- **`method="post"`** sends the data inside the request body. Use it for logins, sign-ups and anything that **changes** something on the server.

## Helpful extras

- `autocomplete` helps browsers and password managers fill in the right details. Useful values are `name`, `email`, `tel`, `street-address`, `username`, `current-password` (when logging in), `new-password` (when signing up) and `one-time-code`.
- `disabled` greys out a field and stops it being sent. `readonly` makes it uneditable but still sent.
- `autofocus` puts the cursor in a field when the page loads. Use it carefully.

## Common mistakes

- **Missing `name`,** so the server never receives the value.
- **Radio buttons with different names,** so they do not behave as a group.
- **No label,** or a placeholder used instead of a label.
- **Using `GET` for a password.**
- **Trusting browser validation** without checking on the server.
- **A button in a form without `type`,** which submits unexpectedly.
- **Making users re-type everything** after an error. Keep what they entered.

## Check yourself

1. A checkbox is written as `<input type="checkbox" id="agree">`. The form is submitted with the box ticked, but the server receives nothing about it. What is missing?
2. A file upload form sends only the name of the file. What did you forget?
3. You need a group of three radio buttons. How do you make sure that only one can be chosen, and how do you show the question?
4. The form already has `required` and `type="email"`. Why must the server check the data again?

## Answers

1. The `name` attribute. The browser sends only fields that have a name. `id` is for labels, CSS and JavaScript.
2. `enctype="multipart/form-data"` on the `<form>`, together with `method="post"`.
3. Give all three the **same `name`** and different `value`s. Put them in a `<fieldset>`, with the question in its `<legend>`.
4. Browser checks can be switched off or skipped by sending a request without your page. They help honest users, but they do not protect the server.
