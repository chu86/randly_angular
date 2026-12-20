import { TestBed } from '@angular/core/testing';
import { disableNetwork, doc, Firestore, getDocFromCache, setDoc } from '@angular/fire/firestore';
import { firstValueFrom } from 'rxjs';
import { testFirebaseProviders } from 'src/app/testing/test-providers';
import { BasicList } from '../models/basic-list.model';
import { BasicListService } from './basic-list.service';

// Firestore is offline here: writes are applied to the local cache at once, but their promises
// never resolve. They are therefore not awaited, and the results are read from the cache.
describe('BasicListService', () => {
  let service: BasicListService;
  let firestore: Firestore;

  const stored = { name: 'Alt', description1: 'Aleitig', tags: ['znacht'], created: 'gester' };

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: testFirebaseProviders() });
    service = TestBed.inject(BasicListService);
    firestore = TestBed.inject(Firestore);
    await disableNetwork(firestore);
  });

  async function read(path: string) {
    return (await getDocFromCache(doc(firestore, path))).data();
  }

  it('reports an empty result for users without collections, so that they don\'t wait forever', async () => {
    expect(await firstValueFrom(service.getUserCollections([]))).toEqual([]);
  });

  it('keeps the other fields when items are renamed', async () => {
    setDoc(doc(firestore, 'basic-list/l/listItems/i'), stored);
    service.updateCollectionItemBatch('l', [{ id: 'i', name: 'Neu' } as BasicList]);
    expect(await read('basic-list/l/listItems/i')).toEqual({ ...stored, name: 'Neu' });
  });

  it('keeps the other fields when collections are renamed', async () => {
    setDoc(doc(firestore, 'basic-list/l'), stored);
    service.updateCollectionBatch([{ id: 'l', name: 'Neu' } as BasicList]);
    expect(await read('basic-list/l')).toEqual({ ...stored, name: 'Neu' });
  });

  it('keeps tags and date when the details of a collection are edited', async () => {
    setDoc(doc(firestore, 'basic-list/l'), stored);
    service.updateCollection({ id: 'l', name: 'Neu', description1: 'Neu' } as BasicList);
    expect(await read('basic-list/l')).toEqual({ ...stored, name: 'Neu', description1: 'Neu' });
  });

  it('does not store id and parent in an item', async () => {
    setDoc(doc(firestore, 'basic-list/l/listItems/i'), stored);
    const parent = { id: 'l', name: 'Liste' } as BasicList;
    service.updateItemDocument('l', { id: 'i', parent, name: 'Neu', tags: [] as string[] } as BasicList);
    expect(await read('basic-list/l/listItems/i')).toEqual({ ...stored, name: 'Neu', tags: [] });
  });
});
