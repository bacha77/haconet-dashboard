const fs = require('fs');
let code = fs.readFileSync('src/ManagementTools.jsx', 'utf8');

// Add joblog to isVisible
code = code.replace(/if \(tabId === 'resources' \|\| tabId === 'jobboard'\) return true;/, 
`$&
    if (tabId === 'joblog') return ['Social Services', 'General', 'All'].includes(departmentFilter);`);

// Add state for job filter, search, and job log
code = code.replace(/const \[scrapedJobs, setScrapedJobs\] = useState\(\[\]\);/, 
`const [scrapedJobs, setScrapedJobs] = useState([]);
  const [jobSearch, setJobSearch] = useState('');
  const [jobCategory, setJobCategory] = useState('All');
  const [jobPlacements, setJobPlacements] = useState(() => JSON.parse(localStorage.getItem('haconet_jobplacements')) || []);`);

// Add job placement effect
code = code.replace(/useEffect\(\(\) => \{\n\s*localStorage\.setItem\('haconet_resources', JSON\.stringify\(resources\)\);\n\s*\}, \[resources\]\);/, 
`$&

  useEffect(() => {
    localStorage.setItem('haconet_jobplacements', JSON.stringify(jobPlacements));
  }, [jobPlacements]);`);

// Add jobboard UI updates (filters, print, share)
const oldJobBoardStart = `{activeTab === 'jobboard' && (`;
const newJobBoard = `{activeTab === 'jobboard' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', color: '#86efac', display: 'flex', alignItems: 'center', gap: '8px' }}><Briefcase size={20} /> Live Job Board</h3>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span style={{ fontSize: '12px', color: '#94a3b8', background: 'rgba(255,255,255,0.1)', padding: '8px 12px', borderRadius: '12px', display: 'flex', alignItems: 'center' }}>
                    Auto-updated via GitHub Actions
                  </span>
                  <button onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'white', color: 'black', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                    <FileText size={16} /> Print Jobs
                  </button>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                <input 
                  type="text" 
                  placeholder="Search jobs..." 
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid rgba(34,197,94,0.3)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                />
                <select 
                  value={jobCategory}
                  onChange={(e) => setJobCategory(e.target.value)}
                  style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(34,197,94,0.3)', background: 'rgba(0,0,0,0.2)', color: 'white', minWidth: '150px' }}
                >
                  <option value="All">All Categories</option>
                  <option value="Warehouse">Warehouse</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Office">Office / Support</option>
                  <option value="Factory">Factory</option>
                  <option value="Delivery">Delivery</option>
                </select>
              </div>

              {jobsLoading ? (
                <p style={{ color: '#94a3b8' }}>Fetching latest jobs...</p>
              ) : scrapedJobs.length === 0 ? (
                <p style={{ opacity: 0.5 }}>No fresh jobs found in the last 10 days.</p>
              ) : (
                <div className="printable-job-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {scrapedJobs
                    .filter(j => jobCategory === 'All' || j.category === jobCategory)
                    .filter(j => j.title.toLowerCase().includes(jobSearch.toLowerCase()) || j.company.toLowerCase().includes(jobSearch.toLowerCase()))
                    .map((job, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                          <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#86efac', background: 'rgba(34,197,94,0.2)', padding: '2px 8px', borderRadius: '12px' }}>{job.category}</span>
                          <span style={{ fontSize: '12px', color: '#94a3b8' }}>Posted: {new Date(job.date).toLocaleDateString()}</span>
                        </div>
                        <strong style={{ color: 'white', fontSize: '16px', display: 'block', marginBottom: '4px' }}>{job.title}</strong>
                        <div style={{ fontSize: '14px', color: '#cbd5e1' }}>{job.company} • {job.location}</div>
                        <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '8px', fontStyle: 'italic' }}>"{job.description}"</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button 
                          onClick={() => {
                            const text = \`Check out this job: \${job.title} at \${job.company}. Apply here: \${job.link}\`;
                            navigator.clipboard.writeText(text);
                            alert('Job text copied to clipboard! Ready to paste into SMS or Email.');
                          }}
                          style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Send size={14}/> Share
                        </button>
                        <a href={job.link} target="_blank" rel="noreferrer" style={{ padding: '8px 16px', background: 'rgba(34,197,94,0.2)', color: '#86efac', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Apply Now</a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}`;

