'use client';

import { useState, useEffect, useCallback } from 'react';

// ============ COMPONENTS ============

// Icon Components (Inline SVG)
const Icons = {
  Users: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  Check: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  X: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  Clock: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  Copy: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  ),
  Refresh: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  ),
  Logout: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
  Search: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  Plus: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  ),
  Trash: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  ),
  Link: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  ),
  Loading: () => (
    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  ),
  Pottery: () => (
    <svg className="w-8 h-8" viewBox="0 0 64 64" fill="currentColor">
      <path d="M32 8c-8 0-14 4-16 10-2-2-4-4-8-4-6 0-10 6-8 12 2 6 8 8 14 8h32c6 0 12-2 14-8 2-6-2-12-8-12-4 0-6 2-8 4-2-6-8-10-16-10zm-4 20v20c0 2-2 4-4 4h16c-2 0-4-2-4-4V28c0-4-4-8-8-8s-8 4-8 8z"/>
    </svg>
  )
};

// Toast Notification Component
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'bg-emerald-500' : type === 'error' ? 'bg-red-500' : 'bg-amber-500';
  const icon = type === 'success' ? <Icons.Check /> : type === 'error' ? <Icons.X /> : <Icons.Clock />;

  return (
    <div className={`fixed bottom-4 right-4 ${bgColor} text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slide-up z-50`}>
      {icon}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 hover:opacity-70 transition-opacity">
        <Icons.X />
      </button>
    </div>
  );
}

