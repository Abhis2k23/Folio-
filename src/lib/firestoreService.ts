import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BusinessProfile,
  calculateInvoiceTotals,
  ClientRecord,
  createClientSideId,
  CURRENCIES,
  InvoiceDraft,
  InvoiceLineItem,
  InvoiceRecord,
  InvoiceStatus,
  roundMoney,
} from '../types/invoice';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  sanitizeClientInput,
  sanitizeInvoiceFields,
  sanitizeLineItem,
  sanitizeProfileInput,
} from './validation';
import { generateSampleDataset } from './sampleData';

export async function fetchBusinessProfile(uid: string): Promise<BusinessProfile | null> {
  const path = `users/${uid}/profile/default`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'profile', 'default'));
    if (!snap.exists()) return null;
    return snap.data() as BusinessProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveBusinessProfile(
  uid: string,
  input: Omit<BusinessProfile, 'ownerId' | 'updatedAt'>
): Promise<BusinessProfile> {
  const path = `users/${uid}/profile/default`;
  const clean = sanitizeProfileInput(input);
  const payload = {
    ownerId: uid,
    ...clean,
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'profile', 'default'), payload);
    return {
      ownerId: uid,
      ...clean,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchClients(uid: string): Promise<ClientRecord[]> {
  const path = `users/${uid}/clients`;
  try {
    const q = query(
      collection(db, 'users', uid, 'clients'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ClientRecord, 'id'>),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveClient(
  uid: string,
  clientId: string | null,
  input: Omit<ClientRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<ClientRecord> {
  const id = clientId || createClientSideId('cli');
  const path = `users/${uid}/clients/${id}`;
  const clean = sanitizeClientInput(input);
  try {
    if (clientId) {
      await updateDoc(doc(db, 'users', uid, 'clients', id), {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid, 'clients', id), {
        ownerId: uid,
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return {
      id,
      ownerId: uid,
      ...clean,
    };
  } catch (error) {
    handleFirestoreError(error, clientId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteClient(uid: string, clientId: string): Promise<void> {
  const path = `users/${uid}/clients/${clientId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'clients', clientId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchInvoices(uid: string): Promise<InvoiceRecord[]> {
  const path = `users/${uid}/invoices`;
  try {
    const q = query(
      collection(db, 'users', uid, 'invoices'),
      where('ownerId', '==', uid),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<InvoiceRecord, 'id'>),
      }))
      .sort(
        (a, b) =>
          b.issueDate.localeCompare(a.issueDate) ||
          b.invoiceNumber.localeCompare(a.invoiceNumber)
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchInvoiceItems(uid: string, invoiceId: string): Promise<InvoiceLineItem[]> {
  const path = `users/${uid}/invoices/${invoiceId}/items`;
  try {
    const q = query(
      collection(db, 'users', uid, 'invoices', invoiceId, 'items'),
      where('ownerId', '==', uid),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          sortOrder: Number(data.sortOrder ?? 0),
          item: {
            id: d.id,
            description: String(data.description ?? ''),
            details: String(data.details ?? ''),
            quantity: Number(data.quantity ?? 0),
            unit: String(data.unit ?? ''),
            rate: Number(data.rate ?? 0),
          },
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((entry) => entry.item);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveInvoice(
  uid: string,
  draft: InvoiceDraft,
  existingItemIds: string[] = []
): Promise<{ record: InvoiceRecord; items: InvoiceLineItem[] }> {
  const isNew = !draft.id;
  const invoiceId = draft.id || createClientSideId('inv');
  const path = `users/${uid}/invoices/${invoiceId}`;
  const cleanHeader = sanitizeInvoiceFields(draft);
  const cleanItems = draft.items.map((item) => sanitizeLineItem(item, cleanHeader.currency));
  const decimals = CURRENCIES[cleanHeader.currency].decimals;
  const totals = calculateInvoiceTotals(
    cleanItems,
    cleanHeader.discountType,
    cleanHeader.discountValue,
    cleanHeader.taxRate,
    cleanHeader.taxAfterDiscount,
    cleanHeader.currency
  );

  const invoiceRef = doc(db, 'users', uid, 'invoices', invoiceId);
  const batch = writeBatch(db);

  if (isNew) {
    batch.set(invoiceRef, {
      ownerId: uid,
      ...cleanHeader,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxAmount: totals.taxAmount,
      total: totals.total,
      itemCount: cleanItems.length,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(invoiceRef, {
      ...cleanHeader,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxAmount: totals.taxAmount,
      total: totals.total,
      itemCount: cleanItems.length,
      updatedAt: serverTimestamp(),
    });
  }

  const nextIds = new Set(cleanItems.map((i) => i.id));
  const existingSet = new Set(existingItemIds);

  // Remove deleted line items
  for (const oldId of existingItemIds) {
    if (!nextIds.has(oldId)) {
      batch.delete(doc(db, 'users', uid, 'invoices', invoiceId, 'items', oldId));
    }
  }

  // Upsert current line items
  cleanItems.forEach((item, index) => {
    const itemRef = doc(db, 'users', uid, 'invoices', invoiceId, 'items', item.id);
    const amount = roundMoney(item.quantity * item.rate, decimals);
    if (!isNew && existingSet.has(item.id)) {
      batch.update(itemRef, {
        sortOrder: index,
        description: item.description,
        details: item.details,
        quantity: item.quantity,
        unit: item.unit,
        rate: item.rate,
        amount,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(itemRef, {
        ownerId: uid,
        invoiceId,
        sortOrder: index,
        description: item.description,
        details: item.details,
        quantity: item.quantity,
        unit: item.unit,
        rate: item.rate,
        amount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  });

  try {
    await batch.commit();
    return {
      record: {
        id: invoiceId,
        ownerId: uid,
        ...cleanHeader,
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        taxAmount: totals.taxAmount,
        total: totals.total,
        itemCount: cleanItems.length,
      },
      items: cleanItems,
    };
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function updateInvoiceStatus(
  uid: string,
  invoiceId: string,
  status: InvoiceStatus
): Promise<void> {
  const path = `users/${uid}/invoices/${invoiceId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'invoices', invoiceId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInvoice(uid: string, invoiceId: string): Promise<void> {
  const path = `users/${uid}/invoices/${invoiceId}`;
  try {
    const items = await fetchInvoiceItems(uid, invoiceId);
    const batch = writeBatch(db);
    for (const item of items) {
      batch.delete(doc(db, 'users', uid, 'invoices', invoiceId, 'items', item.id));
    }
    batch.delete(doc(db, 'users', uid, 'invoices', invoiceId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedSampleDataForUser(
  uid: string,
  profile: BusinessProfile | null,
  count = 100,
  existingClients: ClientRecord[] = [],
  startSequence = 1,
  onProgress?: (completed: number, total: number) => void
): Promise<{ invoices: InvoiceRecord[]; clients: ClientRecord[] }> {
  const samples = generateSampleDataset(count, profile, startSequence);

  // Deduplicate clients by email/name against existing clients
  const clientByKey = new Map<string, ClientRecord>();
  for (const c of existingClients) {
    clientByKey.set((c.email || c.name).toLowerCase(), c);
  }

  const newClientsToCreate: { key: string; record: ClientRecord }[] = [];
  const resolvedClientsForSample: ClientRecord[] = [];

  for (const sample of samples) {
    const key = (sample.client.email || sample.client.name).toLowerCase();
    let clientRec = clientByKey.get(key);
    if (!clientRec) {
      const clean = sanitizeClientInput(sample.client);
      const id = createClientSideId('cli');
      clientRec = { id, ownerId: uid, ...clean };
      clientByKey.set(key, clientRec);
      newClientsToCreate.push({ key, record: clientRec });
    }
    resolvedClientsForSample.push(clientRec);
  }

  // Commit new clients in a single batch (max 20 unique sample clients)
  if (newClientsToCreate.length > 0) {
    const clientBatch = writeBatch(db);
    for (const entry of newClientsToCreate) {
      const ref = doc(db, 'users', uid, 'clients', entry.record.id);
      clientBatch.set(ref, {
        ownerId: uid,
        name: entry.record.name,
        company: entry.record.company,
        email: entry.record.email,
        phone: entry.record.phone,
        address: entry.record.address,
        taxId: entry.record.taxId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await clientBatch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/clients`);
    }
  }

  // Commit invoices + their line-item subcollections in chunked batches (<= 200 ops each)
  // Keeping each invoice header and ALL of its own items in the same batch guarantees existsAfter/getAfter passes!
  const MAX_OPS_PER_BATCH = 200;
  let batch = writeBatch(db);
  let opsInBatch = 0;
  let completed = 0;
  const createdInvoices: InvoiceRecord[] = [];

  const flushBatch = async () => {
    if (opsInBatch === 0) return;
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/invoices`);
    }
    batch = writeBatch(db);
    opsInBatch = 0;
    onProgress?.(completed, samples.length);
  };

  for (let i = 0; i < samples.length; i++) {
    const sample = samples[i];
    const clientRec = resolvedClientsForSample[i];
    const invoiceId = createClientSideId('inv');
    const draftWithClient: InvoiceDraft = {
      ...sample.draft,
      clientId: clientRec.id,
    };
    const cleanHeader = sanitizeInvoiceFields(draftWithClient);
    const cleanItems = draftWithClient.items.map((item) =>
      sanitizeLineItem(item, cleanHeader.currency)
    );
    const decimals = CURRENCIES[cleanHeader.currency].decimals;
    const totals = calculateInvoiceTotals(
      cleanItems,
      cleanHeader.discountType,
      cleanHeader.discountValue,
      cleanHeader.taxRate,
      cleanHeader.taxAfterDiscount,
      cleanHeader.currency
    );

    const neededOps = 1 + cleanItems.length;
    if (opsInBatch > 0 && opsInBatch + neededOps > MAX_OPS_PER_BATCH) {
      await flushBatch();
    }

    const invoiceRef = doc(db, 'users', uid, 'invoices', invoiceId);
    batch.set(invoiceRef, {
      ownerId: uid,
      ...cleanHeader,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxAmount: totals.taxAmount,
      total: totals.total,
      itemCount: cleanItems.length,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    cleanItems.forEach((item, index) => {
      const itemRef = doc(db, 'users', uid, 'invoices', invoiceId, 'items', item.id);
      const amount = roundMoney(item.quantity * item.rate, decimals);
      batch.set(itemRef, {
        ownerId: uid,
        invoiceId,
        sortOrder: index,
        description: item.description,
        details: item.details,
        quantity: item.quantity,
        unit: item.unit,
        rate: item.rate,
        amount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    opsInBatch += neededOps;
    completed++;
    createdInvoices.push({
      id: invoiceId,
      ownerId: uid,
      ...cleanHeader,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxAmount: totals.taxAmount,
      total: totals.total,
      itemCount: cleanItems.length,
    });
  }

  await flushBatch();

  return {
    invoices: createdInvoices,
    clients: newClientsToCreate.map((e) => e.record),
  };
}
