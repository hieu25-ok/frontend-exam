import { fixtures } from '../../data/fixtures.js';
function createStore(type) {
 let state = structuredClone(fixtures(type));
 const sessions = new Map();
 const copy = value => value === undefined ? undefined : structuredClone(value);
 return {
  getSession: token => copy(sessions.get(token)),
  setSession: (token, session) => sessions.set(token,copy(session)),
  deleteSession: token => sessions.delete(token),
  listItems: () => copy(state.items),
  findItem: id => copy(state.items.find(item => item.id === id)),
  listRecords: () => copy(state.records),
  findRecord: id => copy(state.records.find(record => record.id === id)),
  // Synchronous copy-on-write unit of work. Failed operations do not mutate stored state.
  transact(operation) {
   const next=structuredClone(state);
   const working={
    listItems: () => next.items,
    findItem: id => next.items.find(item => item.id === id),
    listRecords: () => next.records,
    findRecord: id => next.records.find(record => record.id === id),
    addRecord: record => next.records.push(record)
   };
   const result=operation(working);
   state=next;
   return copy(result);
  }
 };
}
export { createStore };
