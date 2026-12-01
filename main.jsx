
import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {
 LayoutDashboard, Receipt, Boxes, Package, Users, Wallet,
 BarChart3, CalendarClock, Settings, Database, Menu, Search,
 Bell, Plus, ArrowUpRight, IndianRupee, ShoppingCart,
 AlertTriangle, Sprout, ChevronRight, X
} from 'lucide-react';
import './style.css';

const menus = [
 ['Dashboard',LayoutDashboard],['New Bill',Receipt],
 ['Stock',Boxes],['Products',Package],['Customers',Users],
 ['Udhari',Wallet],['Payments',IndianRupee],
 ['Reports',BarChart3],['Expiry Alerts',CalendarClock],
 ['Settings',Settings],['Backup',Database]
];

const initialItems=[
 {name:'आजची विक्री',value:'₹ 12,450',note:'आजची विक्री',icon:IndianRupee,tone:'green'},
 {name:'आजची बिले',value:'18',note:'आज तयार केलेली',icon:Receipt,tone:'yellow'},
 {name:'एकूण उधारी',value:'₹ 32,800',note:'ग्राहकांकडून बाकी',icon:Wallet,tone:'orange'},
 {name:'Low Stock',value:'7 Products',note:'Stock पुन्हा भरा',icon:AlertTriangle,tone:'red'}
];

const inventory=[
 ['DAP खत','IFFCO','12 Bags','Low'],
 ['Cotton Seeds','Mahyco','24 Packets','Good'],
 ['Neem Pesticide','BioCare','5 Bottles','Low'],
 ['Urea','IFFCO','32 Bags','Good'],
 ['Soybean Seeds','VNR','8 Packets','Low']
];

function NewBill(){
 const [customer,setCustomer]=useState('');
 const [phone,setPhone]=useState('');
 const [items,setItems]=useState([{name:'',qty:1,rate:0}]);

 const products=[
  {name:'DAP खत',rate:1400},
  {name:'Urea',rate:300},
  {name:'Cotton Seeds',rate:850},
  {name:'Neem Pesticide',rate:450},
  {name:'Soybean Seeds',rate:1200}
 ];

 const update=(i,key,value)=>{
  setItems(old=>old.map((item,index)=>
   index===i?{...item,[key]:value}:item
  ));
 };

 const addItem=()=>{
  setItems(old=>[...old,{name:'',qty:1,rate:0}]);
 };

 const removeItem=(i)=>{
  setItems(old=>old.filter((_,index)=>index!==i));
 };

 const total=items.reduce(
  (sum,item)=>sum+(Number(item.qty)||0)*(Number(item.rate)||0),0
 );

 const saveBill=()=>{
  if(!customer.trim()){
   alert('ग्राहकाचे नाव टाका');
   return;
  }
  if(items.some(item=>!item.name)){
   alert('सर्व Product निवडा');
   return;
  }

  const bill={
   id:Date.now(),
   customer,
   phone,
   items,
   total,
   date:new Date().toLocaleString('mr-IN')
  };

  const oldBills=JSON.parse(localStorage.getItem('krushiBills')||'[]');
  localStorage.setItem('krushiBills',JSON.stringify([...oldBills,bill]));
  alert('बिल Save झाले!');
 };

 return <section className="content">
  <div className="panel" style={{padding:20}}>
   <h1>नवीन ग्राहक बिल</h1>

   <label>ग्राहकाचे नाव</label>
   <input value={customer}
    onChange={e=>setCustomer(e.target.value)}
    placeholder="ग्राहकाचे नाव"/>

   <label>मोबाईल नंबर</label>
   <input value={phone}
    onChange={e=>setPhone(e.target.value)}
    placeholder="मोबाईल नंबर"/>

   <h2>Products</h2>

   {items.map((item,i)=><div key={i}
    style={{border:'1px solid #ddd',padding:12,marginBottom:12,borderRadius:12}}>

    <label>Product</label>
    <select value={item.name}
     onChange={e=>{
      const p=products.find(x=>x.name===e.target.value);
      update(i,'name',e.target.value);
      update(i,'rate',p?p.rate:0);
     }}>
     <option value="">Product निवडा</option>
     {products.map(p=>
      <option key={p.name} value={p.name}>{p.name}</option>
     )}
    </select>

    <label>Quantity</label>
    <input type="number" min="1" value={item.qty}
     onChange={e=>update(i,'qty',e.target.value)}/>

    <label>Rate ₹</label>
    <input type="number" min="0" value={item.rate}
     onChange={e=>update(i,'rate',e.target.value)}/>

    <p><b>Total: ₹{item.qty*item.rate}</b></p>

    {items.length>1&&
     <button onClick={()=>removeItem(i)}>Remove</button>}
   </div>)}

   <button onClick={addItem}>+ Product Add</button>

   <h2>एकूण बिल: ₹{total}</h2>

   <button onClick={saveBill}>बिल Save करा</button>
   <button onClick={()=>window.print()}>Print Bill</button>
  </div>
 </section>;
}

