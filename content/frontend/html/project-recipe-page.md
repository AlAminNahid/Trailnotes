---
title: "Project: recipe page"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Your first complete web page: a recipe with a photo, ingredients, steps and a table. You use **only HTML**, so it will look plain. That is fine. The goal is a page with a clear structure. Try to build it yourself before you look at the solution.

## What it does

A visitor can:

- see the name of the dish, a photo and a short introduction,
- jump to the ingredients or the steps with links at the top,
- read the ingredients, the steps in order, and a small table with the nutrition values,
- follow a link to another website.

## What you practise

Headings, paragraphs, links, images, lists, tables and a complete page skeleton.

## Plan first

Before you type any tags, write the outline on paper:

```text
Vegetable fried rice            (h1)
  photo and introduction
  links: Ingredients, Steps, Nutrition
  Ingredients                   (h2)
  Steps                         (h2)
  Nutrition per serving         (h2)
  More recipes                  (h2)
```

Now choose an element for each part. Does the order of the ingredients matter? Does the order of the steps matter? Your answers tell you which kind of list to use.

## Build it step by step

1. Create a folder `recipe` with a file `index.html` and a folder `images`. Put any photo in it and call it `fried-rice.jpg`.
2. Write the skeleton: `<!DOCTYPE html>`, `<html lang="en">`, `<head>` and `<body>`.
3. Write all the headings. Open the page in the browser and check the outline.
4. Add the introduction and the photo. Describe the photo in `alt`.
5. Add the two lists.
6. Add the table, with a `<caption>` and header cells.
7. Give the headings an `id`, and add the links at the top.

Look at the page in the browser after **every** step, not only at the end.

## Hints

- A link to `#steps` jumps to the element with `id="steps"`.
- `<th scope="col">` is the heading of a column, and `<th scope="row">` is the heading of a row.
- Write the real size of your photo in `width` and `height`.

## One solution

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vegetable fried rice | My recipes</title>
  </head>
  <body>
    <h1>Vegetable fried rice</h1>
    <p>
      A quick dinner from <strong>cold, cooked rice</strong> and whatever
      vegetables you have. It takes 20 minutes and serves two people.
    </p>
    <img
      src="images/fried-rice.jpg"
      alt="A bowl of fried rice with peas, carrots and spring onions"
      width="600"
      height="400"
    />

    <ul>
      <li><a href="#ingredients">Ingredients</a></li>
      <li><a href="#steps">Steps</a></li>
      <li><a href="#nutrition">Nutrition per serving</a></li>
    </ul>

    <h2 id="ingredients">Ingredients</h2>
    <ul>
      <li>300 g cooked rice, one day old</li>
      <li>2 eggs</li>
      <li>
        Vegetables:
        <ul>
          <li>1 carrot</li>
          <li>100 g peas</li>
          <li>2 spring onions</li>
        </ul>
      </li>
      <li>2 tablespoons soy sauce</li>
      <li>1 tablespoon oil</li>
    </ul>

    <h2 id="steps">Steps</h2>
    <ol>
      <li>Cut the vegetables into small pieces.</li>
      <li>Heat the oil and fry the carrot for three minutes.</li>
      <li>Push the carrot to one side and scramble the eggs next to it.</li>
      <li>Add the rice, the peas and the soy sauce. Fry for five minutes.</li>
      <li>Sprinkle the spring onions on top and serve.</li>
    </ol>
    <p><em>Tip:</em> fresh rice is too wet and becomes sticky.</p>

    <h2 id="nutrition">Nutrition per serving</h2>
    <table>
      <caption>Approximate values for one of two servings</caption>
      <thead>
        <tr>
          <th scope="col">Nutrient</th>
          <th scope="col">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Energy</th>
          <td>420 kcal</td>
        </tr>
        <tr>
          <th scope="row">Protein</th>
          <td>14 g</td>
        </tr>
        <tr>
          <th scope="row">Fat</th>
          <td>13 g</td>
        </tr>
      </tbody>
    </table>

    <h2>More recipes</h2>
    <p>
      Find more ideas in the
      <a href="https://en.wikibooks.org/wiki/Cookbook">Wikibooks Cookbook</a>.
    </p>
  </body>
</html>
```

## Look at it again

- The ingredients are a `<ul>`, because their order does not matter. The steps are an `<ol>`, because it does.
- The inner list of vegetables sits **inside** its `<li>`.
- There is one `<h1>`, and every part has an `<h2>`. If you read only the headings, you still understand the page.

## Check it

- [ ] Do all the links at the top jump to the right place? (Make the window small, or there may be nothing to scroll.)
- [ ] Rename the photo for a moment. Does the `alt` text appear?
- [ ] Paste your code into the W3C validator (validator.w3.org). Are there no errors?
- [ ] Does the browser tab show the right title?

## Make it better

1. Write a second recipe in its own file, and link the two pages to each other with **relative** links.
2. Add a "Back to top" link at the end of each part.
3. After *Page layout* and *Semantic HTML*, come back and use `<main>`, `<nav>`, `<section>` and `<figure>` where they fit.
