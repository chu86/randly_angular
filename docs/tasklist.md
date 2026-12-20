# Rezappt: task list

What has been done, what is planned and why. Update this file in the same commit as the change it describes.

Status: `[x]` done, `[ ]` open. Last updated: 2026-12-20.

## Where to continue

The upgrade to Angular 22 is finished: all steps up to 7 are merged (PR #4 to #6) and live since 2026-12-14. To go back, use an earlier release in the Firebase console under Hosting → Release history.

The cleanups after the upgrade are merged (PR #7) and live since 2026-12-20.

The fixes for sorting ingredients and for invites (PR #8) and the small improvements (PR #9) are merged and live since 2026-12-20.

The new start page, the hover transitions and the link previews are on `feature/start-page`, and the app tests and the build pass. When this was written, they were not merged or deployed yet.

Next:

1. Try PR #8 and #9 by hand on the live site, also on a phone: sorting ingredients with unsaved changes, invites while logged out, the loading indicator, new and deleted recipes, edit mode
2. Merge and deploy `feature/start-page`, then share a recipe link in WhatsApp that was never shared before and check the preview
3. Only members can edit a collection: write a design document first. It is the most important open feature.

## Finished: upgrade to Angular 22

All steps are merged and live, except for the removal of `@angular/animations`. After each step the app tests, the rules tests, the production build and the home and recipe pages in Chrome and Firefox are checked. `/item/none/none` opens the recipe page without login or real data.

- [x] Step 0: replace the svg-icon packages with a plain image
- [x] Step 1: Angular 18, TypeScript 5.5
- [x] Step 2: Angular 19, Firebase SDK 11, TypeScript 5.8
- [x] Call AngularFire within an injection context, as version 19 requires
- [x] Step 3: Angular 20, TypeScript 5.9
- [x] Step 4: Angular 21, Firebase SDK 12
  - Includes step 8, as the update converts the templates by itself.
- [x] ESLint 10 with the new config format, required by Angular 22
- [x] Step 5: Angular 22, Firebase SDK 13, TypeScript 6
- [x] Test Angular 22 by hand: login, recipes, ingredients, collections, sharing
- [x] Step 6a: new build system (`@angular/build`)
  - The output folder is still `dist/randly`, so `firebase.json` stays the same.
  - The start-up code shrank from 1.48 MB to 1.38 MB; the build warns at 1.5 MB.
  - Security warnings: the app itself has none, the development tools have 20 (22 before), partly from Karma. `npm audit fix` can solve some of them.
- [x] Step 6b: fix the 23 lint errors that are not about newer Angular styles
  - Found on the way: while a recipe was loading, the breadcrumb had an empty entry that failed when clicked.
  - Of the other 145, step 7 fixed 29. The rest is covered elsewhere: 88 by `inject()` and 28 by `OnPush`, see below.
- [x] Step 7: standalone components instead of modules, using Angular's migration
  - The pages are listed in `app.routes.ts`, all icons in `shared/icons.ts`. A new icon has to be added there.
  - The start-up code shrank from 1.38 MB to 1.22 MB.
  - `@angular/platform-browser-dynamic` is removed.
- [x] Remove `@angular/animations` (deprecated, not used by the app)
- [x] Step 8: `@if` and `@for` instead of `*ngIf` and `*ngFor`, using Angular's migration
- [x] Deploy Angular 22 with the new build system
- [x] Merge and deploy steps 0 to 7 (PR #4 to #6)

After switching versions, restart `npm start` and reload the browser tab.

## Planned

### Recipe names in link previews

Link previews only read the HTML that the server sends, without running the app, so every link shows the same picture and text.

- [ ] Decide: a Cloud Function that writes the name and the start of the directions into the page for recipe links. Needs the Blaze plan with a billing account; at this scale probably within the free allowance, with a budget alert.

### Only members can edit a collection

Today every allowed user can edit every collection, and can add themselves to one if they know its ID. The recipe page offers editing to everyone who is logged in.

The Firestore rules can't check membership, because the entries in `user-list` have random IDs and rules can't search.

- [ ] Decide how to store memberships. Options: an entry ID made of user and collection ID, or a list of members on the collection itself.
- [ ] Decide how joining through an invite is verified by the rules
- [ ] Back up the data and migrate the existing memberships
- [ ] Adapt the rules and their tests
- [ ] Only show the edit button to members

### Live updates for recipes

Ingredients update live, but the name, directions and tags of a recipe are only read when it is opened. If two people edit the same recipe, the last one to save overwrites the other's changes.

- [ ] Load the recipe with a live connection
- [ ] Keep incoming changes from overwriting what the user is typing

### Signals, `OnPush` and `inject()`

- [ ] Decide: replace constructor injection by `inject()` everywhere with Angular's migration, or turn off the lint rule that asks for it
- [ ] Remove the `Eager` marker from all 28 components, so that they use `OnPush`, the default since Angular 22
  - The update added the marker to keep the behaviour from before.
  - Switch one component at a time and test it: those that change data in place would no longer update on screen.
- [ ] Signals: change components as they are touched for new features, not all at once
- [x] Clean up after the update to Angular 22: replace `$safeNavigationMigration()` in three templates, and turn the two suppressed template checks back on
- [ ] Decide: move the tests from Karma to Vitest, the new default. This might also solve the problem with the lowercase drive letter, see "Known issues".

## Known issues

- [ ] Deleting a recipe leaves its ingredients in the database, and deleting a collection leaves its recipes. Recipes left behind can still be opened by link.
- [ ] More than 30 collections per user will fail, as that is the limit of the Firestore query
- [ ] If loading fails, for example without a connection, the loading indicator stays and no error is shown
- [ ] Sass `@import` is deprecated; it is used in `styles.scss` to load Bootstrap and in `start.component.scss`
- [ ] The tests log warnings about Firebase calls made by the tests themselves
- [ ] `npm test` fails with "not found in TypeScript compilation" if the folder of the terminal is spelled with a lowercase drive letter (`c:\work\...`), since the new build system of step 6a. Run `cd C:\work\angular\randly` first.

## To check by hand

- [ ] Anonymous login is disabled in the Firebase console (the app doesn't use it)
- [ ] An account that is not on the list sees "Dis Konto isch nid freigschaute."
- [ ] Accepting an invite with a second account, after which the link is no longer valid

## Done

### 2026-12-20: start page and link previews (`feature/start-page`)

- [x] Start page: the rocking pot as the logo, and after the login a greeting with the first name and one button to the collections; the header continues into the pink band without a shadow
- [x] Buttons fade their colours on hover, also with reduced motion
- [x] Link previews (WhatsApp and others) show a picture with the pot and "Zäme Rezappt verwaute.", the same for every link

### 2026-12-20: small improvements (PR #9)

- [x] Show a loading indicator (a rocking pot, `app-loading`) wherever data is loaded, and "Hie hets no nüt" only when there really is nothing
- [x] Scroll to a newly added recipe or collection and highlight it for 10 seconds; an active filter is cleared, as it could hide the new entry
- [x] Adding, deleting or filtering recipes and collections no longer discards new names that are not saved yet
- [x] Keep the buttons visible when scrolling in edit mode, and the filter of a collection too
- [x] Name the recipe or collection in the dialog before deleting it, and clear the filter afterwards

### 2026-12-20: sorting ingredients and invites (PR #8)

- [x] Sorting, adding or deleting ingredients no longer discards changes that were typed but not saved yet
- [x] After the login, return to the page that was requested, so that invites are no longer lost

### 2026-12-14: cleanup after the upgrade

- [x] Remove `@angular/animations`, the rules of the unused Realtime Database, and leftovers of the update to Angular 22
- [x] Replace the page metadata when navigating, and don't show "undefined" in the title while a recipe is loading
- [x] Write a README for this project

### 2026-12-14: Google login for allowed users only (PR #3)

- [x] Remove the register link, the username/password form and unused login code
- [x] Only let people in the `allowed-users` collection use the app, enforced by the Firestore rules
- [x] Go to the home page on logout

### 2026-12-14: stricter Firestore rules (PR #2)

- [x] Add the rules to the repository, with tests against the local emulator
- [x] Require a login for everything except opening a shared recipe
- [x] Users only see and manage their own memberships

### 2026-12-14: data loss and other fixes (PR #1)

- [x] Renaming recipes or collections no longer deletes directions, tags and dates
- [x] Cancelled edits and deleted ingredients are no longer saved later
- [x] Directions can no longer run scripts in the browser of others
- [x] Accepted invites are deleted, and used links are reported as invalid
- [x] Repair the test suite and add tests for saving, links and invites

## Decisions

| Decision | Reason |
|---|---|
| Shared recipe links work without login | That is how recipes are shared |
| Google is the only login | The app is for private use, and no passwords have to be managed |
| List of allowed users in Firestore instead of a Cloud Function | Free, and people can be added in the console without a deploy |
| Sign-up stays disabled in Firebase | Strangers can't create accounts |
| An invite link works for one person | It is deleted when it is accepted |
| Upgrade one Angular version at a time | Problems can be traced to a single step |

## How to

### Add a person

1. In the Firebase console, add a document to the collection `allowed-users`. Its ID is the email address in lowercase.
2. If the person has never logged in, turn on Authentication → Settings → User actions → "Enable create (sign-up)", let them log in once, and turn it off again.

### Test

- `npm test`: app tests
- `npm run test:rules`: Firestore rules, needs `firebase-tools` and Java 21 or newer

### Deploy

- App: `npm run build`, then `firebase deploy --only hosting`
- Firestore rules: `firebase deploy --only firestore:rules`
- A plain `firebase deploy` publishes everything, including the Firestore rules.
- The Realtime Database of the project is not used. Its published rules deny all access, and are no longer part of the repository.
