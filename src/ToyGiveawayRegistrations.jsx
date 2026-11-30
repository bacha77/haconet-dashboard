import React, { useState, useEffect } from 'react';
import { Gift, Search, Calendar, CheckCircle2, Clock, MapPin, Phone, User, Users, RefreshCw, Filter, FileText, Check, AlertCircle } from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBGB18yaPV0mLp_F7IpIF39anH955DltdY",
  authDomain: "ohio-creole-interpreters.firebaseapp.com",
  projectId: "ohio-creole-interpreters",
  storageBucket: "ohio-creole-interpreters.firebasestorage.app",
  messagingSenderId: "327846904070",
  appId: "1:327846904070:web:b1246fa2dec5c39e109e87"
};

let toyDb = null;
try {
  const app = getApps().find(a => a.name === 'toyApp') || initializeApp(firebaseConfig, 'toyApp');
  toyDb = getFirestore(app);
} catch (e) {
  console.warn('Toy Firestore init:', e);
}

export default function ToyGiveawayRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  useEffect(() => {
    if (!toyDb) {
      setLoading(false);
      return;
    }
    const unsub = onSnapshot(collection(toyDb, 'haconet_registrations'), (snapshot) => {
      const list = [];
      snapshot.forEach(doc => {
        list.push({ ...doc.data(), docId: doc.id });
      });
      // Sort newest first
      list.sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
      setRegistrations(list);
      setLoading(false);
    }, (err) => {
      console.warn('Toy registrations error:', err);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const toggleStatus = async (item) => {
    if (!toyDb) return;
    const newStatus = item.status === 'Picked Up' ? 'Ready for Prep' : 'Picked Up';
    try {
      await updateDoc(doc(toyDb, 'haconet_registrations', item.id || item.docId), {
        status: newStatus
      });
    } catch (e) {
      console.error('Update status error:', e);
    }
  };

  const toggleIdVerified = async (item) => {
    if (!toyDb) return;
    try {
      await updateDoc(doc(toyDb, 'haconet_registrations', item.id || item.docId), {
        idVerified: !item.idVerified
      });
    } catch (e) {
      console.error('Update ID error:', e);
    }
  };

  // Stats calculation
  const totalFamilies = registrations.length;
  let totalKids = 0;
  let completedKids = 0;
  let count0_3 = 0;
  let count4_6 = 0;
  let count7_8 = 0;
  let count9_11 = 0;
  let count12_plus = 0;

  registrations.forEach(r => {
    const kList = r.children || [];
    totalKids += kList.length;
    if (r.status === 'Picked Up') completedKids += kList.length;

    kList.forEach(c => {
      const cat = c.category || '';
      if (cat.includes('Newborn')) count0_3++;
      else if (cat.includes('4 to 6')) count4_6++;
      else if (cat.includes('7 to 8')) count7_8++;
      else if (cat.includes('9 to 11')) count9_11++;
      else if (cat.includes('12')) count12_plus++;
    });
  });

  // Filter list
  const filtered = registrations.filter(item => {
    const matchesDate = (selectedDate === 'ALL') || (item.pickupDate === selectedDate);
    const matchesStatus = (selectedStatus === 'ALL') || (item.status === selectedStatus);
    let matchesSearch = true;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const kidsStr = (item.children || []).map(c => c.name).join(' ');
      const text = `${item.id} ${item.parentName} ${item.phone} ${item.email || ''} ${kidsStr}`.toLowerCase();
      matchesSearch = text.includes(term);
    }
    return matchesDate && matchesStatus && matchesSearch;
  });

  return (
    <div className="directory-overlay" style={{ background: 'var(--bg-dark, #0f172a)', padding: '28px', overflowY: 'auto', minHeight: '100vh', color: '#f8fafc' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '28px' }}>🎄</span>
            <h2 style={{ fontSize: '26px', fontWeight: 'bold', color: '#f8fafc', margin: 0 }}>
              Annual Christmas Toys Giveaway - Registrations
            </h2>
          </div>
          <p style={{ opacity: 0.75, fontSize: '14px', color: '#cbd5e1', marginTop: '4px' }}>
            Live public registration database &bull; Pick-up at <strong>2020 Brice Rd, Suite 185, Reynoldsburg, OH 43068</strong> (4:00 PM – 7:00 PM)
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <a
            href="https://haconet-toys.web.app"
            target="_blank"
            rel="noreferrer"
            style={{ padding: '9px 16px', background: 'rgba(212, 175, 55, 0.2)', border: '1px solid #d4af37', color: '#fef08a', borderRadius: '8px', textDecoration: 'none', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            🎁 Open Public Form
          </a>
          <a
            href="https://haconet-toys.web.app/admin.html"
            target="_blank"
            rel="noreferrer"
            style={{ padding: '9px 16px', background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', color: '#fca5a5', borderRadius: '8px', textDecoration: 'none', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            🔒 Dedicated Portal
          </a>
        </div>
      </div>

      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '20px' }}>
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '16px', borderTop: '4px solid #3b82f6' }}>
          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase' }}>Families Registered</div>
          <div style={{ fontSize: '28px', fontWeight: '900', color: '#60a5fa', margin: '4px 0' }}>{totalFamilies}</div>
          <div style={{ fontSize: '12px', color: '#64748b' }}>Total parents on roster</div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '16px', borderTop: '4px solid #ef4444' }}>
          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase' }}>Total Kids / Toys Needed</div>
          <div style={{ fontSize: '28px', fontWeight: '900', color: '#f87171', margin: '4px 0' }}>{totalKids}</div>
          <div style={{ fontSize: '12px', color: '#64748b' }}>Gifts to assemble</div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '16px', borderTop: '4px solid #10b981' }}>
          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase' }}>Toys Handed Out</div>
          <div style={{ fontSize: '28px', fontWeight: '900', color: '#34d399', margin: '4px 0' }}>{completedKids}</div>
          <div style={{ fontSize: '12px', color: '#64748b' }}>Pickups completed</div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '16px', borderTop: '4px solid #d4af37' }}>
          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase' }}>Active Filter Count</div>
          <div style={{ fontSize: '28px', fontWeight: '900', color: '#facc15', margin: '4px 0' }}>{filtered.length}</div>
          <div style={{ fontSize: '12px', color: '#64748b' }}>Matching families</div>
        </div>
      </div>

      {/* Toy Prep Age Groups Bar */}
      <div style={{ background: 'rgba(212, 175, 55, 0.08)', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px' }}>
        <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#fef08a', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Gift size={16} /> Live Toy Prep Breakdown by Age Group:
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '20px', fontWeight: '900', color: '#f87171' }}>{count0_3}</div>
            <div style={{ fontSize: '11px', color: '#cbd5e1' }}>👶 Newborn - 3 yrs</div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '20px', fontWeight: '900', color: '#fb923c' }}>{count4_6}</div>
            <div style={{ fontSize: '11px', color: '#cbd5e1' }}>🧒 4 - 6 yrs</div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '20px', fontWeight: '900', color: '#facc15' }}>{count7_8}</div>
            <div style={{ fontSize: '11px', color: '#cbd5e1' }}>👦 7 - 8 yrs</div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '20px', fontWeight: '900', color: '#4ade80' }}>{count9_11}</div>
            <div style={{ fontSize: '11px', color: '#cbd5e1' }}>👧 9 - 11 yrs</div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '20px', fontWeight: '900', color: '#60a5fa' }}>{count12_plus}</div>
            <div style={{ fontSize: '11px', color: '#cbd5e1' }}>🧑 12+ yrs</div>
          </div>
        </div>
      </div>

      {/* Date Quick Tabs */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '16px' }}>
        {[
          { label: 'All 6 Dates', val: 'ALL' },
          { label: 'Sun Dec 6', val: 'Sunday, December 6' },
          { label: 'Tue Dec 8', val: 'Tuesday, December 8' },
          { label: 'Thu Dec 10', val: 'Thursday, December 10' },
          { label: 'Sun Dec 13', val: 'Sunday, December 13' },
          { label: 'Tue Dec 15', val: 'Tuesday, December 15' },
          { label: 'Thu Dec 17', val: 'Thursday, December 17' }
        ].map(d => (
          <button
            key={d.val}
            onClick={() => setSelectedDate(d.val)}
            style={{
              padding: '8px 14px',
              borderRadius: '6px',
              border: selectedDate === d.val ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.15)',
              background: selectedDate === d.val ? '#10b981' : 'rgba(255,255,255,0.05)',
              color: 'white',
              fontSize: '12.5px',
              fontWeight: 'bold',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Search & Filter Toolbar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '18px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.25)', padding: '12px 16px', borderRadius: '8px' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="🔍 Search Parent, Child, Phone, ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white', fontSize: '13px', width: '280px' }}
            />
          </div>

          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', background: '#1e293b', color: 'white', fontSize: '13px' }}
          >
            <option value="ALL">All Statuses</option>
            <option value="Ready for Prep">📦 Ready for Prep</option>
            <option value="Picked Up">✅ Picked Up</option>
          </select>
        </div>

        <div style={{ fontSize: '12.5px', color: '#94a3b8' }}>
          Showing <strong>{filtered.length}</strong> of {totalFamilies} families
        </div>
      </div>

      {/* Registrations Roster Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Loading registrations from Cloud Firestore...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', color: '#94a3b8' }}>
          🎁 No registrations found for this filter.
        </div>
      ) : (
        <div style={{ overflowX: 'auto', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8' }}>
                <th style={{ padding: '12px 14px' }}>Conf #</th>
                <th style={{ padding: '12px 14px' }}>Parent / Guardian</th>
                <th style={{ padding: '12px 14px' }}>Contact &amp; Address</th>
                <th style={{ padding: '12px 14px' }}>Pick-Up Schedule</th>
                <th style={{ padding: '12px 14px' }}>Children &amp; Categories</th>
                <th style={{ padding: '12px 14px', textAlign: 'center' }}>Photo ID</th>
                <th style={{ padding: '12px 14px' }}>Status</th>
                <th style={{ padding: '12px 14px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => {
                const isPicked = item.status === 'Picked Up';
                return (
                  <tr key={item.id || item.docId} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: isPicked ? 'rgba(16, 185, 129, 0.04)' : 'transparent' }}>
                    <td style={{ padding: '12px 14px', fontFamily: 'monospace', fontWeight: 'bold', color: '#fef08a' }}>
                      {item.id}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <strong style={{ color: '#f8fafc' }}>{item.parentName}</strong>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Lang: {item.language || 'Kreyòl'}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div>📞 <a href={`tel:${item.phone}`} style={{ color: '#60a5fa', textDecoration: 'none' }}>{item.phone}</a></div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>📍 {item.address}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: '600', color: '#f8fafc' }}>{item.pickupDate}</div>
                      <span style={{ fontSize: '11px', background: 'rgba(251, 146, 60, 0.15)', color: '#fdba74', padding: '2px 6px', borderRadius: '4px' }}>
                        ⏰ {item.timeSlot}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      {(item.children || []).map((c, i) => (
                        <div key={i} style={{ fontSize: '12px', marginBottom: '2px' }}>
                          🎁 <strong>{c.name}</strong> ({c.age}yo) &bull; <span style={{ color: '#86efac' }}>{c.category}</span>
                        </div>
                      ))}
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                        Total: {item.children ? item.children.length : 0} kids
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                      <button
                        onClick={() => toggleIdVerified(item)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '12px',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          background: item.idVerified ? 'rgba(34, 197, 94, 0.2)' : 'rgba(148, 163, 184, 0.2)',
                          color: item.idVerified ? '#4ade80' : '#94a3b8'
                        }}
                      >
                        {item.idVerified ? '🪪 Verified' : 'Check ID'}
                      </button>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '11.5px',
                        fontWeight: 'bold',
                        background: isPicked ? 'rgba(59, 130, 246, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                        color: isPicked ? '#93c5fd' : '#fde047'
                      }}>
                        {isPicked ? '✅ Picked Up' : '📦 Ready'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <button
                        onClick={() => toggleStatus(item)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: '1px solid rgba(255,255,255,0.15)',
                          background: isPicked ? 'rgba(255,255,255,0.05)' : 'rgba(16, 185, 129, 0.2)',
                          color: isPicked ? '#cbd5e1' : '#34d399',
                          fontWeight: 'bold',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        {isPicked ? '↩️ Ready' : '🎁 Picked Up'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
