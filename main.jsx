import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const products = [
  { name: "DAP खत", rate: 1400, gst: 5 },
  { name: "Urea", rate: 300, gst: 5 },
  { name: "Cotton Seeds", rate: 850, gst: 5 },
  { name: "Neem Pesticide", rate: 650, gst: 18 },
  { name: "Soybean Seeds", rate: 900, gst: 5 },
];

function BillPage() {
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paid, setPaid] = useState("");
  const [billNo, setBillNo] = useState(() => Number(localStorage.getItem("krushiNextBillNo") || 180));
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("krushiBillHistory") || "[]"); }
    catch { return []; }
  });
  const [activeBillId, setActiveBillId] = useState(null);
  const [rows, setRows] = useState([{ product: products[0].name, qty: 1 }]);

  const selectedProduct = (name) => products.find((p) => p.name === name) || products[0];
  const subtotal = rows.reduce((sum, row) => sum + selectedProduct(row.product).rate * Number(row.qty || 0), 0);
  const gstTotal = rows.reduce((sum, row) => {
    const p = selectedProduct(row.product);
    return sum + p.rate * Number(row.qty || 0) * p.gst / 100;
  }, 0);
  const total = subtotal + gstTotal;
  const balance = Math.max(total - Number(paid || 0), 0);

  const addRow = () => setRows([...rows, { product: products[0].name, qty: 1 }]);
  const updateRow = (index, field, value) => setRows(rows.map((r, i) => i === index ? { ...r, [field]: value } : r));
  const removeRow = (index) => setRows(rows.filter((_, i) => i !== index));

  const saveBill = () => {
    if (!customer.trim()) { alert("कृपया ग्राहकाचे नाव टाका."); return; }
    const saved = { id: activeBillId || `${Date.now()}`, billNo, date: new Date().toLocaleDateString("mr-IN"), customer, phone, address, paid, rows, subtotal, gstTotal, total, balance };
    const next = activeBillId ? history.map((b) => b.id === activeBillId ? saved : b) : [saved, ...history];
    setHistory(next);
    localStorage.setItem("krushiBillHistory", JSON.stringify(next));
    if (!activeBillId) {
      const nextNo = billNo + 1;
      setBillNo(nextNo);
      localStorage.setItem("krushiNextBillNo", String(nextNo));
    }
    setActiveBillId(saved.id);
    alert("बिल History मध्ये Save झाले.");
  };

  const openSavedBill = (bill) => {
    setCustomer(bill.customer || ""); setPhone(bill.phone || ""); setAddress(bill.address || "");
    setPaid(bill.paid || ""); setRows(bill.rows || []); setBillNo(bill.billNo); setActiveBillId(bill.id);
  };

  const newBill = () => {
    setCustomer(""); setPhone(""); setAddress(""); setPaid("");
    setRows([{ product: products[0].name, qty: 1 }]); setActiveBillId(null);
    setBillNo(Number(localStorage.getItem("krushiNextBillNo") || 180));
  };

  return (
    <div className="app">
      <header className="topbar no-print">
        <div className="brand-mark">🌱</div>
        <div><h1>श्रीराम कृषी विकास केंद्र</h1><p>Admin Dashboard</p></div>
      </header>
      <main className="content">
        <section className="panel no-print">
          <h2>🧾 नवीन बिल तयार करा</h2>
          <div className="form-grid">
            <label>ग्राहकाचे नाव<input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="ग्राहकाचे नाव" /></label>
            <label>मोबाईल नंबर<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="मोबाईल नंबर" inputMode="tel" /></label>
            <label className="wide">पत्ता<input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="ग्राहकाचा पत्ता" /></label>
          </div>
          <div className="table-wrap">
            <table className="edit-table">
              <thead><tr><th>उत्पादन</th><th>Qty</th><th>दर (₹)</th><th>GST</th><th>रक्कम</th><th></th></tr></thead>
              <tbody>
                {rows.map((row, i) => {
                  const p = selectedProduct(row.product);
                  const amount = p.rate * Number(row.qty || 0);
                  return <tr key={i}>
                    <td><select value={row.product} onChange={(e) => updateRow(i, "product", e.target.value)}>{products.map((x) => <option key={x.name}>{x.name}</option>)}</select></td>
                    <td><input className="qty" type="number" min="1" value={row.qty} onChange={(e) => updateRow(i, "qty", e.target.value)} /></td>
                    <td>₹{p.rate.toFixed(2)}</td><td>{p.gst}%</td><td>₹{(amount + amount*p.gst/100).toFixed(2)}</td>
                    <td><button className="remove" onClick={() => removeRow(i)}>✕</button></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
          <button className="secondary" onClick={addRow}>＋ आणखी माल जोडा</button>
          <label className="paid-field">भरलेली रक्कम (₹)<input type="number" min="0" value={paid} onChange={(e) => setPaid(e.target.value)} placeholder="0" /></label>
          <div className="actions">
            <button className="secondary" onClick={saveBill}>💾 बिल Save करा</button>
            <button className="primary" onClick={() => window.print()}>🖨️ Original Print करा</button>
            <button className="secondary" onClick={newBill}>＋ नवीन बिल</button>
          </div>
        </section>
        <section className="panel no-print">
          <h2>📚 जुनी बिलं (Bill History)</h2>
          {history.length === 0 ? <p>अजून कोणतेही बिल Save केलेले नाही.</p> :
            <div className="history-list">{history.map((bill) => (
              <div className="history-row" key={bill.id}>
                <div><strong>बिल नं. {bill.billNo}</strong> — {bill.customer}<br/><small>{bill.date} · ₹{Number(bill.total || 0).toFixed(2)}</small></div>
                <button className="secondary" onClick={() => openSavedBill(bill)}>बिल उघडा</button>
              </div>
            ))}</div>}
        </section>

        <div className="print-sheet">
        <section className="invoice invoice-copy original-copy" id="print-bill">
          <div className="invoice-head">
            <div className="photo-heading">
              <div className="photo-placeholder"><span>श्रीराम<br/>फोटो</span></div>
              <div className="shop-heading">
                <h1>श्रीराम कृषी विकास केंद्र</h1>
                <p className="shopline">श्री मुरुडेश्वर देवस्थान शॉपिंग सेंटर, गाळा क्र. २४०,<br/>मुरुड, ता. जि. लातूर</p>
                <p className="tagline">उत्कृष्ट बियाणे, रासायनिक खते व कीटकनाशक औषधांचे विक्रेते</p>
                <p className="licence">प्रो. प्रा. सुधाकर मुळे<br/>GSTIN: 27AWQPM2968K1ZO<br/>Pesticide Lic.No.: LCID1120220491LTR<br/>मो. 9763593013</p>
              </div>
              <div className="photo-placeholder"><span>चाकेवाडी<br/>मौली महाराज<br/>फोटो</span></div>
            </div>
          </div>
          <h2 className="bill-title">किटकनाशक विक्री रोख / उधार पावती — TAX INVOICE <small>(ORIGINAL)</small></h2>
          <div className="bill-meta"><span>दिनांक: {new Date().toLocaleDateString("mr-IN")}</span><span>पावती नं.: {billNo}</span></div>
          <div className="customer-box">
            <strong>खरेदीदाराचे नाव व पत्ता:</strong> {customer || "________________________"}<br/>
            <strong>मोबाईल:</strong> {phone || "________________________"}<br/>
            <strong>पत्ता:</strong> {address || "________________________"}
          </div>
          <table className="bill-table">
            <thead><tr><th>अ.क्र.</th><th>औषधाचे नाव</th><th>कंपनी</th><th>बॅच/लॉट</th><th>अंतिम तारीख</th><th>पॅकिंग</th><th>नग</th><th>दर ₹</th><th>GST</th><th>रुपये ₹</th></tr></thead>
            <tbody>{rows.map((row, i) => {
              const p = selectedProduct(row.product), amount = p.rate * Number(row.qty || 0);
              return <tr key={i}><td>{i+1}</td><td>{row.product}</td><td>—</td><td>—</td><td>—</td><td>—</td><td>{row.qty}</td><td>{p.rate.toFixed(2)}</td><td>{p.gst}%</td><td>{(amount + amount*p.gst/100).toFixed(2)}</td></tr>;
            })}</tbody>
          </table>
          <div className="summary">
            <div><span>एकूण मालाची रक्कम</span><strong>₹ {subtotal.toFixed(2)}</strong></div>
            <div><span>GST</span><strong>₹ {gstTotal.toFixed(2)}</strong></div>
            <div className="grand"><span>एकूण बिल</span><strong>₹ {total.toFixed(2)}</strong></div>
            <div><span>भरलेली रक्कम</span><strong>₹ {Number(paid || 0).toFixed(2)}</strong></div>
            <div className="balance"><span>बाकी रक्कम</span><strong>₹ {balance.toFixed(2)}</strong></div>
          </div>
          <div className="terms">
            <strong>अटी व सूचना:</strong><br/>
            १) या बिलातील सर्व माल विषारी असून फक्त शेती उपयोगासाठीच आहे.<br/>
            २) एकदा विकलेला माल परत किंवा बदलून मिळणार नाही.<br/>
            ३) बिलामधील नमूद केलेली कीटकनाशके माझ्या मर्जीने मी घेतली आहेत. फवारणी करताना घ्यावयाच्या संपूर्ण दक्षतेबाबत मला माहिती दिलेली असून पुढील जबाबदारी माझी राहील. याकरिता सही करीत आहे.
          </div>
          <div className="bill-footer">
            <div className="buyer-sign"><strong>खरेदीदाराची सही / अंगठा</strong><div className="sign-line"></div></div>
            <div className="signature"><span>विक्रेत्याची सही</span><div className="sign-line"></div><strong>श्रीराम कृषी विकास केंद्र</strong></div>
          </div>
          <div className="thanks">धन्यवाद!</div>
        </section>
        </div>
      </main>
    </div>
  );
}

function App() {
  return <BillPage />;
}

createRoot(document.getElementById("root")).render(<App />);
