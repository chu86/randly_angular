// Runs against the local Firestore emulator: npm run test:rules
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, describe, it } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  addDoc, collection, deleteDoc, doc, documentId, getDoc, getDocs, query, setDoc, updateDoc, where, writeBatch
} from 'firebase/firestore';

const login = (uid, claims = {}) =>
  env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: true, ...claims }).firestore();

let env, anna, ben, guest;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-randly-test',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') },
  });
});
after(() => env?.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  anna = login('anna');
  ben = login('ben');
  guest = env.unauthenticatedContext().firestore();
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await setDoc(doc(db, 'allowed-users/anna@example.com'), { name: 'Anna' });
    await setDoc(doc(db, 'allowed-users/ben@example.com'), { name: 'Ben' });
    await setDoc(doc(db, 'basic-list/l'), { name: 'Znacht', tags: [] });
    await setDoc(doc(db, 'basic-list/l/listItems/i'), { name: 'Röschti', tags: [] });
    await setDoc(doc(db, 'basic-list/l/listItems/i/itemlist/e'), { name: 'Härdöpfu', count: '1kg', order: 0 });
    await setDoc(doc(db, 'user-list/a'), { listUid: 'l', userUid: 'anna', role: 1 });
    await setDoc(doc(db, 'invite/v'), { listId: 'l' });
  });
});

describe('without login', () => {
  it('can open a shared recipe', async () => {
    await assertSucceeds(getDoc(doc(guest, 'basic-list/l')));
    await assertSucceeds(getDoc(doc(guest, 'basic-list/l/listItems/i')));
    await assertSucceeds(getDocs(collection(guest, 'basic-list/l/listItems/i/itemlist')));
  });

  it('cannot list collections, recipes, invites or memberships', async () => {
    await assertFails(getDocs(collection(guest, 'basic-list')));
    await assertFails(getDocs(collection(guest, 'basic-list/l/listItems')));
    await assertFails(getDocs(collection(guest, 'invite')));
    await assertFails(getDoc(doc(guest, 'invite/v')));
    await assertFails(getDocs(collection(guest, 'user-list')));
    await assertFails(getDoc(doc(guest, 'user-list/a')));
  });

  it('cannot write', async () => {
    await assertFails(updateDoc(doc(guest, 'basic-list/l'), { name: 'x' }));
    await assertFails(deleteDoc(doc(guest, 'basic-list/l/listItems/i')));
    await assertFails(deleteDoc(doc(guest, 'basic-list/l/listItems/i/itemlist/e')));
    await assertFails(addDoc(collection(guest, 'invite'), { listId: 'l' }));
    await assertFails(addDoc(collection(guest, 'user-list'), { listUid: 'l', userUid: 'guest', role: 1 }));
  });
});

describe('logged in, but not allowed', () => {
  const strangers = {
    'not on the list': () => login('carl'),
    'email not verified': () => login('anna', { email_verified: false }),
    'anonymous': () => env.authenticatedContext('anna').firestore(),
  };

  for (const [name, getDb] of Object.entries(strangers)) {
    it(`has no more access than a visitor: ${name}`, async () => {
      const db = getDb();
      await assertSucceeds(getDoc(doc(db, 'basic-list/l/listItems/i')));
      await assertFails(getDocs(collection(db, 'basic-list/l/listItems')));
      await assertFails(addDoc(collection(db, 'basic-list'), { name: 'x' }));
      await assertFails(updateDoc(doc(db, 'basic-list/l'), { name: 'x' }));
      await assertFails(updateDoc(doc(db, 'basic-list/l/listItems/i'), { name: 'x' }));
      await assertFails(deleteDoc(doc(db, 'basic-list/l/listItems/i/itemlist/e')));
      await assertFails(getDoc(doc(db, 'invite/v')));
      await assertFails(getDocs(query(collection(db, 'user-list'), where('userUid', '==', 'anna'))));
      await assertFails(addDoc(collection(db, 'user-list'), { listUid: 'l', userUid: 'carl', role: 1 }));
    });
  }
});

