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
          <div className="actions"><button className="primary" onClick={() => window.print()}>🖨️ बिल Print करा / PDF</button></div>
        </section>

        <section className="invoice" id="print-bill">
          <div className="invoice-head">
            <div className="leaf">🌿</div>
            <h1>श्रीराम कृषी विकास केंद्र</h1>
            <p className="tagline">शेतीच्या साथ... प्रगतीची वाट...</p>
            <p className="shopline">खते • बियाणे • कीटकनाशके • शेतीपूरक साहित्य</p>
          </div>
          <h2 className="bill-title">ग्राहक बिल</h2>
          <div className="bill-meta"><span>दिनांक: {new Date().toLocaleDateString("mr-IN")}</span><span>बिल क्रमांक: {Date.now().toString().slice(-6)}</span></div>
          <div className="customer-box">
            <strong>ग्राहक:</strong> {customer || "________________________"}<br/>
            <strong>मोबाईल:</strong> {phone || "________________________"}<br/>
            <strong>पत्ता:</strong> {address || "________________________"}
          </div>
          <table className="bill-table">
            <thead><tr><th>अ.क्र.</th><th>उत्पादनाचे नाव</th><th>Qty</th><th>दर ₹</th><th>GST</th><th>रक्कम ₹</th></tr></thead>
            <tbody>{rows.map((row, i) => {
              const p = selectedProduct(row.product), amount = p.rate * Number(row.qty || 0);
              return <tr key={i}><td>{i+1}</td><td>{row.product}</td><td>{row.qty}</td><td>{p.rate.toFixed(2)}</td><td>{p.gst}%</td><td>{(amount + amount*p.gst/100).toFixed(2)}</td></tr>;
            })}</tbody>
          </table>
          <div className="summary">
            <div><span>एकूण मालाची रक्कम</span><strong>₹ {subtotal.toFixed(2)}</strong></div>
            <div><span>GST</span><strong>₹ {gstTotal.toFixed(2)}</strong></div>
            <div className="grand"><span>एकूण बिल</span><strong>₹ {total.toFixed(2)}</strong></div>
            <div><span>भरलेली रक्कम</span><strong>₹ {Number(paid || 0).toFixed(2)}</strong></div>
            <div className="balance"><span>बाकी रक्कम</span><strong>₹ {balance.toFixed(2)}</strong></div>
          </div>
          <div className="bill-footer">
            <div className="message">शेतकरी समृद्धीची,<br/>शेतकरी सुखीचा शुभेच्छा!</div>
            <div className="signature"><span>आपला विश्वासू</span><div className="sign-line"></div><strong>श्रीराम कृषी विकास केंद्र</strong></div>
          </div>
          <div className="thanks">धन्यवाद! पुन्हा भेट द्या!</div>
          <p className="footer-note">शेतीसाठी आधुनिक तंत्रज्ञान, उत्तम दर्जा आणि योग्य दर!</p>
        </section>
      </main>
    </div>
  );
}

function App() {
  return <BillPage />;
}

createRoot(document.getElementById("root")).render(<App />);

