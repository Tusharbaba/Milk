// Supabase cloud sync for Shuddh Doodh Seva
(() => {
  const DEFAULT_CONFIG = {
    url: 'https://kmyibrdtkjmwowmghymg.supabase.co',
    key: 'sb_publishable_Jk3ZcZRWW5Id_s4-3jqFWA_OqlyfEwT'
  };
  let cfg = JSON.parse(localStorage.getItem('shuddhDoodhCloud') || 'null') || DEFAULT_CONFIG;
  let session = JSON.parse(localStorage.getItem('shuddhDoodhSession') || 'null');
  let busy = false;
  const $ = id => document.getElementById(id);
  const status = msg => { if ($('cloudStatus')) $('cloudStatus').textContent = msg; };
  const headers = () => ({ apikey: cfg.key, Authorization: 'Bearer ' + (session?.access_token || cfg.key), 'Content-Type': 'application/json' });
  window.saveCloudConfig = () => {
    const url = $('sbUrl').value.trim().replace(/\/$/, '');
    const key = $('sbKey').value.trim();
    if (!url.startsWith('https://') || !key) { alert('સાચો Supabase URL અને publishable/anon key નાખો'); return false; }
    cfg = { url, key }; localStorage.setItem('shuddhDoodhCloud', JSON.stringify(cfg));
    status('Config સાચવાઈ. હવે Sign up અથવા Login કરો.'); return true;
  };
  window.cloudAuth = async mode => {
    if (!cfg.url || !cfg.key) { if (!window.saveCloudConfig()) return; }
    const email = $('sbEmail').value.trim(), password = $('sbPassword').value;
    if (!email || !password) { alert('Email અને password નાખો'); return; }
    try {
      status('Account જોડાઈ રહ્યું છે...');
      const response = await fetch(cfg.url + '/auth/v1/' + (mode === 'signup' ? 'signup' : 'token?grant_type=password'), {
        method: 'POST', headers: { apikey: cfg.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || data.message || data.error_description || 'Login નિષ્ફળ');
      if (!data.access_token) { status('Account બનાવાયું. Email confirmation કરીને પછી Login કરો.'); return; }
      session = data; localStorage.setItem('shuddhDoodhSession', JSON.stringify(data));
      await pullCloud();
    } catch (error) { status('Error: ' + error.message); }
  };
  async function pullCloud() {
    if (!session?.access_token) return;
    try {
      status('Cloud માંથી ડેટા લોડ થઈ રહ્યો છે...');
      const response = await fetch(cfg.url + '/rest/v1/dairy_data?select=data&user_id=eq.' + encodeURIComponent(session.user.id), { headers: headers() });
      if (!response.ok) throw new Error('Cloud read failed: ' + response.status);
      const rows = await response.json();
      if (rows.length && rows[0].data) {
        localStorage.setItem('shuddhDoodhDB', JSON.stringify(rows[0].data));
        location.reload();
      } else {
        await pushCloud();
      }
      status('Login સફળ. આ ઉપકરણ Cloud સાથે જોડાયેલું છે.');
    } catch (error) { status('Sync error: ' + error.message); }
  }
  async function pushCloud() {
    if (!session?.access_token || busy) return;
    busy = true;
    try {
      const db = JSON.parse(localStorage.getItem('shuddhDoodhDB') || '{"people":[],"entries":[],"payments":[]}');
      const response = await fetch(cfg.url + '/rest/v1/dairy_data?on_conflict=user_id', {
        method: 'POST', headers: { ...headers(), Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ user_id: session.user.id, data: db, updated_at: new Date().toISOString() })
      });
      if (!response.ok) throw new Error(await response.text());
      status('Cloud Sync સફળ • ' + new Date().toLocaleTimeString());
    } catch (error) { status('Cloud Sync error: ' + error.message); }
    finally { busy = false; }
  }
  window.cloudSave = () => { if (session?.access_token) pushCloud(); };
  window.cloudSync = () => pushCloud();
  window.cloudLogout = () => {
    session = null; localStorage.removeItem('shuddhDoodhSession');
    status('Logout થયું. આ ઉપકરણનો local data યથાવત છે.');
  };
  document.addEventListener('DOMContentLoaded', () => {
    if ($('sbUrl')) $('sbUrl').value = cfg.url;
    if ($('sbKey')) $('sbKey').value = cfg.key;
    if (!localStorage.getItem('shuddhDoodhCloud')) localStorage.setItem('shuddhDoodhCloud', JSON.stringify(cfg));
    if (session?.access_token) status('Logged in. Save અથવા હમણાં Sync કરો.');
  });
})();
