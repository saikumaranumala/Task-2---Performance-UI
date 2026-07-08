import { useState, useCallback, useMemo } from 'react';
import { parseXLSXFile } from './utils/parseXLSX.js';
import { buildModelsFromEmbeddedData, normalizeUploadedFile, PROFILE_META } from './data/transformData.js';
import CustomerView from './components/CustomerView.jsx';
import EngineerView from './components/EngineerView.jsx';
import UploadZone from './components/UploadZone.jsx';
import { Upload, Users, Cpu, Zap } from 'lucide-react';

const EMBEDDED_MODELS = buildModelsFromEmbeddedData();
const COLORS = ['#ff6b2b','#00e87a','#4da6ff','#ffc040','#b06aff','#ff6b9d','#00d4d4','#ff9f43','#a8e6cf','#fdcb6e','#e17055'];

export { COLORS };

function buildUploadedModels(parsedFiles) {
  const modelMap = {};
  for (const pf of parsedFiles) {
    if (!modelMap[pf.model]) {
      modelMap[pf.model] = {
        model: pf.model,
        letter: pf.model.replace('Model ', ''),
        profiles: {},
        allRows: [],
        isEmbedded: false,
        sizeHint: { size: 'Unknown', notes: 'Uploaded' },
      };
    }
    const normed = normalizeUploadedFile(pf);
    modelMap[pf.model].profiles[String(pf.profile)] = normed;
  }

  for (const model of Object.values(modelMap)) {
    model.allRows = Object.values(model.profiles).flat();
  }

  return Object.values(modelMap);
}