function App(){
 const [active,setActive]=useState('Dashboard');
 const [drawer,setDrawer]=useState(false);
 const [search,setSearch]=useState('');

 const change=(name)=>{
  setActive(name);
  setDrawer(false);
 };

 return <div className="app">

  <aside className={`sidebar ${drawer?'open':''}`}>
   <div className="brand">
    <div className="logo"><Sprout size={28}/></div>
    <div><b>श्रीराम कृषी</b><small>विकास केंद्र</small></div>
    <button className="close" onClick={()=>setDrawer(false)}><X/></button>
   </div>

   <div className="shop-label">MAIN MENU</div>

   <nav>
    {menus.map(([name,Icon])=>
     <button key={name}
      className={`nav ${active===name?'active':''}`}
      onClick={()=>change(name)}>
      <Icon size={19}/>
      <span>{name}</span>
      {name==='Expiry Alerts'&&<em>3</em>}
     </button>
    )}
   </nav>

   <div className="side-footer">
    <div className="avatar">SM</div>
    <div><b>Admin</b><small>Shop Owner</small></div>
    <Settings size={17} className="footgear"/>
   </div>
  </aside>

  {drawer&&<div className="overlay" onClick={()=>setDrawer(false)}/>}

  <main className="main">

   <header className="topbar">
    <button className="hamb" onClick={()=>setDrawer(true)}><Menu/></button>
    <div className="crumb">
     श्रीराम कृषी विकास केंद्र <ChevronRight size={15}/>
     <strong>{active}</strong>
    </div>
    <div className="top-actions">
     <label className="search">
      <Search size={17}/>
      <input value={search}
       onChange={e=>setSearch(e.target.value)}
       placeholder="Search..."/>
     </label>
     <button className="icon-btn bell"><Bell size={19}/><i/></button>
     <div className="profile">
      <div className="avatar">SM</div>
      <div><b>Admin</b><small>Administrator</small></div>
     </div>
    </div>
   </header>

   {active==='Dashboard'?
   <section className="content">

    <div className="welcome">
     <div>
      <h1>नमस्कार, Admin 👋</h1>
      <p>आजच्या दुकानाचा आढावा येथे पहा.</p>
     </div>
     <button className="primary" onClick={()=>change('New Bill')}>
      <Plus size={18}/> नवीन बिल
     </button>
    </div>

    <div className="cards">
     {initialItems.map(({name,value,note,icon:Icon,tone})=>
      <article className="stat" key={name}>
       <div className={`stat-icon ${tone}`}><Icon size={22}/></div>
       <div className="stat-title">{name}</div>
       <div className="stat-value">{value}</div>
       <div className="stat-note">{note}</div>
      </article>
     )}
    </div>

    <div className="grid-panels">

     <article className="panel sales">
      <div className="panel-head">
       <div><h2>विक्रीचा आढावा</h2><p>साप्ताहिक विक्री</p></div>
       <select aria-label="Period">
        <option>या आठवड्यात</option>
        <option>या महिन्यात</option>
       </select>
      </div>

      <div className="chart">
       <div className="ylabels">
        <span>₹20k</span><span>₹15k</span>
        <span>₹10k</span><span>₹5k</span><span>₹0</span>
       </div>
       <div className="bars">
        {[['सोम',55],['मंगळ',75],['बुध',42],['गुरु',86],['शुक्र',68],['शनि',94],['रवि',36]].map(([day,height])=>
         <div className="bar-wrap" key={day}>
          <div className="bar" style={{height:`${height}%`}}/>
          <small>{day}</small>
         </div>
        )}
       </div>
      </div>
     </article>

     <article className="panel">
      <div className="panel-head">
       <div><h2>Quick Actions</h2><p>सामान्य कामे</p></div>
      </div>
      <div className="quick">
       <button onClick={()=>change('New Bill')}><Receipt/><span>नवीन बिल</span><ChevronRight/></button>
       <button onClick={()=>change('Products')}><Package/><span>Product Add</span><ChevronRight/></button>
       <button onClick={()=>change('Customers')}><Users/><span>ग्राहक Add</span><ChevronRight/></button>
       <button onClick={()=>change('Payments')}><Wallet/><span>Payment नोंद</span><ChevronRight/></button>
      </div>
     </article>

    </div>

    <article className="panel stock-panel">
     <div className="panel-head">
      <div><h2>Stock Overview</h2><p>उपलब्ध मालाचा आढावा</p></div>
      <button className="text-btn" onClick={()=>change('Stock')}>
       सर्व Stock पहा <ArrowUpRight size={16}/>
      </button>
     </div>

     <div className="table-scroll">
      <table>
       <thead><tr><th>Product</th><th>Company</th><th>Stock</th><th>Status</th></tr></thead>
       <tbody>
        {inventory.filter(row=>row.join(' ').toLowerCase().includes(search.toLowerCase())).map((r,i)=>
         <tr key={i}>
          <td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td>
          <td><span className={`pill ${r[3]==='Low'?'low':'good'}`}>
           {r[3]==='Low'?'Low Stock':'Available'}
          </span></td>
         </tr>
        )}
       </tbody>
      </table>
     </div>
    </article>

    <div className="bottom-cards">
     <article className="panel notice">
      <AlertTriangle/>
      <div><b>Expiry Alerts</b><p>3 वस्तूंची expiry तपासण्याची गरज आहे.</p></div>
      <button onClick={()=>change('Expiry Alerts')}>पहा <ChevronRight/></button>
     </article>
     <article className="panel notice">
      <Wallet/>
      <div><b>उधारीचे खाते</b><p>ग्राहकांची बाकी व खातेवही तपासा.</p></div>
      <button onClick={()=>change('Udhari')}>पहा <ChevronRight/></button>
     </article>
    </div>

   </section>

   :active==='New Bill'?<NewBill/>

   :<section className="content other">
    <div className="welcome">
     <div><h1>{active}</h1><p>{active} विभागाचे व्यवस्थापन येथे करा.</p></div>
     <button className="primary" onClick={()=>alert(`${active} module पुढील टप्प्यात जोडला जाईल.`)}>
      <Plus/> Add New
     </button>
    </div>
    <div className="panel placeholder">
     <div className="stat-icon green"><LayoutDashboard/></div>
     <h2>{active} Module</h2>
     <p>Step 1 मध्ये Dashboard आणि Menu Navigation तयार आहे.</p>
     <p>या विभागाचे पूर्ण कार्य पुढील टप्प्यात जोडले जाईल.</p>
     <button className="primary" onClick={()=>change('Dashboard')}>Dashboard वर परत</button>
    </div>
   </section>}

   <footer>© 2026 श्रीराम कृषी विकास केंद्र • Dashboard Preview</footer>
  </main>
 </div>;
}

createRoot(document.getElementById('root')).render(<App/>);

