const fs = require('fs');
let code = fs.readFileSync('src/ManagementTools.jsx', 'utf8');

// Add jobboard to isVisible
code = code.replace(/if \(tabId === 'resources'\) return true;/, 
`if (tabId === 'resources' || tabId === 'jobboard') return true;`);

// Add scrapedJobs state
code = code.replace(/const \[resources, setResources\] = useState/, 
`const [scrapedJobs, setScrapedJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  
  useEffect(() => {
    if (activeTab === 'jobboard') {
      setJobsLoading(true);
      fetch('/jobs.json')
        .then(res => res.json())
        .then(data => {
          setScrapedJobs(data);
          setJobsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setJobsLoading(false);
        });
    }
  }, [activeTab]);

  const [resources, setResources] = useState`);

// Add Job Board to sidebar (right after resources)
code = code.replace(/<BookOpen size=\{18\} \/> Resource Library\s*<\/button>\s*\)/, 
`$&

          {isVisible('jobboard') && (
            <button 
              onClick={() => setActiveTab('jobboard')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'jobboard' ? 'rgba(34,197,94,0.2)' : 'transparent',
                border: activeTab === 'jobboard' ? '1px solid rgba(34,197,94,0.5)' : '1px solid transparent',
                color: activeTab === 'jobboard' ? '#86efac' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <Briefcase size={18} /> Live Job Board
            </button>
          )}`);

// Add Job Board content (right after resources content)
code = code.replace(/\{activeTab === 'resources' && \([\s\S]*?<\/div>\s*<\/div>\s*\)\}/, 
`$&

          {activeTab === 'jobboard' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', color: '#86efac', display: 'flex', alignItems: 'center', gap: '8px' }}><Briefcase size={20} /> Live Job Board</h3>
                <span style={{ fontSize: '12px', color: '#94a3b8', background: 'rgba(255,255,255,0.1)', padding: '4px 12px', borderRadius: '12px' }}>
                  Auto-updated via GitHub Actions
                </span>
              </div>
              
              <div style={{ background: 'rgba(34,197,94,0.1)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(34,197,94,0.3)', marginBottom: '24px', fontSize: '14px', color: '#e2e8f0', lineHeight: '1.5' }}>
                <strong>Notice:</strong> This board automatically scrapes and aggregates immigrant-friendly job opportunities in the Columbus, OH area every 48 hours. Jobs older than 10 days are automatically removed.
              </div>

              {jobsLoading ? (
                <p style={{ color: '#94a3b8' }}>Fetching latest jobs...</p>
              ) : scrapedJobs.length === 0 ? (
                <p style={{ opacity: 0.5 }}>No fresh jobs found in the last 10 days.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {scrapedJobs.map((job, idx) => (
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
                      <a href={job.link} target="_blank" rel="noreferrer" style={{ padding: '8px 16px', background: 'rgba(34,197,94,0.2)', color: '#86efac', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 'bold', whiteSpace: 'nowrap', marginLeft: '16px' }}>Apply Now</a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}`);

fs.writeFileSync('src/ManagementTools.jsx', code);
console.log('done');
