import { EnvironmentInjector, Injectable, runInInjectionContext } from '@angular/core';
import { BasicList } from "../models/basic-list.model";
import { from, map, Observable, firstValueFrom, of } from "rxjs";
import { addDoc, collectionData, deleteDoc, Firestore, getDoc, setDoc, updateDoc } from '@angular/fire/firestore';
// these only build references and don't need AngularFire
import { collection, doc, documentId, query, where, writeBatch } from 'firebase/firestore';
import { AuthService } from "../../auth/services/auth.service";
import { ItemListItem } from "../../item/models/item-list-item.model";
import { UserListService } from "./user-list.service";
import { UserList } from "../models/user-list.model";
import { UserListRole } from "../models/user-list-role-enum.model";

@Injectable({
    providedIn: 'root'
})
export class BasicListService {

    constructor(public firestore: Firestore,
        public authService: AuthService,
        public userListService: UserListService,
        private injector: EnvironmentInjector) {
    }

    public getUserCollections(listIds: string[]): Observable<BasicList[]> {
        if (!listIds || listIds.length === 0) {
            return of([]);
        }
        const collection1 = collection(this.firestore, 'basic-list');
        const whereCondition = where(documentId(), "in", listIds);
        const queryVar = query(collection1, whereCondition);
        return this.run(() => collectionData(queryVar, { idField: 'id' })) as Observable<BasicList[]>;
    }

    public getCollectionDocument(id: string): Observable<BasicList> {
        const path = doc(this.firestore, `basic-list/${id}`);
        return from(this.run(() => getDoc(path))).pipe(map(docSnap => ({ id, ...docSnap.data() } as BasicList)))
    }

    public getListItems(id: string | null | undefined): Observable<BasicList[]> {
        if (!id) {
            return from([]);
        }
        const collection1 = collection(this.firestore, `basic-list/${id}/listItems`);
        return this.run(() => collectionData(collection1, { idField: 'id' })) as Observable<BasicList[]>;
    }

    public getItemDocument(listId: string, docId: string): Observable<BasicList> {
        const path = doc(this.firestore, `basic-list/${listId}/listItems/${docId}`);
        const parentPath = doc(this.firestore, `basic-list/${listId}`);
        return from(this.run(() => getDoc(parentPath)).then(parent=>{
            const parentData = {...parent.data(), id: listId} as BasicList;
            return this.run(() => getDoc(path)).then(result=>{
                return { ...result.data() as BasicList, id: docId, parent: parentData } as BasicList
            })
        }));
    }

    public async updateItemDocument(listId: string, document: BasicList): Promise<void> {
        const path = doc(this.firestore, `basic-list/${listId}/listItems/${document.id}`);
        await this.run(() => updateDoc(path, this.withoutReadFields(document))).then(() => {
            console.log('document updated.')
        });
    }

    public getItemList(id: string, docId: string): Observable<ItemListItem[]> {
        const collection1 = collection(this.firestore, `basic-list/${id}/listItems/${docId}/itemlist`);
        return this.run(() => collectionData(collection1, { idField: 'id' })) as Observable<ItemListItem[]>;
    }

    public async addItem(listId: string, docId: string, document: ItemListItem): Promise<void> {
        const path = `basic-list/${listId}/listItems/${docId}/itemlist`;
        const collection1 = collection(this.firestore, path);
        const docRef = await this.run(() => addDoc(collection1, document));
        console.log("Collection added with ID: ", docRef.id);
    }

    public async updateItemListItem(listId: string, docId: string, document: ItemListItem): Promise<void> {
        const path = doc(this.firestore, `basic-list/${listId}/listItems/${docId}/itemlist/${document.id}`);
        await this.run(() => setDoc(path, document)).then(() => {
            console.log('document updated.')
        });
    }

    public async updateItemListItemBatch(listId: string, docId: string, documents: ItemListItem[]): Promise<void> {
        const batchWrite = writeBatch(this.firestore);
        documents.forEach(document => {
            const path = doc(this.firestore, `basic-list/${listId}/listItems/${docId}/itemlist/${document.id}`);
            batchWrite.set(path, document);
        });
        await batchWrite.commit().then(() => {
            console.log('item updated.')
        });
    }

    public async copyItemToCollection(sourceListId: string, sourceItemId: string, targetListId: string): Promise<void> {
        // load source item data
        const sourceItemPath = doc(this.firestore, `basic-list/${sourceListId}/listItems/${sourceItemId}`);
        const sourceItemSnap = await this.run(() => getDoc(sourceItemPath));
        const sourceItemData = sourceItemSnap.data() as BasicList | undefined;

        if (!sourceItemData) {
            throw new Error('Source item not found');
        }

        // create new item document in target list (without reusing id)
        const targetItemsCollection = collection(this.firestore, `basic-list/${targetListId}/listItems`);
        const newItemRef = await this.run(() => addDoc(targetItemsCollection, this.withoutReadFields(sourceItemData)));

        // copy nested itemlist entries (take a single snapshot of the current entries)
        const itemListEntries = await firstValueFrom(this.getItemList(sourceListId, sourceItemId));
        if (itemListEntries && itemListEntries.length > 0) {
            for (const entry of itemListEntries) {
                const cleanEntry = { ...entry };
                delete cleanEntry.id;
                await this.addItem(targetListId, newItemRef.id, cleanEntry);
            }
        }
    }

