---
title: 'Project: product catalogue'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A shop sells coffee machines, T-shirts and beans. Each product has different properties. That is a typical task for a document database. You write the program in TypeScript.

## What you practise

Designing documents, filters, aggregation, indexes, validation and the driver for Node.js.

## What it can do

1. **Search** with filters: category, highest price, and any property, such as `color = red`.
2. **Facets:** next to the results are the numbers for each category.
3. **Reviews:** each user may review a product only once. The product shows the average and the 2 newest reviews.
4. **Show one product** with a single query.

## Plan first

Decide for each one: embed or reference?

| What? | How many? | Always read together? |
| --- | --- | --- |
| Properties (watts, size, colour) | Few | Yes |
| Reviews | Perhaps thousands | No |
| Average and number of reviews | One value | Yes |

## Hints

- Properties: `specs: { color: "red", watts: 1350 }`. But which index do you take, if every product has different names? There is a trick: a **list** of pairs, `[{ k: "color", v: "red" }]`. Then **one** index is enough for all of them.
- Average: store the **sum** and the **number**. Both can be raised with `$inc`. The average is calculated when showing it.
- The 2 newest reviews: `$push` with `$each`, `$position` and `$slice`.
- Saving a review and changing the product belong together.

## One solution

```bash
npm install mongodb
```

```ts
// catalogue.ts
import { MongoClient, MongoServerError, type Filter, type WithId } from "mongodb";

type Spec = { k: string; v: string | number };
type Preview = { user: string; stars: number; text: string };
type Product = {
  name: string;
  category: string;
  price: number;
  specs: Spec[];
  reviewCount: number;
  starSum: number;
  newestReviews: Preview[];
};
type Review = Preview & { product: string };

const client = new MongoClient(process.env.MONGODB_URL ?? "mongodb://localhost:27017/catalogue");
const db = client.db();
const products = db.collection<Product>("products");
const reviews = db.collection<Review>("reviews");

export async function setUp(): Promise<void> {
  await db.dropDatabase();
  await products.createIndex({ name: 1 }, { unique: true });
  await products.createIndex({ category: 1, price: 1 });
  await products.createIndex({ "specs.k": 1, "specs.v": 1 });
  await reviews.createIndex({ product: 1, user: 1 }, { unique: true });
}

export async function addProduct(
  name: string, category: string, price: number, specs: Record<string, string | number>,
): Promise<void> {
  await products.insertOne({
    name, category, price,
    specs: Object.entries(specs).map(([k, v]) => ({ k, v })),
    reviewCount: 0, starSum: 0, newestReviews: [],
  });
}

type Search = { category?: string; maxPrice?: number; specs?: Record<string, string | number> };

export async function search({ category, maxPrice, specs = {} }: Search) {
  const filter: Filter<Product> = {};
  if (category !== undefined) filter.category = category;
  if (maxPrice !== undefined) filter.price = { $lte: maxPrice };
  const wanted = Object.entries(specs).map(([k, v]) => ({ specs: { $elemMatch: { k, v } } }));
  if (wanted.length > 0) filter.$and = wanted;

  const [result] = await products.aggregate<{
    items: { name: string; price: number }[];
    categories: { _id: string; count: number }[];
  }>([
    { $match: filter },
    {
      $facet: {
        items: [{ $sort: { price: 1, _id: 1 } }, { $limit: 20 }, { $project: { _id: 0, name: 1, price: 1 } }],
        categories: [{ $sortByCount: "$category" }],
      },
    },
  ]).toArray();
  return result;
}

export async function addReview(review: Review): Promise<string> {
  const { product, ...preview } = review;
  try {
    await client.withSession((session) =>
      session.withTransaction(async () => {
        await reviews.insertOne({ ...review }, { session });
        const changed = await products.updateOne(
          { name: product },
          {
            $inc: { reviewCount: 1, starSum: review.stars },
            $push: { newestReviews: { $each: [preview], $position: 0, $slice: 2 } },
          },
          { session },
        );
        if (changed.matchedCount === 0) throw new Error("This product does not exist");
      }),
    );
    return "Thank you!";
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return "You have already reviewed this.";
    throw error;
  }
}

export async function getProduct(name: string): Promise<(WithId<Product> & { average: number | null }) | null> {
  const product = await products.findOne({ name });
  if (!product) return null;
  const average = product.reviewCount > 0 ? product.starSum / product.reviewCount : null;
  return { ...product, average };
}

export const close = () => client.close();
```

And a program that tries out everything:

```ts
// try.ts
import { addProduct, addReview, close, getProduct, search, setUp } from "./catalogue.ts";

await setUp();
await addProduct("Espresso machine", "machines", 299, { color: "red", watts: 1350 });
await addProduct("Milk frother", "machines", 49, { color: "black", watts: 500 });
await addProduct("T-shirt", "clothes", 19, { color: "red", size: "M" });
await addProduct("House beans", "coffee", 12, { weight: "500 g", roast: "dark" });

console.log("Red:", JSON.stringify(await search({ specs: { color: "red" } })));
console.log("Machines up to 100:", (await search({ category: "machines", maxPrice: 100 })).items);

console.log(await addReview({ product: "House beans", user: "Mina", stars: 5, text: "Great" }));
console.log(await addReview({ product: "House beans", user: "Ali", stars: 4, text: "Good" }));
console.log(await addReview({ product: "House beans", user: "Sara", stars: 3, text: "Too dark" }));
console.log(await addReview({ product: "House beans", user: "Mina", stars: 1, text: "Again!" }));

const beans = await getProduct("House beans");
console.log("Average:", beans?.average, "of", beans?.reviewCount);
console.log("Newest:", beans?.newestReviews.map((review) => review.user));

try {
  await addReview({ product: "Unicorn", user: "Mina", stars: 5, text: "?" });
} catch (error) {
  console.log("Failed:", (error as Error).message);
}
await close();
```

```text
Red: {"items":[{"name":"T-shirt","price":19},{"name":"Espresso machine","price":299}],"categories":[{"_id":"clothes","count":1},{"_id":"machines","count":1}]}
Machines up to 100: [ { name: 'Milk frother', price: 49 } ]
Thank you!
Thank you!
Thank you!
You have already reviewed this.
Average: 4 of 3
Newest: [ 'Sara', 'Ali' ]
Failed: This product does not exist
```

(The transaction needs a replica set. In Atlas, you have one. With Docker, start the server with `mongo:9 --replSet rs0` and run this once in `mongosh`: `rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] })`.)

## Look at it again

**Why the sum and not the average?** With an average alone, you would have to read, calculate and write it. In between, somebody else can come. `$inc` is one single, safe step.

**Why is the preview copied?** So that the product page needs exactly one query. The price for this is the transaction in `addReview`.

**What would it be like in PostgreSQL?** Two tables, `products` with a column `specs jsonb`, and `reviews` with `UNIQUE (product_id, user_id)`. That would be good too. Think about which version you like better, and why.

## Checklist

- [ ] The search for `color = red` finds products from different categories.
- [ ] A second review by the same person is refused, and the average stays the same.
- [ ] A review for an unknown product leaves nothing behind in `reviews`.
- [ ] A product never contains more than 2 reviews.

## Make it better

- Validation with `$jsonSchema`: `price` at least 0, `stars` from 1 to 5.
- "Load more reviews", with a filter on `_id` and not with `skip`.
- Deleting a review: what must happen with the average and the preview?