// Stat Card Component
function StatCard({ icon, label, value, subtext, colorClass, bgClass }) {
  return (
    <div className={`${bgClass} p-5 rounded-xl border border-opacity-20 ${colorClass} transition-all hover:scale-[1.02] hover:shadow-md`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs uppercase tracking-wider font-semibold ${colorClass} opacity-80`}>{label}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
          {subtext && <p className="text-xs mt-1 opacity-70">{subtext}</p>}
        </div>
        <div className={`${colorClass} bg-opacity-20 p-2 rounded-lg`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// Guest Row Component
function GuestRow({ guest, onCopy, copiedId, baseUrl }) {
  const statusConfig = {
    confirmed: { label: 'Sẽ tham dự', bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-200' },
    declined: { label: 'Không tham dự', bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200' },
    pending: { label: 'Chưa phản hồi', bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200' }
  };
  
  const status = statusConfig[guest.rsvp] || statusConfig.pending;
  const guestLink = `${baseUrl}/invitation/${guest.code}`;

  return (
    <tr className="group hover:bg-slate-50/80 transition-colors">
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-orange-500/20">
            {guest.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-800">{guest.name}</p>
            {guest.company && <p className="text-xs text-slate-500">{guest.company}</p>}
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={guestLink}
            className="text-xs font-mono bg-slate-100 px-3 py-2 rounded-lg border border-slate-200 w-64 truncate focus:outline-none"
          />
          <button
            onClick={() => onCopy(guest.code)}
            className={`p-2 rounded-lg transition-all ${
              copiedId === guest.code
                ? 'bg-emerald-500 text-white shadow-md'
                : 'bg-[#B2533E] text-white hover:bg-[#994331] shadow-sm'
            }`}
            title="Sao chép link"
          >
            {copiedId === guest.code ? <Icons.Check /> : <Icons.Copy />}
          </button>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${status.bg} ${status.text} ${status.border}`}>
          {guest.rsvp === 'confirmed' && <span className="mr-1"><Icons.Check /></span>}
          {guest.rsvp === 'declined' && <span className="mr-1"><Icons.X /></span>}
          {guest.rsvp === 'pending' && <span className="mr-1"><Icons.Clock /></span>}
          {status.label}
        </span>
      </td>
      <td className="px-4 py-4 text-center">
        <span className="font-semibold text-slate-700">
          {guest.rsvp === 'confirmed' ? (
            <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded text-sm">{guest.guestsCount}</span>
          ) : '-'}
        </span>
      </td>
      <td className="px-4 py-4 max-w-[200px]">
        <p className="text-xs text-slate-500 truncate italic" title={guest.note || 'Không có ghi chú'}>
          {guest.note || <span className="text-slate-300">Không có</span>}
        </p>
      </td>
      <td className="px-4 py-4 text-right">
        <p className="text-xs text-slate-400">
          {new Date(guest.updatedAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}
        </p>
        <p className="text-[10px] text-slate-300">
          {new Date(guest.updatedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </td>
    </tr>
  );
}

// Add Guest Modal Component
function AddGuestModal({ isOpen, onClose, onAdd }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    
    setLoading(true);
    try {
      await onAdd({ code: code.trim(), name: name.trim(), company: company.trim() });
      setCode('');
      setName('');
      setCompany('');
      onClose();
    } catch (err) {
      // Error handled by parent
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-orange-500 to-rose-500 p-6 text-white">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Icons.Plus />
            Thêm Khách Mời Mới
          </h3>
          <p className="text-sm text-white/80 mt-1">Nhập thông tin khách mời thủ công</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Mã thiệp *</label>
            <input
              type="text"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="VD: HG-001"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition-all bg-slate-50/50"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Tên khách mời *</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="VD: Nguyễn Văn A"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition-all bg-slate-50/50"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Công ty / Tổ chức</label>
            <input
              type="text"
              value={company}
              onChange={e => setCompany(e.target.value)}
              placeholder="VD: Công ty Gốm Việt"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition-all bg-slate-50/50"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-slate-300 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading || !code.trim() || !name.trim()}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-xl font-medium hover:from-orange-600 hover:to-rose-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20"
            >
              {loading ? <><Icons.Loading /> Đang thêm...</> : <><Icons.Plus /> Thêm khách mời</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============ MAIN ADMIN PAGE ============

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [guests, setGuests] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRsvp, setFilterRsvp] = useState('all');
  const [syncStatus, setSyncStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [toast, setToast] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Auto-detect domain on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setBaseUrl(window.location.origin);
    }
  }, []);

  // Check for saved session
  useEffect(() => {
    const savedPassword = sessionStorage.getItem('admin_pwd');
    if (savedPassword) {
      handleLogin(null, savedPassword);
    }
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
  }, []);

  const handleLogin = async (e, savedPwd) => {
    if (e) e.preventDefault();
    const pwdToTry = savedPwd || password;
    if (!pwdToTry) return;
    
    setLoginLoading(true);

    try {
      const res = await fetch(`/api/admin/guests?password=${encodeURIComponent(pwdToTry)}`);
      const data = await res.json();

      if (res.ok && data.success) {
        setGuests(data.guests || []);
        setIsAuthorized(true);
        sessionStorage.setItem('admin_pwd', pwdToTry);
        showToast('Đăng nhập thành công!', 'success');
      } else {
        showToast(data.error || 'Sai mật khẩu!', 'error');
        sessionStorage.removeItem('admin_pwd');
      }
    } catch (err) {
      showToast('Không thể kết nối đến máy chủ.', 'error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_pwd');
    setIsAuthorized(false);
    setGuests([]);
    setPassword('');
    showToast('Đã đăng xuất', 'info');
  };

  const triggerSync = async () => {
    setSyncStatus('Đang đồng bộ từ Google Sheet...');
    try {
      const res = await fetch('/api/sync');
      const data = await res.json();
      if (data.success) {
        setSyncStatus('Đồng bộ hoàn tất!');
        handleLogin(null, sessionStorage.getItem('admin_pwd'));
        showToast(data.message || 'Đồng bộ thành công!', 'success');
      } else {
        setSyncStatus('Đồng bộ thất bại');
        showToast(data.error || 'Đồng bộ thất bại', 'error');
      }
    } catch (err) {
      setSyncStatus('Có lỗi xảy ra');
      showToast('Có lỗi xảy ra khi kết nối.', 'error');
    }
    setTimeout(() => setSyncStatus(''), 4000);
  };

  const handleCopyLink = (code) => {
    const fullLink = `${baseUrl}/invitation/${code}`;
    navigator.clipboard.writeText(fullLink).then(() => {
      setCopiedId(code);
      showToast('Đã sao chép link!', 'success');
      setTimeout(() => setCopiedId(''), 2000);
    });
  };

  const handleAddGuest = async (guestData) => {
    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([guestData]),
      });
      const data = await res.json();
      
      if (data.success) {
        handleLogin(null, sessionStorage.getItem('admin_pwd'));
        showToast('Thêm khách mời thành công!', 'success');
      } else {
        showToast(data.error || 'Có lỗi xảy ra', 'error');
      }
    } catch (err) {
      showToast('Không thể thêm khách mời.', 'error');
    }
  };

  // Statistics
  const totalGuests = guests.length;
  const confirmedList = guests.filter(g => g.rsvp === 'confirmed');
  const attendingPeople = confirmedList.reduce((sum, g) => sum + (g.guestsCount || 1), 0);
  const declinedCount = guests.filter(g => g.rsvp === 'declined').length;
  const pendingCount = guests.filter(g => g.rsvp === 'pending').length;
  const confirmationRate = totalGuests > 0 ? Math.round(((confirmedList.length + declinedCount) / totalGuests) * 100) : 0;

  // Filter guests
  const filteredGuests = guests.filter(g => {
    const matchesSearch = g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (g.company && g.company.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = filterRsvp === 'all' || g.rsvp === filterRsvp;
    return matchesSearch && matchesFilter;
  });

  // ============ LOGIN SCREEN ============
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-rose-50 flex items-center justify-center p-4">
        {/* Background decorations */}
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-orange-500/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-teal-500/10 rounded-full blur-3xl -z-10"></div>
        
        <div className="w-full max-w-md">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-rose-500 rounded-3xl shadow-xl shadow-orange-500/20 mb-4 text-white">
              <Icons.Pottery />
            </div>
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-rose-500 tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>HỒN GỐM</h1>
            <p className="text-xs uppercase tracking-widest text-teal-600 mt-2 font-medium">Trang Quản Trị Thiệp Mời</p>
          </div>

          {/* Login Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-stone-100 overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-rose-500 p-1">
              <div className="bg-white p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-1">Xác thực quản trị</h2>
                <p className="text-sm text-slate-500 mb-6 font-medium">Nhập mật khẩu để truy cập hệ thống</p>
                
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <input
                      type="password"
                      placeholder="Nhập mật khẩu quản trị"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm text-center focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition-all bg-white/50 backdrop-blur-sm"
                      autoFocus
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loginLoading || !password.trim()}
                    className="w-full py-3 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-orange-500/30"
                  >
                    {loginLoading ? (
                      <><Icons.Loading /> Đang xác thực...</>
                    ) : (
                      <>Đăng Nhập</>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-6 font-medium">
            © 2026 Ban Tổ Chức Chương Trình Nghệ Thuật Hồn Gốm
          </p>
        </div>

        {/* Toast */}
        {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      </div>
    );
  }

  // ============ DASHBOARD ============
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-rose-50 text-slate-800">
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-md border-b border-white/50 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                <span className="text-white"><Icons.Pottery /></span>
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-rose-500" style={{ fontFamily: 'var(--font-display)' }}>Hồn Gốm</h1>
                <p className="text-xs text-slate-500 font-medium">Bảng quản trị thiệp mời</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                onClick={triggerSync}
                disabled={!!syncStatus}
                className="flex-1 md:flex-none px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-white text-sm font-medium rounded-xl shadow-md shadow-teal-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {syncStatus ? <Icons.Loading /> : <Icons.Refresh />}
                <span className="hidden sm:inline">{syncStatus || 'Đồng bộ Sheet'}</span>
                <span className="sm:hidden">{syncStatus || 'Sync'}</span>
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex-1 md:flex-none px-4 py-2.5 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white text-sm font-medium rounded-xl shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2"
              >
                <Icons.Plus />
                <span className="hidden sm:inline">Thêm khách</span>
              </button>
              <button
                onClick={handleLogout}
                className="p-2.5 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-xl transition-colors bg-white/50"
                title="Đăng xuất"
              >
                <Icons.Logout />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
        
        {/* Sync Status Banner */}
        {syncStatus && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 animate-pulse">
            <Icons.Loading />
            <span className="text-sm font-medium text-amber-800">{syncStatus}</span>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            icon={<Icons.Users />}
            label="Tổng khách mời"
            value={totalGuests}
            subtext={`${confirmationRate}% phản hồi`}
            colorClass="text-orange-500"
            bgClass="bg-orange-500/10"
          />
          <StatCard
            icon={<Icons.Check />}
            label="Sẽ tham dự"
            value={attendingPeople}
            subtext={`${confirmedList.length} thiệp`}
            colorClass="text-emerald-600"
            bgClass="bg-emerald-50"
          />
          <StatCard
            icon={<Icons.X />}
            label="Không tham dự"
            value={declinedCount}
            subtext="thiệp"
            colorClass="text-red-600"
            bgClass="bg-red-50"
          />
          <StatCard
            icon={<Icons.Clock />}
            label="Chưa phản hồi"
            value={pendingCount}
            subtext="thiệp"
            colorClass="text-slate-500"
            bgClass="bg-slate-100"
          />
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white/60 shadow-xl shadow-slate-200/50 p-4 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
              <Icons.Search />
            </div>
            <input
              type="text"
              placeholder="Tìm theo tên hoặc công ty..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition-all bg-white/50"
            />
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            {[
              { key: 'all', label: 'Tất cả', color: 'bg-stone-500' },
              { key: 'confirmed', label: 'Tham dự', color: 'bg-emerald-600' },
              { key: 'declined', label: 'Không đi', color: 'bg-red-600' },
              { key: 'pending', label: 'Chờ', color: 'bg-amber-500' }
            ].map(filter => (
              <button
                key={filter.key}
                onClick={() => setFilterRsvp(filter.key)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  filterRsvp === filter.key
                    ? `${filter.color} text-white shadow-md`
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Guest Table */}
        <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white/60 shadow-xl shadow-slate-200/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gradient-to-r from-orange-50/50 to-rose-50/50 border-b border-slate-100">
                  <th className="px-4 py-4 text-xs uppercase tracking-wider font-bold text-slate-600">Khách mời</th>
                  <th className="px-4 py-4 text-xs uppercase tracking-wider font-bold text-slate-600">Link thiệp</th>
                  <th className="px-4 py-4 text-xs uppercase tracking-wider font-bold text-slate-600">Trạng thái</th>
                  <th className="px-4 py-4 text-xs uppercase tracking-wider font-bold text-slate-600 text-center">SL</th>
                  <th className="px-4 py-4 text-xs uppercase tracking-wider font-bold text-slate-600">Ghi chú</th>
                  <th className="px-4 py-4 text-xs uppercase tracking-wider font-bold text-slate-600 text-right">Cập nhật</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGuests.length > 0 ? (
                  filteredGuests.map((guest) => (
                    <GuestRow
                      key={guest._id}
                      guest={guest}
                      onCopy={handleCopyLink}
                      copiedId={copiedId}
                      baseUrl={baseUrl}
                    />
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-12">
                      <div className="text-slate-400 flex flex-col items-center">
                        <Icons.Users />
                        <p className="mt-2 text-sm font-medium">Không tìm thấy kết quả phù hợp</p>
                        <p className="text-xs mt-1">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {/* Table Footer */}
          {filteredGuests.length > 0 && (
            <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 text-xs text-slate-500 flex justify-between items-center font-medium">
              <span>Hiển thị {filteredGuests.length} / {totalGuests} khách mời</span>
              <span className="flex items-center gap-1">
                <Icons.Link />
                Click nút sao chép để lấy link thiệp gửi khách
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="text-center py-6 text-xs text-slate-400 font-medium">
          <p>© 2026 Ban Tổ Chức Chương Trình Nghệ Thuật Hồn Gốm</p>
        </footer>
      </main>

      {/* Add Guest Modal */}
      <AddGuestModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddGuest}
      />

      {/* Toast */}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
