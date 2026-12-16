# Rezappt

A private web app to manage recipes together, live at [www.rezappt.ch](https://www.rezappt.ch). Recipes are kept in collections, which can be shared with others through an invite link. A single recipe can be opened by link without logging in.

Built with Angular and Bootstrap. The data is stored in Firebase (Firestore), the login works with Google and only for people on a list of allowed users.

## Getting started

You need a Node.js version supported by Angular 22.

```
npm install
npm start
```

Then open http://localhost:4200. **The local app works on the live data**, so use a test collection to try things out.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the app locally and reloads it on changes |
| `npm test` | Runs the app tests in Chrome |
| `npm run test:rules` | Tests the Firestore rules against a local emulator; needs `firebase-tools` and Java 21 or newer |
| `npm run lint` | Checks the code style |
| `npm run build` | Builds the app for production into `dist/randly` |

## Structure

- `src/app/app.routes.ts`: the pages of the app
- `src/app/list`: collections and the recipes in them
- `src/app/item`: a single recipe with its ingredients
- `src/app/invite`: joining a collection through a link
- `src/app/auth`: login and the check for allowed users
- `src/app/shared`: parts used by several pages, including the list of icons
- `firestore.rules` and `firestore-tests`: who may read and change which data

## More

The [task list](docs/tasklist.md) contains open work, known issues, decisions, and how to deploy or add a person.
