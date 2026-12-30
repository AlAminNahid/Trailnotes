---
title: "Project: accessible sign-up form"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Almost every website has a sign-up form, and many of them are annoying. You will build one that everybody can use: with a mouse, with only a keyboard, on a phone or with a screen reader. It is **HTML only**. The browser does the checking.

## What it does

The visitor signs up for a cooking course. The form asks for:

- name, email and a password of at least 12 characters,
- one of three levels,
- any number of interests,
- the start date and an optional message,
- agreement to the rules.

If something is missing or wrong, the browser says so and moves to the field. If everything is right, the form is sent.

## What you practise

Labels, input types, `fieldset` and `legend`, built-in validation, `autocomplete`, hints, landmarks and keyboard testing.

## Plan first

Make a table with one row for each field. It saves a lot of time:

| Question | Element | Required? | Rule |
| --- | --- | --- | --- |
| Name | `text` | Yes | |
| Email | `email` | Yes | Looks like an address |
| Password | `password` | Yes | At least 12 characters |
| Level | 3 × `radio` | Yes | Exactly one |
| Interests | 3 × `checkbox` | No | |
| Start date | `date` | Yes | Not before the course starts |
| Message | `textarea` | No | At most 300 characters |
| Rules | `checkbox` | Yes | Must be ticked |

## Build it step by step

1. Write the page skeleton with a `<header>`, a `<main>` and one `<h1>`.
2. Add the `<form>` with a submit button.
3. Add the name, email and password. Each `<label>` gets a `for` that matches the `id` of its field.
4. Add the radio buttons and checkboxes in two `<fieldset>`s.
5. Add the date, the message and the agreement.
6. Add the rules: `required`, `minlength`, `min` and `maxlength`.
7. Put your mouse away and fill in the form with the keyboard only.

## Hints

- For testing, `method="get"` shows the sent data in the address bar. **With a password in the form, never do this on a real site.** The solution uses `post`, so the answers do not appear in the address.
- `required` on **one** radio button makes the whole group required.
- `aria-describedby` connects a hint to its field.
- Say in words which fields are optional. A lonely `*` is not clear to everyone.

## One solution

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sign up | Home Cooking Course</title>
  </head>
  <body>
    <header>
      <a href="/">Home Cooking Course</a>
    </header>

    <main>
      <h1>Sign up for the course</h1>
      <p>Please fill in every field, unless it says "optional".</p>

      <form action="/sign-up" method="post">
        <p>
          <label for="name">Full name</label><br />
          <input id="name" name="name" type="text" autocomplete="name" required />
        </p>

        <p>
          <label for="email">Email</label><br />
          <input id="email" name="email" type="email" autocomplete="email" required />
        </p>

        <p>
          <label for="password">Password</label><br />
          <input
            id="password"
            name="password"
            type="password"
            autocomplete="new-password"
            minlength="12"
            aria-describedby="password-hint"
            required
          /><br />
          <small id="password-hint">At least 12 characters. A few random words are easy to remember.</small>
        </p>

        <fieldset>
          <legend>Your level</legend>
          <label><input type="radio" name="level" value="beginner" required /> Beginner</label><br />
          <label><input type="radio" name="level" value="some" /> Some experience</label><br />
          <label><input type="radio" name="level" value="advanced" /> Advanced</label>
        </fieldset>

        <fieldset>
          <legend>What would you like to learn? (optional)</legend>
          <label><input type="checkbox" name="interest" value="baking" /> Baking</label><br />
          <label><input type="checkbox" name="interest" value="curries" /> Curries</label><br />
          <label><input type="checkbox" name="interest" value="desserts" /> Desserts</label>
        </fieldset>

        <p>
          <label for="start">Start date</label><br />
          <input id="start" name="start" type="date" min="2027-01-10" aria-describedby="start-hint" required /><br />
          <small id="start-hint">The first course starts on 10 January 2027.</small>
        </p>

        <p>
          <label for="message">Message to the teacher (optional)</label><br />
          <textarea id="message" name="message" rows="4" cols="30" maxlength="300"></textarea>
        </p>

        <p>
          <label>
            <input type="checkbox" name="rules" value="yes" required />
            I agree to the course rules
          </label>
          (<a href="/rules">read the rules</a>)
        </p>

        <button type="submit">Create my account</button>
      </form>
    </main>
  </body>
</html>
```

There is no server behind this form, so after you send it, the browser shows a "not found" page or an error. That means the form **was** sent.

## Look at it again

- Every field has a visible label. Click on a label: the field gets the focus, or the box is ticked.
- `autocomplete="new-password"` lets the password manager suggest a strong password.
- The question "Your level" is a `<legend>`, so a screen reader reads it together with the options.
- The button says what happens: "Create my account" is better than "Submit".
- The link to the rules is **outside** the label. A link inside a label is confusing, because a click could do two things.

## Check it

- [ ] Can you fill in and send the form with only Tab, Shift+Tab, the arrow keys, Space and Enter?
- [ ] Send the empty form. Does the browser stop at the name?
- [ ] Try `asha@` as an email and `short` as a password. Are both refused?
- [ ] Open it on a phone. Does the email field show a keyboard with `@`?
- [ ] Run Lighthouse in DevTools and look at the accessibility result.

## Make it better

1. Add a phone number with the right `type`, `autocomplete` and a hint about the format.
2. Add a photo upload. What must you change on the `<form>` element?
3. After the CSS notes, style the form. Show errors with `:user-invalid`, and keep a clear focus ring.

Remember: a real server must check all of this again.
