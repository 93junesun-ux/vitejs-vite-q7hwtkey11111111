import React, { useState, useMemo, useEffect, useRef } from 'react';

// --- UI 아이콘 컴포넌트 ---
const IconTrophy = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
);
const IconClock = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
);
const IconTrash = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
);
const IconEdit = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
);
const IconTrendUp = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
);
const IconTrendDown = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>
);
const IconUpload = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
);
const IconDownload = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);

// --- 국기 이모지 유틸리티 ---
const getFlagEmoji = (currency) => {
  switch (currency) {
    case 'KRW': return '🇰🇷';
    case 'TWD': return '🇹🇼';
    case 'USD': return '🇺🇸';
    default: return '🇰🇷';
  }
};

const getLocalISOString = (date) => {
  if (!(date instanceof Date) || isNaN(date.getTime())) return new Date().toISOString().slice(0, 16);
  const tzoffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzoffset).toISOString().slice(0, 16);
};

export default function App() {
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('poker_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [activeTab, setActiveTab] = useState('list');
  const [statsCurrency, setStatsCurrency] = useState('KRW');
  const [editingId, setEditingId] = useState(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    startTime: getLocalISOString(new Date(Date.now() - 4 * 60 * 60 * 1000)),
    endTime: getLocalISOString(new Date()),
    location: '',
    gameType: '캐시',
    stakes: '1/2',
    currency: 'KRW',
    buyIn: '',
    cashOut: '',
  });

  const [formError, setFormError] = useState('');

  useEffect(() => {
    localStorage.setItem('poker_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    return sessions
      .filter(s => (s.currency || 'KRW') === statsCurrency)
      .sort((a, b) => {
        const timeA = a.startTime ? new Date(a.startTime).getTime() : new Date(a.date).getTime();
        const timeB = b.startTime ? new Date(b.startTime).getTime() : new Date(b.date).getTime();
        return timeB - timeA;
      });
  }, [sessions, statsCurrency]);

  const stats = useMemo(() => {
    let totalProfit = 0;
    let totalHours = 0;
    let totalBuyIn = 0;

    filteredSessions.forEach(s => {
      const profit = s.cashOut - s.buyIn;
      totalProfit += profit;
      totalHours += Number(s.duration);
      totalBuyIn += Number(s.buyIn);
    });

    const hourlyRate = totalHours > 0 ? Math.round(totalProfit / totalHours) : 0;
    const roi = totalBuyIn > 0 ? ((totalProfit / totalBuyIn) * 100).toFixed(1) : 0;

    return { totalProfit, totalHours: Number(totalHours.toFixed(1)), hourlyRate, roi };
  }, [filteredSessions]);

  const formatNumber = (amount) => {
    return new Intl.NumberFormat('ko-KR').format(amount);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.location || !formData.buyIn || !formData.cashOut) {
      setFormError('모든 필드를 입력해 줘.');
      return;
    }
    const start = new Date(formData.startTime);
    const end = new Date(formData.endTime);
    if (end <= start) {
      setFormError('종료 시간이 시작 시간보다 빠를 수 없어.');
      return;
    }
    const durationHours = Number(((end - start) / (1000 * 60 * 60)).toFixed(1));
    const sessionData = {
      ...formData,
      id: editingId || Date.now().toString(),
      buyIn: Number(formData.buyIn),
      cashOut: Number(formData.cashOut),
      duration: durationHours,
      date: formData.startTime.split('T')[0]
    };
    if (editingId) {
      setSessions(sessions.map(s => s.id === editingId ? sessionData : s));
      setEditingId(null);
    } else {
      setSessions([...sessions, sessionData]);
    }
    setActiveTab('list');
    setFormData({
      startTime: getLocalISOString(new Date(Date.now() - 4 * 60 * 60 * 1000)),
      endTime: getLocalISOString(new Date()),
      location: '',
      gameType: '캐시',
      stakes: '1/2',
      currency: sessionData.currency,
      buyIn: '',
      cashOut: '',
    });
  };

  const editSession = (session) => {
    setFormData({
      startTime: session.startTime || `${session.date}T00:00`,
      endTime: session.endTime || getLocalISOString(new Date(new Date(session.startTime || session.date).getTime() + (session.duration || 0) * 3600 * 1000)),
      location: session.location,
      gameType: session.gameType,
      stakes: session.stakes,
      currency: session.currency || 'KRW',
      buyIn: session.buyIn,
      cashOut: session.cashOut,
    });
    setEditingId(session.id);
    setActiveTab('add');
  };

  const deleteSession = (id) => {
    if(window.confirm('진짜 삭제함? 복구 안 됨.')) {
      setSessions(sessions.filter(s => s.id !== id));
    }
  };

  const formatTimeRange = (session) => {
    if (session.startTime && session.endTime) {
      const s = new Date(session.startTime);
      const e = new Date(session.endTime);
      const pad = n => n.toString().padStart(2, '0');
      const sDate = `${s.getFullYear() % 100}.${pad(s.getMonth() + 1)}.${pad(s.getDate())}`;
      const sTime = `${pad(s.getHours())}:${pad(s.getMinutes())}`;
      const eDate = `${e.getFullYear() % 100}.${pad(e.getMonth() + 1)}.${pad(e.getDate())}`;
      const eTime = `${pad(e.getHours())}:${pad(e.getMinutes())}`;
      return sDate === eDate ? `${sDate} ${sTime} ~ ${eTime}` : `${sDate} ${sTime} ~ ${eDate} ${eTime}`;
    }
    return session.date;
  };

  // --- PA6 전용 CSV 파서 (큰따옴표 무시 처리) ---
  const parseCSV = (text) => {
    const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length < 2) return [];

    const parseLine = (line) => {
      let values = [];
      let inQuotes = false;
      let currentValue = "";
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(currentValue.trim());
          currentValue = "";
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue.trim());
      return values.map(v => v.replace(/^"|"$/g, ''));
    };

    const headers = parseLine(lines[0]).map(h => h.toLowerCase());
    
    return lines.slice(1).map(line => {
      const values = parseLine(line);
      const obj = {};
      headers.forEach((header, i) => { 
        obj[header] = values[i] || ''; 
      });
      return obj;
    });
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fileName = file.name.toLowerCase();

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      let importedData = [];

      try {
        if (fileName.endsWith('.json')) {
          const raw = JSON.parse(content);
          importedData = Array.isArray(raw) ? raw : (raw.sessions || []);
        } else if (fileName.endsWith('.csv')) {
          importedData = parseCSV(content);
        }

        const normalized = importedData.map(s => {
          // PA6 숫자에 섞여있는 공백/기호 제거
          const buyInStr = String(s.buyin || s.buy_in || s['buy-in'] || s.buyIn || 0).replace(/[^0-9.-]/g, '');
          const cashOutStr = String(s['cashed out'] || s.cash_out || s['cash-out'] || s.cashout || s.cashOut || 0).replace(/[^0-9.-]/g, '');
          const buyIn = Number(buyInStr) || 0;
          const cashOut = Number(cashOutStr) || 0;

          const rawStart = s['start date'] || s.start_time || s.start || s.startTime || s.date;
          const rawEnd = s['end date'] || s.end_time || s.end || s.endTime;

          const startDateObj = rawStart ? new Date(rawStart) : new Date();
          const endDateObj = rawEnd ? new Date(rawEnd) : new Date(startDateObj.getTime() + 4 * 3600 * 1000);

          const start = getLocalISOString(startDateObj);
          const end = getLocalISOString(endDateObj);

          let duration = Number(s.duration || s.hours);
          if (!duration) {
            duration = Number(((endDateObj - startDateObj) / 3600000).toFixed(1));
          }

          let gType = '캐시';
          const typeStr = String(s.type || s.game_type || s.gameType || s.game || '').toLowerCase();
          if (typeStr.includes('tourn') || typeStr.includes('mtt')) gType = '토너먼트';

          let loc = s.location || s.place || s.casino || s.site || '';
          if (!loc || loc.trim() === '') loc = '가져온 데이터';

          let stakes = s.limit || s.blinds || s.stakes || s.blind || s.level || '';
          if (!stakes || stakes.trim() === '') stakes = 'NL';

          return {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            startTime: start,
            endTime: end,
            location: loc,
            gameType: gType,
            stakes: stakes,
            currency: s['currency code'] || s.currency || 'KRW',
            buyIn, 
            cashOut, 
            duration, 
            date: start.split('T')[0]
          };
        });

        if (window.confirm(`총 ${normalized.length}개의 기록을 가져올까? 기존 데이터와 합쳐진다.`)) {
          setSessions(prev => [...prev, ...normalized]);
        }
      } catch (err) {
        alert('파일을 읽는 중에 에러가 발생했다. 포맷을 다시 확인해줘.');
        console.error(err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(sessions, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', `poker-tracker-backup-${new Date().toISOString().split('T')[0]}.json`);
    linkElement.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-4 md:p-8 pb-24">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10 text-center md:text-left">
          <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
            <h1 className="text-4xl font-black text-white flex items-center gap-4 tracking-tighter italic">
              <IconTrophy />
              POKER TRACKER PRO
            </h1>
            <select 
              value={statsCurrency} 
              onChange={(e) => setStatsCurrency(e.target.value)}
              className="bg-slate-900 border-2 border-indigo-500/30 text-white rounded-2xl px-6 py-3 focus:outline-none focus:border-indigo-500 cursor-pointer text-sm font-bold shadow-xl"
            >
              <option value="KRW">🇰🇷 KRW 통계</option>
              <option value="TWD">🇹🇼 TWD 통계</option>
              <option value="USD">🇺🇸 USD 통계</option>
            </select>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-[32px] border border-slate-800 shadow-2xl transition-all hover:scale-105 border-b-4 border-b-indigo-500/50">
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2 text-center md:text-left">Profit</p>
              <p className={`text-2xl font-black flex items-center justify-center md:justify-start gap-2 ${stats.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                <span className="text-lg">{getFlagEmoji(statsCurrency)}</span>
                {formatNumber(stats.totalProfit)}
              </p>
            </div>
            <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-[32px] border border-slate-800 shadow-2xl transition-all hover:scale-105">
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2 text-center md:text-left">Time</p>
              <p className="text-2xl font-black text-white flex items-center justify-center md:justify-start gap-2">
                <IconClock /> {stats.totalHours}h
              </p>
            </div>
            <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-[32px] border border-slate-800 shadow-2xl transition-all hover:scale-105 border-b-4 border-b-indigo-500/50">
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2 text-center md:text-left">Hourly</p>
              <p className={`text-2xl font-black flex items-center justify-center md:justify-start ${stats.hourlyRate >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {formatNumber(stats.hourlyRate)}
              </p>
            </div>
            <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-[32px] border border-slate-800 shadow-2xl transition-all hover:scale-105">
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2 text-center md:text-left">ROI</p>
              <p className={`text-2xl font-black flex items-center justify-center md:justify-start ${Number(stats.roi) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {stats.roi}%
              </p>
            </div>
          </div>
        </header>

        <nav className="flex gap-4 mb-10 bg-slate-900/40 p-2 rounded-2xl w-fit border border-slate-800 shadow-inner mx-auto md:mx-0">
          <button
            onClick={() => setActiveTab('list')}
            className={`px-12 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
              activeTab === 'list' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            HISTORY
          </button>
          <button
            onClick={() => { setActiveTab('add'); setEditingId(null); }}
            className={`px-12 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
              activeTab === 'add' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {editingId ? 'EDITING' : 'NEW ENTRY'}
          </button>
        </nav>

        <main>
          {activeTab === 'list' ? (
            <div className="space-y-6">
              {filteredSessions.length === 0 ? (
                <div className="text-center py-32 bg-slate-900/20 rounded-[48px] border-4 border-dotted border-slate-900">
                  <p className="text-slate-600 text-sm font-black italic tracking-widest opacity-40 uppercase">No Records Found</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredSessions.map(session => {
                    const profit = session.cashOut - session.buyIn;
                    const isWin = profit >= 0;
                    return (
                      <div key={session.id} className="bg-slate-900/80 rounded-[32px] p-8 border border-slate-800 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-8 transition-all hover:border-indigo-500/40 group relative overflow-hidden">
                        <div className={`absolute top-0 left-0 w-1.5 h-full ${isWin ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-4 flex-wrap">
                            <span className="bg-slate-800 text-slate-400 px-4 py-1.5 rounded-full text-[9px] font-black tracking-tighter uppercase border border-slate-700">
                              {formatTimeRange(session)}
                            </span>
                            <span className="font-black text-2xl text-white group-hover:text-indigo-300 transition-colors">{session.location}</span>
                            <span className="bg-indigo-900/20 text-indigo-400 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">
                              {session.gameType}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-6 font-bold">
                            <span className="flex items-center gap-2 bg-slate-950 px-3 py-2 rounded-xl">
                              <span className="text-lg">{getFlagEmoji(session.currency)}</span> {formatNumber(session.buyIn)} <span className="text-[9px] opacity-30 font-black">IN</span>
                            </span>
                            <span className="flex items-center gap-2 bg-slate-950 px-3 py-2 rounded-xl">
                              <span className="text-lg">{getFlagEmoji(session.currency)}</span> {formatNumber(session.cashOut)} <span className="text-[9px] opacity-30 font-black">OUT</span>
                            </span>
                            <span className="flex items-center gap-2 text-slate-400 border-l border-slate-800 pl-6 italic">
                              <IconClock /> {session.duration}h
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end border-t border-slate-800 md:border-0 pt-6 md:pt-0">
                          <div className={`text-right flex items-center gap-3 text-3xl font-black italic tracking-tighter ${isWin ? 'text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.2)]' : 'text-rose-400'}`}>
                            {isWin ? <IconTrendUp /> : <IconTrendDown />}
                            {isWin ? '+' : ''}{formatNumber(profit)}
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => editSession(session)} className="text-slate-500 hover:text-indigo-400 transition-all p-3.5 bg-slate-800/40 rounded-2xl hover:bg-slate-800 active:scale-90"><IconEdit /></button>
                            <button onClick={() => deleteSession(session.id)} className="text-slate-500 hover:text-rose-500 transition-all p-3.5 bg-slate-800/40 rounded-2xl hover:bg-slate-800 active:scale-90"><IconTrash /></button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              
              {/* 데이터 관리 영역 (기록 없어도 무조건 보이게 조건문 밖으로 뺌) */}
              <div className="mt-20 p-10 bg-slate-900/30 rounded-[48px] border-2 border-slate-800 flex flex-col md:flex-row items-center justify-between gap-8 shadow-inner">
                <div className="text-sm text-slate-600 font-black tracking-widest uppercase italic">
                  Data Management
                </div>
                <div className="flex flex-wrap justify-center gap-5">
                  <input type="file" accept=".json,.csv" onChange={handleImport} ref={fileInputRef} className="hidden" />
                  <button 
                    onClick={() => fileInputRef.current.click()}
                    className="flex items-center gap-3 px-8 py-4 bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-2xl text-xs font-black transition-all shadow-xl active:scale-95 uppercase border border-slate-700"
                  >
                    <IconUpload /> IMPORT CSV / JSON
                  </button>
                  <button 
                    onClick={handleExport}
                    className="flex items-center gap-3 px-8 py-4 bg-slate-800 hover:bg-emerald-600 text-slate-300 hover:text-white rounded-2xl text-xs font-black transition-all shadow-xl active:scale-95 uppercase border border-slate-700"
                  >
                    <IconDownload /> EXPORT BACKUP
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 rounded-[48px] p-12 border border-slate-800 max-w-3xl mx-auto shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-2.5 h-full bg-indigo-600"></div>
              <h2 className="text-3xl font-black mb-12 text-white tracking-tighter italic uppercase">
                {editingId ? 'UPDATE SESSION' : 'NEW ENTRY'}
              </h2>
              
              {formError && (
                <div className="bg-rose-950/40 text-rose-400 p-6 rounded-2xl mb-12 text-xs font-black border border-rose-900/50 shadow-lg animate-bounce">
                  ⚠️ {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Start Time</label>
                    <input type="datetime-local" name="startTime" value={formData.startTime} onChange={handleInputChange} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[24px] px-6 py-4 text-white focus:outline-none focus:border-indigo-500 font-bold transition-all" />
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">End Time</label>
                    <input type="datetime-local" name="endTime" value={formData.endTime} onChange={handleInputChange} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[24px] px-6 py-4 text-white focus:outline-none focus:border-indigo-500 font-bold transition-all" />
                  </div>
                  <div className="md:col-span-2 space-y-3">
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Location</label>
                    <input type="text" name="location" value={formData.location} onChange={handleInputChange} placeholder="Casino, Club, or Home" className="w-full bg-slate-950 border-2 border-slate-800 rounded-[24px] px-6 py-4 text-white focus:outline-none focus:border-indigo-500 font-bold transition-all" />
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Game Type</label>
                    <select name="gameType" value={formData.gameType} onChange={handleInputChange} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[24px] px-6 py-4 text-white focus:outline-none focus:border-indigo-500 font-bold appearance-none">
                      <option value="캐시">Cash Game</option>
                      <option value="토너먼트">Tournament</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Stakes</label>
                    <input type="text" name="stakes" value={formData.stakes} onChange={handleInputChange} placeholder="1/2, 5/10" className="w-full bg-slate-950 border-2 border-slate-800 rounded-[24px] px-6 py-4 text-white focus:outline-none focus:border-indigo-500 font-bold transition-all" />
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Currency</label>
                    <select name="currency" value={formData.currency} onChange={handleInputChange} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[24px] px-6 py-4 text-white focus:outline-none focus:border-indigo-500 font-bold appearance-none">
                      <option value="KRW">🇰🇷 KRW (원)</option>
                      <option value="TWD">🇹🇼 TWD (대만달러)</option>
                      <option value="USD">🇺🇸 USD (달러)</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Total Buy-In</label>
                    <input type="number" name="buyIn" value={formData.buyIn} onChange={handleInputChange} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[24px] px-6 py-4 text-white focus:outline-none focus:border-indigo-500 font-bold" />
                  </div>
                  <div className="md:col-span-2 space-y-3">
                    <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest ml-2">Final Cash-Out</label>
                    <input type="number" name="cashOut" value={formData.cashOut} onChange={handleInputChange} className="w-full bg-slate-950 border-2 border-indigo-500/50 rounded-[28px] px-8 py-8 text-indigo-400 focus:outline-none focus:border-indigo-500 font-black text-4xl shadow-2xl placeholder-indigo-900" placeholder="0" />
                  </div>
                </div>
                
                <div className="flex gap-6 pt-12">
                  <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-black py-7 rounded-[32px] transition-all shadow-2xl shadow-indigo-600/40 active:scale-95 text-2xl tracking-tighter uppercase">
                    {editingId ? 'Update Entry' : 'Save Session'}
                  </button>
                  {editingId && (
                    <button type="button" onClick={() => { setEditingId(null); setActiveTab('list'); }} className="bg-slate-800 hover:bg-slate-700 text-white font-black py-7 px-14 rounded-[32px] transition-all active:scale-95 shadow-xl border border-slate-700 uppercase">Cancel</button>
                  )}
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
