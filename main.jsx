
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const HISTORY_KEY = "krushiBillHistory";
const NEXT_KEY = "krushiNextBillNo";

const emptyItem = () => ({
  name: "",
  company: "",
  batch: "",
  expiry: "",
  packing: "",
  qty: 1,
  rate: 0,
  gst: 18
});

const newBill = () => ({
  id: null,
  billNo: "SRK-" + String(
    Number(localStorage.getItem(NEXT_KEY) || 1)
  ).padStart(4, "0"),
  date: new Date().toISOString().slice(0, 10),
  customer: "",
  address: "",
  mobile: "",
  billType: "रोख",
  paid: 0,
  items: [emptyItem()]
});

const money = n => Number(n || 0).toFixed(2);

const calc = item => {
  const base = Number(item.qty || 0) * Number(item.rate || 0);
  const gst = base * Number(item.gst || 0) / 100;
  return { base, gst, total: base + gst };
};

function BillPage() {
  const [bill, setBill] = useState(newBill);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"));
    } catch {
      setHistory([]);
    }
  }, []);

  const total = bill.items.reduce(
    (a, item) => {
      const c = calc(item);
      a.subtotal += c.base;
      a.gst += c.gst;
      a.grand += c.total;
      return a;
    },
    { subtotal: 0, gst: 0, grand: 0 }
  );

  const balance = total.grand - Number(bill.paid || 0);

  function field(name, value) {
    setBill(prev => ({ ...prev, [name]: value }));
  }

  function itemField(index, name, value) {
    setBill(prev => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [name]: value } : item
      )
    }));
  }

  function addItem() {
    setBill(prev => ({
      ...prev,
      items: [...prev.items, emptyItem()]
    }));
  }

  function removeItem(index) {
    setBill(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  }

  function saveBill() {
    if (!bill.customer.trim()) {
      alert("ग्राहकाचे नाव भरा.");
      return;
    }

    const isNew = !bill.id;
    const record = {
      ...bill,
      id: bill.id || Date.now(),
      savedAt: new Date().toISOString()
    };

    const updated = [
      record,
      ...history.filter(x => x.id !== record.id)
    ];

    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    setHistory(updated);

    if (isNew) {
      const next = Number(localStorage.getItem(NEXT_KEY) || 1);
      localStorage.setItem(NEXT_KEY, String(next + 1));
    }

    setBill(record);
    alert("बिल सेव झाले!");
  }

  function openBill(saved) {
    setBill({
      ...saved,
      items: saved.items || [emptyItem()]
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startNew() {
    setBill(newBill());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteBill(id) {
    if (!window.confirm("हे बिल कायमचे Delete करायचे का?")) return;
    const updated = history.filter(x => x.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    setHistory(updated);
    if (bill.id === id) startNew();
  }

  function printBill() {
    window.print();
  }

  return (
    <div className="app">
      <header className="topbar no-print">
        <div className="brand-mark">🌱</div>
        <div>
          <h1>श्रीराम कृषी विकास केंद्र</h1>
          <p>Billing Management System</p>
        </div>
      </header>

      <main className="content">
        <section className="panel no-print">
          <h2>बिल माहिती भरा</h2>

          <div className="form-grid">
            <label>
              बिल नंबर
              <input value={bill.billNo} readOnly />
            </label>

            <label>
              तारीख
              <input
                type="date"
                value={bill.date}
                onChange={e => field("date", e.target.value)}
              />
            </label>

            <label>
              ग्राहकाचे नाव *
              <input
                value={bill.customer}
                onChange={e => field("customer", e.target.value)}
                placeholder="ग्राहकाचे नाव"
              />
            </label>

            <label>
              मोबाईल नंबर
              <input
                value={bill.mobile}
                onChange={e => field("mobile", e.target.value)}
                placeholder="मोबाईल नंबर"
              />
            </label>

            <label className="wide">
              पत्ता
              <input
                value={bill.address}
                onChange={e => field("address", e.target.value)}
                placeholder="ग्राहकाचा पत्ता"
              />
            </label>

            <label>
              बिल प्रकार
              <select
                value={bill.billType}
                onChange={e => field("billType", e.target.value)}
              >
                <option value="रोख">रोख</option>
                <option value="उधार">उधार</option>
              </select>
            </label>
          </div>

          <h2>औषधांची माहिती</h2>

          <div className="table-wrap">
            <table className="edit-table">
              <thead>
                <tr>
                  <th>औषधाचे नाव</th>
                  <th>कंपनी</th>
                  <th>बॅच</th>
                  <th>Expiry</th>
                  <th>पॅकिंग</th>
                  <th>नग</th>
                  <th>दर</th>
                  <th>GST %</th>
                  <th>काढा</th>
                </tr>
              </thead>
              <tbody>
                {bill.items.map((item, i) => (
                  <tr key={i}>
                    <td>
                      <input
                        value={item.name}
                        onChange={e => itemField(i, "name", e.target.value)}
                        placeholder="औषध"
                      />
                    </td>
                    <td>
                      <input
                        value={item.company}
                        onChange={e => itemField(i, "company", e.target.value)}
                        placeholder="कंपनी"
                      />
                    </td>
                    <td>
                      <input
                        value={item.batch}
                        onChange={e => itemField(i, "batch", e.target.value)}
                        placeholder="बॅच"
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        value={item.expiry}
                        onChange={e => itemField(i, "expiry", e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        value={item.packing}
                        onChange={e => itemField(i, "packing", e.target.value)}
                        placeholder="पॅकिंग"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        value={item.qty}
                        onChange={e => itemField(i, "qty", e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        value={item.rate}
                        onChange={e => itemField(i, "rate", e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        value={item.gst}
                        onChange={e => itemField(i, "gst", e.target.value)}
                      />
                    </td>
                    <td>
                      <button
                        className="remove"
                        onClick={() => removeItem(i)}
                        disabled={bill.items.length === 1}
                      >
                        X
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="actions">
            <button className="secondary" onClick={addItem}>
              + औषध जोडा
            </button>
            <button className="primary" onClick={saveBill}>
              बिल सेव करा
            </button>
            <button className="secondary" onClick={startNew}>
              नवीन बिल
            </button>
            <button className="primary" onClick={printBill}>
              Original Print
            </button>
          </div>

          <label className="paid-field">
            जमा रक्कम
            <input
              type="number"
              min="0"
              value={bill.paid}
              onChange={e => field("paid", e.target.value)}
            />
          </label>
        </section>

        <section className="invoice">
          <div className="invoice-head">
            <div className="photo-heading">
              <div className="photo-placeholder">श्रीराम<br />फोटो</div>

              <div className="shop-heading">
                <h1>श्रीराम कृषी विकास केंद्र</h1>
                <div className="shopline">
                  श्री मुरुडेश्वर देवस्थान शॉपींग सेंटर,
                  गाळा क्र. २४०, मुरुड ता. जि. लातूर
                </div>
                <div className="tagline">
                  उत्कृष्ट बियाणे, रासायनिक खते व कीटकनाशक औषधांचे विक्रेते
                </div>
                <div className="licence">
                  GSTIN: 27AWQPM2968K1ZO<br />
                  Pesticide Lic. No.: LCID1120220491LTR<br />
                  लातूर न्यायालय अंतर्गत | मो. 9763593013<br />
                  प्रो. प्रा. सुधाकर मुळे
                </div>
              </div>

              <div className="photo-placeholder">माऊली महाराज<br />फोटो</div>
            </div>
          </div>

          <div className="bill-title">
            कीटकनाशक विक्री {bill.billType} पावती — TAX INVOICE
          </div>

          <div className="bill-meta">
            <span>बिल नं.: {bill.billNo}</span>
            <span>दिनांक: {bill.date}</span>
          </div>

          <div className="customer-box">
            <strong>ग्राहकाचे नाव:</strong> {bill.customer || "________________"}<br />
            <strong>पत्ता:</strong> {bill.address || "________________"}<br />
            <strong>मोबाईल:</strong> {bill.mobile || "________________"}
          </div>

          <table className="bill-table">
            <thead>
              <tr>
                <th>अ.क्र.</th>
                <th>औषधाचे नाव</th>
                <th>कंपनी</th>
                <th>बॅच/लॉट नं.</th>
                <th>अंतिम तारीख</th>
                <th>पॅकिंग</th>
                <th>नग</th>
                <th>दर</th>
                <th>रक्कम</th>
                <th>GST</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, i) => {
                const c = calc(item);
                return (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{item.name || "—"}</td>
                    <td>{item.company || "—"}</td>
                    <td>{item.batch || "—"}</td>
                    <td>{item.expiry || "—"}</td>
                    <td>{item.packing || "—"}</td>
                    <td>{item.qty}</td>
                    <td>{money(item.rate)}</td>
                    <td>{money(c.base)}</td>
                    <td>{money(c.gst)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="summary">
            <div>
              <span>एकूण रक्कम</span>
              <strong>₹ {money(total.subtotal)}</strong>
            </div>
            <div>
              <span>एकूण GST</span>
              <strong>₹ {money(total.gst)}</strong>
            </div>
            <div className="grand">
              <span>एकूण बिल</span>
              <strong>₹ {money(total.grand)}</strong>
            </div>
            <div>
              <span>जमा रक्कम</span>
              <strong>₹ {money(bill.paid)}</strong>
            </div>
            <div className="balance">
              <span>बाकी रक्कम</span>
              <strong>₹ {money(balance)}</strong>
            </div>
          </div>

          <div className="terms">
            <strong>अटी व शर्ती:</strong><br />
            १) या बिलातील सर्व माल विषारी असून फक्त शेती उपयोगासाठीच आहे.<br />
            २) एकदा विकलेला माल परत किंवा बदलून मिळणार नाही.<br />
            ३) बिलामधील नमूद केलेली कीटकनाशके माझ्या मर्जीने मी घेतली आहेत.
            फवारणी करताना घ्यावयाच्या संपूर्ण दक्षतेबाबत मला माहिती दिलेली
            असून पुढील जबाबदारी माझी राहील. याकरिता सही करीत आहे.
          </div>

          <div className="bill-footer">
            <div className="buyer-sign">
              <div className="sign-line"></div>
              ग्राहकाची सही / अंगठा
            </div>
            <div className="signature">
              <div className="sign-line"></div>
              विक्रेत्याची सही
            </div>
          </div>

          <div className="thanks">धन्यवाद! पुन्हा भेट द्या.</div>
        </section>

        <section className="panel no-print">
          <h2>जुनी बिलं — Bill History</h2>

          {history.length === 0 ? (
            <p>अजून कोणतेही बिल सेव केलेले नाही.</p>
          ) : (
            history.map(saved => (
              <div className="history-row" key={saved.id}>
                <div>
                  <strong>{saved.billNo}</strong><br />
                  {saved.customer} | {saved.date}
                </div>
                <div className="actions">
                  <button
                    className="primary"
                    onClick={() => openBill(saved)}
                  >
                    उघडा
                  </button>
                  <button
                    className="remove"
                    onClick={() => deleteBill(saved.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<BillPage />);
                    
