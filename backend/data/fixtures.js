const now = () => new Date().toISOString();
function fixtures(type) {
 const all = {
  loans:{items:[{id:'i1',name:'Projector',description:'Portable projector',total:1},{id:'i2',name:'Laptop',description:'Laptop',total:3}],records:[{id:'v1',itemId:'i2',ownerId:'viewer',status:'active',createdAt:now()}]},
  approvals:{items:[],records:[{id:'v1',ownerId:'viewer',title:'Office supplies',description:'Paper',status:'pending',createdAt:now(),decision:null},{id:'a1',ownerId:'alice',title:'Monitor',description:'New monitor',status:'pending',createdAt:now(),decision:null}]},
  issues:{items:[],records:[{id:'v1',ownerId:'viewer',title:'Broken lamp',description:'Does not turn on',location:'Room 2',status:'open',createdAt:now(),notes:[]},{id:'a1',ownerId:'alice',title:'Printer',description:'Paper jam',location:'Room 1',status:'open',createdAt:now(),notes:[]}]},
  orders:{items:[{id:'i1',name:'Notebook',price:4500,stock:2},{id:'i2',name:'Pen',price:1200,stock:10}],records:[{id:'v1',ownerId:'viewer',itemId:'i2',quantity:1,unitPrice:1200,status:'created',createdAt:now()}]}
 };
 return all[type];
}
export { fixtures };
