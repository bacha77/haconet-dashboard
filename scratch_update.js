const fs = require('fs');
let code = fs.readFileSync('src/ManagementTools.jsx', 'utf8');

// Add imports
code = code.replace(/Archive \} from 'lucide-react';/, 'Archive, Trash2, Edit2 } from \\'lucide-react\\';');

// Add state
code = code.replace(/const \[foiaRequests, setFoiaRequests\] = useState[^;]+;/, 
  `$&
  const [editingItem, setEditingItem] = useState(null);
  
  const handleDelete = (table, id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    if (table === 'legal') setLegalCases(legalCases.filter(i => i.id !== id));
    if (table === 'students') setStudentEnrollment(studentEnrollment.filter(i => i.id !== id));
    if (table === 'health') setHealthScreenings(healthScreenings.filter(i => i.id !== id));
    if (table === 'financial') setFinancialAssistance(financialAssistance.filter(i => i.id !== id));
    if (table === 'housing') setHousingPlacements(housingPlacements.filter(i => i.id !== id));
    if (table === 'uscis') setUscisReceipts(uscisReceipts.filter(i => i.id !== id));
    if (table === 'translations') setTranslations(translations.filter(i => i.id !== id));
    if (table === 'foia') setFoiaRequests(foiaRequests.filter(i => i.id !== id));
  };
`);

// Add Actions header
code = code.replace(/<th([^>]*)>Status<\/th>/g, `<th$1>Status</th>\n                      <th$1>Actions</th>`);

// Adjust colspans
code = code.replace(/colSpan="4"/g, 'colSpan="5"');
code = code.replace(/colSpan="5"/g, 'colSpan="6"');

// Add Actions buttons
const tables = [
  { arr: 'uscisReceipts', idName: 'u', type: 'uscis' },
  { arr: 'foiaRequests', idName: 'f', type: 'foia' },
  { arr: 'translations', idName: 't', type: 'translations' },
  { arr: 'legalCases', idName: 'c', type: 'legal' },
  { arr: 'studentEnrollment', idName: 's', type: 'students' },
  { arr: 'healthScreenings', idName: 's', type: 'health' },
  { arr: 'financialAssistance', idName: 'f', type: 'financial' },
  { arr: 'housingPlacements', idName: 'h', type: 'housing' }
];

tables.forEach(({arr, idName, type}) => {
  const regex = new RegExp(`(<tr><td colSpan="6" [^>]+>No [^<]+<\\/td><\\/tr> :\\s+` + arr + `\\.map\\(` + idName + ` => \\(\\s+<tr key={[\\s\\S]+?}(?:\\s+<td [^>]+>.*?<\\/td>)+)(\\s+<\\/tr>)`, 'g');
  
  code = code.replace(regex, (match, p1, p2) => {
    return p1 + `
                          <td style={{ padding: '12px 16px', display: 'flex', gap: '8px' }}>
                            <button onClick={() => setEditingItem({ table: '${type}', item: ${idName} })} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}><Edit2 size={16} /></button>
                            <button onClick={() => handleDelete('${type}', ${idName}.id)} style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', padding: 0 }}><Trash2 size={16} /></button>
                          </td>` + p2;
  });
});

// Add Modal
const modalCode = `
      {editingItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-card" style={{ background: '#0f172a', padding: '32px', borderRadius: '16px', width: '400px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ marginBottom: '24px', fontSize: '18px', color: '#f8fafc' }}>Edit Record</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const updatedObj = { ...editingItem.item };
              for (let key of formData.keys()) {
                updatedObj[key] = formData.get(key);
              }
              if (editingItem.table === 'uscis') setUscisReceipts(uscisReceipts.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'legal') setLegalCases(legalCases.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'foia') setFoiaRequests(foiaRequests.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'translations') setTranslations(translations.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'students') setStudentEnrollment(studentEnrollment.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'health') setHealthScreenings(healthScreenings.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'financial') setFinancialAssistance(financialAssistance.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'housing') setHousingPlacements(housingPlacements.map(i => i.id === updatedObj.id ? updatedObj : i));
              setEditingItem(null);
            }}>
              {Object.entries(editingItem.item).filter(([k]) => k !== 'id').map(([key, val]) => (
                <div key={key} style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#94a3b8', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}</label>
                  <input name={key} defaultValue={val} className="glass-input" />
                </div>
              ))}
              <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
                <button type="submit" className="action-btn" style={{ flex: 1, background: 'rgba(56,189,248,0.2)', color: '#38bdf8' }}>Save</button>
                <button type="button" onClick={() => setEditingItem(null)} className="action-btn" style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
`;

code = code.replace(/    <\/div>\s+\);\s+}\s*$/, modalCode);

fs.writeFileSync('src/ManagementTools.jsx', code);
console.log('done');