export default function App() {
  const [uploadedModels, setUploadedModels] = useState([]);
  const [loadedFiles, setLoadedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [activeView, setActiveView] = useState('customer');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Merge embedded + uploaded, uploaded overrides same model name
  const allModels = useMemo(() => {
    const uploadedNames = new Set(uploadedModels.map(m => m.model));
    const base = EMBEDDED_MODELS.filter(m => !uploadedNames.has(m.model));
    return [...base, ...uploadedModels];
  }, [uploadedModels]);

  const handleFiles = useCallback(async (files) => {
    setLoading(true); setLoadError('');
    try {
      const results = await Promise.all(files.map(parseXLSXFile));
      setLoadedFiles(prev => {
        const next = [...prev, ...results];
        setUploadedModels(buildUploadedModels(next));
        return next;
      });
    } catch(err) {
      setLoadError(`Parse error: ${err.message}`);
    } finally { setLoading(false); }
  }, []);

  const removeFile = useCallback((idx) => {
    setLoadedFiles(prev => {
      const next = prev.filter((_,i)=>i!==idx);
      setUploadedModels(buildUploadedModels(next));
      return next;
    });
  }, []);

  const clearUploads = () => { setUploadedModels([]); setLoadedFiles([]); };

  return (
    <div style={{ minHeight:'100vh', position:'relative' }}>
      <div className="grid-bg" />
      <div className="noise-overlay" />
      <div style={{ position:'relative', zIndex:1, display:'flex', flexDirection:'column', minHeight:'100vh' }}>

        {/* ── Header ── */}
        <header style={{ borderBottom:'1px solid var(--border-dim)', background:'rgba(5,5,7,0.9)', backdropFilter:'blur(12px)', position:'sticky', top:0, zIndex:100, padding:'0 24px' }}>
          <div style={{ maxWidth:1440, margin:'0 auto', display:'flex', alignItems:'center', height:54, gap:14 }}>
            <div style={{ display:'flex', alignItems:'center', gap:9 }}>
              <div style={{ width:26, height:26, borderRadius:6, background:'linear-gradient(135deg,#ff6b2b,#ff3d5a)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 14px rgba(255,107,43,0.4)' }}>
                <Zap size={13} color="#fff" fill="#fff" />
              </div>
              <div>
                <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:14, letterSpacing:'-0.02em', lineHeight:1 }}>Cerebras</div>
                <div style={{ fontFamily:'var(--font-mono)', fontSize:8, color:'var(--text-tertiary)', letterSpacing:'0.15em', textTransform:'uppercase' }}>Perf Intelligence</div>
              </div>
            </div>
            <div style={{ width:1, height:22, background:'var(--border-dim)' }} />
            <nav style={{ display:'flex', gap:2 }}>
              {[['customer','Customer View',Users],['engineer','Engineer View',Cpu]].map(([id,label,Icon]) => (
                <button key={id} onClick={() => setActiveView(id)} style={{
                  display:'flex', alignItems:'center', gap:5,
                  padding:'5px 12px', borderRadius:6, fontSize:12, fontFamily:'var(--font-body)', fontWeight:500,
                  border:`1px solid ${activeView===id ? 'var(--cerebras-orange)' : 'transparent'}`,
                  background:activeView===id ? 'var(--cerebras-orange-dim)' : 'transparent',
                  color:activeView===id ? 'var(--cerebras-orange)' : 'var(--text-secondary)',
                  transition:'all 0.15s ease',
                }}>
                  <Icon size={12} />{label}
                </button>
              ))}
            </nav>
            <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-tertiary)' }}>
                {allModels.length} models · {allModels.reduce((s,m)=>s+m.allRows.length,0).toLocaleString()} rows
              </div>
              <button onClick={() => setSidebarOpen(v=>!v)} style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 10px', borderRadius:6, fontSize:11, border:'1px solid var(--border-mid)', background:'var(--bg-surface)', color:'var(--text-secondary)' }}>
                <Upload size={11} /> {sidebarOpen ? 'Hide' : 'Upload'}
              </button>
            </div>
          </div>
        </header>

        <div style={{ flex:1, display:'flex', maxWidth:1440, margin:'0 auto', width:'100%', padding:'0 24px' }}>

          {/* ── Sidebar ── */}
          {sidebarOpen && (
            <aside style={{ width:248, flexShrink:0, borderRight:'1px solid var(--border-dim)', paddingTop:22, paddingRight:18, paddingBottom:24, animation:'fadeUp 0.2s ease' }}>
              <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
                <div>
                  <div style={{ fontSize:10, color:'var(--text-tertiary)', textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:8 }}>Upload Additional Models</div>
                  <UploadZone onFiles={handleFiles} loadedFiles={loadedFiles} onRemove={removeFile} />
                  {loading && <div style={{ fontSize:11, color:'var(--text-tertiary)', marginTop:6, fontFamily:'var(--font-mono)' }}>Parsing...</div>}
                  {loadError && <div style={{ fontSize:11, color:'var(--red-nogo)', marginTop:6, fontFamily:'var(--font-mono)' }}>{loadError}</div>}
                  {uploadedModels.length > 0 && (
                    <button onClick={clearUploads} style={{ fontSize:11, color:'var(--text-tertiary)', marginTop:8, textDecoration:'underline', textDecorationColor:'rgba(255,255,255,0.15)' }}>
                      Clear uploads (restore defaults)
                    </button>
                  )}
                </div>

                {/* Model list */}
                <div>
                  <div style={{ fontSize:10, color:'var(--text-tertiary)', textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:8 }}>
                    Loaded Models ({allModels.length})
                  </div>
                  <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                    {allModels.map((m,i) => (
                      <div key={m.model} style={{ display:'flex', alignItems:'center', gap:7, padding:'7px 9px', borderRadius:7, background:'var(--bg-surface)', border:'1px solid var(--border-dim)' }}>
                        <div style={{ width:7, height:7, borderRadius:'50%', background:COLORS[i%COLORS.length], flexShrink:0 }} />
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontFamily:'var(--font-display)', fontWeight:600, fontSize:11 }}>{m.model}</div>
                          <div style={{ fontSize:9, color:'var(--text-tertiary)', fontFamily:'var(--font-mono)' }}>
                            {m.sizeHint?.size} · {Object.keys(m.profiles).length}P · {m.allRows.length}r
                            {!m.isEmbedded && <span style={{ color:'var(--cerebras-orange)', marginLeft:4 }}>↑</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Profile legend */}
                <div>
                  <div style={{ fontSize:10, color:'var(--text-tertiary)', textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:8 }}>Traffic Profiles</div>
                  <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
                    {Object.entries(PROFILE_META).map(([p, meta]) => (
                      <div key={p} style={{ display:'flex', gap:6 }}>
                        <span style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cerebras-orange)', background:'var(--cerebras-orange-dim)', padding:'1px 5px', borderRadius:3, flexShrink:0, marginTop:1, height:'fit-content' }}>P{p}</span>
                        <span style={{ fontSize:10, color:'var(--text-tertiary)', lineHeight:1.4 }}>{meta.desc.split('—')[0].trim()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* ── Main ── */}
          <main style={{ flex:1, paddingTop:22, paddingBottom:40, paddingLeft:sidebarOpen ? 22 : 0, minWidth:0 }}>
            <div style={{ marginBottom:20, animation:'fadeUp 0.3s ease' }}>
              <div style={{ fontSize:10, color:'var(--text-tertiary)', fontFamily:'var(--font-mono)', marginBottom:4 }}>
                {activeView === 'customer' ? 'CUSTOMER · PM VIEW' : 'INTERNAL · ENGINEER VIEW'}
              </div>
              <h1 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:26, letterSpacing:'-0.03em', lineHeight:1.1 }}>
                {activeView === 'customer'
                  ? <><span style={{ color:'var(--cerebras-orange)' }}>Is this model</span> fast enough?</>
                  : <>Projection <span style={{ color:'var(--cerebras-orange)' }}>Sanity Check</span></>}
              </h1>
              <p style={{ fontSize:12, color:'var(--text-secondary)', marginTop:6, maxWidth:540, lineHeight:1.6 }}>
                {activeView === 'customer'
                  ? 'Select a workload profile to get a clear go/no-go signal. Pre-loaded with Models A–K. Upload additional models to compare.'
                  : 'Deep-dive into batch scaling curves, context degradation, per-profile analysis, and automatic anomaly detection.'}
              </p>
            </div>

            {activeView === 'customer'
              ? <CustomerView models={allModels} colors={COLORS} />
              : <EngineerView models={allModels} colors={COLORS} />
            }
          </main>
        </div>

        <footer style={{ borderTop:'1px solid var(--border-dim)', padding:'10px 24px', display:'flex', justifyContent:'space-between' }}>
          <div style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-tertiary)' }}>
            Cerebras Perf Intelligence · Models A–K pre-loaded · Upload any Model_X_profile_N.xlsx
          </div>
          <div style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-tertiary)' }}>
            {Object.keys(PROFILE_META).length} traffic profiles · {allModels.length} models
          </div>
        </footer>
      </div>
    </div>
  );
}
