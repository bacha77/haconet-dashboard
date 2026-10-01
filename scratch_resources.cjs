const fs = require('fs');
let code = fs.readFileSync('src/ManagementTools.jsx', 'utf8');

// Add resources edit save to modal
code = code.replace(/if \(editingItem\.table === 'housing'\) setHousingPlacements\(housingPlacements\.map\(i => i\.id === updatedObj\.id \? updatedObj : i\)\);/, 
`$&
              if (editingItem.table === 'resources') setResources(resources.map(i => i.id === updatedObj.id ? updatedObj : i));`);

// Add handleDelete for resources
code = code.replace(/if \(table === 'foia'\) setFoiaRequests\(foiaRequests\.filter\(i => i\.id !== id\)\);/,
`$&
    if (table === 'resources') setResources(resources.filter(i => i.id !== id));`);

// Add edit/delete buttons to resource cards
code = code.replace(/<a href=\{res\.link\} target="_blank" rel="noreferrer" style=\{\{ padding: '8px 16px', background: 'rgba\(139,92,246,0\.2\)', color: '#c4b5fd', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 'bold' \}\}>Open Link<\/a>/,
`<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <a href={res.link} target="_blank" rel="noreferrer" style={{ padding: '8px 16px', background: 'rgba(139,92,246,0.2)', color: '#c4b5fd', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 'bold' }}>Open Link</a>
                      <button onClick={() => setEditingItem({ table: 'resources', item: res })} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '8px' }}><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete('resources', res.id)} style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', padding: '8px' }}><Trash2 size={16} /></button>
                    </div>`);

fs.writeFileSync('src/ManagementTools.jsx', code);
console.log('done');