const regexJobBoard = /\{activeTab === 'jobboard' && \([\s\S]*?<\/div>\s*\)\}/;
code = code.replace(regexJobBoard, newJobBoard);

// Add joblog tab to sidebar
code = code.replace(/<Briefcase size=\{18\} \/> Live Job Board\s*<\/button>\s*\)\}/, 
`$&

          {isVisible('joblog') && (
            <button 
              onClick={() => setActiveTab('joblog')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'joblog' ? 'rgba(56,189,248,0.2)' : 'transparent',
                border: activeTab === 'joblog' ? '1px solid rgba(56,189,248,0.5)' : '1px solid transparent',
                color: activeTab === 'joblog' ? '#38bdf8' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <CheckCircle size={18} /> Client Job Placements
            </button>
          )}`);

// Add joblog content
const jobLogContent = `

          {activeTab === 'joblog' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={20} /> Client Job Placements & Assistance Log</h3>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const newPlacement = {
                  id: Date.now(),
                  clientName: fd.get('clientName'),
                  jobTitle: fd.get('jobTitle'),
                  company: fd.get('company'),
                  status: fd.get('status'),
                  date: new Date().toISOString()
                };
                setJobPlacements([...jobPlacements, newPlacement]);
                e.target.reset();
              }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="clientName" placeholder="Client Name" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="jobTitle" placeholder="Job Title" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="company" placeholder="Company/Employer" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <select name="status" style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }}>
                  <option value="Application Submitted">Application Submitted</option>
                  <option value="Interview Scheduled">Interview Scheduled</option>
                  <option value="Hired">Hired</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <button type="submit" style={{ padding: '10px 20px', background: '#38bdf8', color: 'black', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Log</button>
              </form>

              <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', color: '#94a3b8' }}>
                    <th style={{ padding: '12px' }}>Date</th>
                    <th style={{ padding: '12px' }}>Client</th>
                    <th style={{ padding: '12px' }}>Job / Company</th>
                    <th style={{ padding: '12px' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobPlacements.length === 0 ? (
                    <tr><td colSpan="5" style={{ padding: '16px', textAlign: 'center', opacity: 0.5 }}>No job placements logged yet.</td></tr>
                  ) : jobPlacements.map(placement => (
                    <tr key={placement.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '12px' }}>{new Date(placement.date).toLocaleDateString()}</td>
                      <td style={{ padding: '12px', fontWeight: 'bold' }}>{placement.clientName}</td>
                      <td style={{ padding: '12px' }}>{placement.jobTitle} <br/><span style={{opacity: 0.7, fontSize: '12px'}}>{placement.company}</span></td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ padding: '4px 8px', borderRadius: '12px', fontSize: '11px', background: placement.status === 'Hired' ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.1)', color: placement.status === 'Hired' ? '#86efac' : 'white' }}>
                          {placement.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <button onClick={() => setEditingItem({ table: 'joblog', item: placement })} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px 8px' }}><Edit2 size={16} /></button>
                        <button onClick={() => setJobPlacements(jobPlacements.filter(p => p.id !== placement.id))} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '4px 8px' }}><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}`;

// Append after jobboard content ends (the final closing div)
// We know it ends with {activeTab === 'jobboard' && (...)}
// But there might be other tabs after it. Let's append right before the closing of the right panel `</div>`
code = code.replace(/\{isVisible\('appointments'\) && \(/, jobLogContent + '\n\n          $&');

// Add joblog edit hook
code = code.replace(/if \(editingItem\.table === 'resources'\) setResources\(resources\.map\(i => i\.id === updatedObj\.id \? updatedObj : i\)\);/, 
`$&
              if (editingItem.table === 'joblog') setJobPlacements(jobPlacements.map(i => i.id === updatedObj.id ? updatedObj : i));`);

fs.writeFileSync('src/ManagementTools.jsx', code);
console.log('done');