    public async deleteItem(listId: string, docId: string, document: ItemListItem): Promise<void> {
        const path = doc(this.firestore, `basic-list/${listId}/listItems/${docId}/itemlist/${document.id}`);
        await this.run(() => deleteDoc(path)).then(() => {
            console.log('document deleted.')
        });
    }

    /** Returns the id of the new recipe. */
    public async addListItem(listId: string, document: BasicList): Promise<string> {
        const path = `basic-list/${listId}/listItems`;
        const collection1 = collection(this.firestore, path);
        const docRef = await this.run(() => addDoc(collection1, document));
        console.log("Document written with ID: ", docRef.id);
        return docRef.id;
    }

    public async deleteListItem(listId: string, document: BasicList): Promise<void> {
        const path = doc(this.firestore, `basic-list/${listId}/listItems/${document.id}`);
        await this.run(() => deleteDoc(path)).then(() => {
            console.log('document deleted.')
        });
    }

    public async updateListItem(listId: string, document: BasicList): Promise<void> {
        const path = doc(this.firestore, `basic-list/${listId}/listItems/${document.id}`);
        await this.run(() => updateDoc(path, this.withoutReadFields(document))).then(() => {
            console.log('document updated.')
        });
    }

    /** Returns the id of the new collection. */
    public async addCollection(document: BasicList): Promise<string> {
        const userUid = this.authService.user?.uid;
        if (!userUid) {
            throw new Error('Invalid User-UID.');
        }
        const path = `basic-list`;
        const collection1 = collection(this.firestore, path);
        const ref = await this.run(() => addDoc(collection1, document));
        console.log("Document written with ID: ", ref.id);
        const userList: UserList = {
            listUid: ref.id,
            role: UserListRole.Owner,
            userUid: userUid
        }
        await this.userListService.add(userList);
        return ref.id;
    }

    public async updateCollection(document: BasicList): Promise<void> {
        const path = doc(this.firestore, `basic-list/${document.id}`);
        await this.run(() => updateDoc(path, this.withoutReadFields(document))).then(() => {
            console.log('document updated.')
        });
    }

    public async updateCollectionBatch(documents: BasicList[]): Promise<void> {
        const batchWrite = writeBatch(this.firestore);
        documents.forEach(document => {
            const path = doc(this.firestore, `basic-list/${document.id}`);
            batchWrite.update(path, this.withoutReadFields(document));
        });
        await batchWrite.commit().then(() => {
            console.log('document updated.')
        });
    }

    public async updateCollectionItemBatch(listId: string, documents: BasicList[]): Promise<void> {
        const batchWrite = writeBatch(this.firestore);
        documents.forEach(document => {
            const path = doc(this.firestore, `basic-list/${listId}/listItems/${document.id}`);
            batchWrite.update(path, this.withoutReadFields(document));
        });
        await batchWrite.commit().then(() => {
            console.log('document updated.')
        });
    }

    public async deleteCollection(document: BasicList): Promise<void> {
        if (!document.id) {
            throw new Error('Invalid Document-UID.');
        }

        await this.userListService.getByListUid(document.id).then(test => {
            if (test.length !== 1) {
                throw new Error('Invalid User-List assignment.')
            }
            const userList = test[0];
            const isOwner = userList.role === UserListRole.Owner;
            this.userListService.delete(userList).then(() => {
                console.log('UserList deleted.');
                if (isOwner) {
                    const path = doc(this.firestore, `basic-list/${document.id}`);
                    return from(this.run(() => deleteDoc(path)).then(() => {
                        console.log('Collection deleted.');
                    }));
                }
                return from([]);
            })
        });
    }

    public getMaxOrder(listItems: ItemListItem[] | null | undefined): number {
        if (!listItems || listItems.length === 0) {
            return 0;
        }
        return Math.max(...listItems.map(o => o.order ?? 1), 1)
    }

    public filterSortListItems(value: BasicList[] | null | undefined, filter: string | null | undefined): BasicList[] {
        if (!value) {
            return [];
        }
        let filteredValue = value;
        if (filter) {
            filteredValue = value.filter(item => {
                const lcFilter = filter!.toLocaleLowerCase();
                return item.name.toLowerCase().includes(lcFilter) || item.tags?.map(t => t.toLowerCase()).includes(lcFilter);
            })
        }
        return this.sortAlphabetical(filteredValue);
    }

    /**
     * The edit forms only contain some of the fields, so documents must be updated and never replaced.
     * `id` and `parent` are only added when reading and don't belong in the stored document.
     */
    private withoutReadFields(document: BasicList): Partial<BasicList> {
        const data: Partial<BasicList> = { ...document };
        delete data.id;
        delete data.parent;
        return data;
    }

    private sortAlphabetical(value: BasicList[] | null | undefined): BasicList[] {
        if (!value){
            return [];
        }
        return value?.sort(({ name: a }, { name: b }) => a.localeCompare(b))
    }

    /** AngularFire can only notify Angular about results if it is called within an injection context. */
    private run<T>(call: () => T): T {
        return runInInjectionContext(this.injector, call);
    }
}