describe('list of allowed users', () => {
  it('only shows users their own entry', async () => {
    await assertSucceeds(getDoc(doc(anna, 'allowed-users/anna@example.com')));
    await assertSucceeds(getDoc(doc(login('carl'), 'allowed-users/carl@example.com')));
    await assertFails(getDoc(doc(anna, 'allowed-users/ben@example.com')));
    await assertFails(getDocs(collection(anna, 'allowed-users')));
    await assertFails(getDoc(doc(guest, 'allowed-users/anna@example.com')));
  });

  it('cannot be changed from the app', async () => {
    await assertFails(setDoc(doc(login('carl'), 'allowed-users/carl@example.com'), { name: 'Carl' }));
    await assertFails(setDoc(doc(anna, 'allowed-users/carl@example.com'), { name: 'Carl' }));
    await assertFails(deleteDoc(doc(anna, 'allowed-users/ben@example.com')));
  });

  it('matches emails regardless of upper and lower case', async () => {
    const db = login('anna', { email: 'Anna@Example.com' });
    await assertSucceeds(getDocs(collection(db, 'basic-list/l/listItems')));
  });
});

describe('with login', () => {
  it('can read its own memberships and collections', async () => {
    const own = where('userUid', '==', 'anna');
    await assertSucceeds(getDocs(query(collection(anna, 'user-list'), own)));
    await assertSucceeds(getDocs(query(collection(anna, 'user-list'), own, where('listUid', '==', 'l'))));
    await assertSucceeds(getDocs(query(collection(anna, 'basic-list'), where(documentId(), 'in', ['l']))));
    await assertSucceeds(getDocs(collection(anna, 'basic-list/l/listItems')));
  });

  it('can create a collection and become its owner', async () => {
    const list = await assertSucceeds(addDoc(collection(anna, 'basic-list'), { name: 'Neu' }));
    await assertSucceeds(addDoc(collection(anna, 'user-list'), { listUid: list.id, userUid: 'anna', role: 1 }));
  });

  it('can edit recipes and ingredients', async () => {
    const batch = writeBatch(anna);
    batch.update(doc(anna, 'basic-list/l'), { name: 'Neu' });
    batch.update(doc(anna, 'basic-list/l/listItems/i'), { name: 'Neu' });
    batch.set(doc(anna, 'basic-list/l/listItems/i/itemlist/e'), { name: 'Neu', count: '1', order: 0 });
    await assertSucceeds(batch.commit());
    await assertSucceeds(addDoc(collection(anna, 'basic-list/l/listItems'), { name: 'Neu' }));
    await assertSucceeds(addDoc(collection(anna, 'basic-list/l/listItems/i/itemlist'), { name: 'Neu' }));
    await assertSucceeds(deleteDoc(doc(anna, 'basic-list/l/listItems/i/itemlist/e')));
    await assertSucceeds(deleteDoc(doc(anna, 'basic-list/l/listItems/i')));
  });

  it('can leave and delete a collection', async () => {
    await assertSucceeds(deleteDoc(doc(anna, 'user-list/a')));
    await assertSucceeds(deleteDoc(doc(anna, 'basic-list/l')));
  });

  it('can share a collection', async () => {
    await assertSucceeds(getDocs(query(collection(anna, 'invite'), where('listId', '==', 'l'))));
    await assertSucceeds(addDoc(collection(anna, 'invite'), { listId: 'l' }));
  });

  it('can accept an invite', async () => {
    await assertSucceeds(getDoc(doc(ben, 'invite/v')));
    await assertSucceeds(addDoc(collection(ben, 'user-list'), { listUid: 'l', userUid: 'ben', role: 2 }));
    await assertSucceeds(deleteDoc(doc(ben, 'invite/v')));
    // a used link has to be reported as invalid instead of failing
    await assertSucceeds(getDoc(doc(ben, 'invite/v')));
  });

  it('cannot see or change the memberships of others', async () => {
    await assertFails(getDocs(collection(ben, 'user-list')));
    await assertFails(getDocs(query(collection(ben, 'user-list'), where('userUid', '==', 'anna'))));
    await assertFails(getDoc(doc(ben, 'user-list/a')));
    await assertFails(deleteDoc(doc(ben, 'user-list/a')));
    await assertFails(updateDoc(doc(ben, 'user-list/a'), { userUid: 'ben' }));
    await assertFails(addDoc(collection(ben, 'user-list'), { listUid: 'l', userUid: 'anna', role: 1 }));
  });

  it('cannot change its own role or use unknown collections', async () => {
    await assertFails(updateDoc(doc(anna, 'user-list/a'), { role: 2 }));
    await assertFails(setDoc(doc(anna, 'other/x'), { a: 1 }));
    await assertFails(getDoc(doc(anna, 'other/x')));
  });
});
