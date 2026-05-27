// app/invitation/[code]/RSVPForm.jsx
'use client';

import { useState, useEffect } from 'react';

const Icons = {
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
  Users: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  Message: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  ),
  Send: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
  ),
  Loading: () => (
    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  ),
  Calendar: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  Location: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
};

export default function RSVPForm({ code, initialRsvp, initialCount, initialNote }) {
  const [rsvp, setRsvp] = useState(initialRsvp || 'pending');
  const [count, setCount] = useState(initialCount || 1);
  const [note, setNote] = useState(initialNote || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [isSubmitted, setIsSubmitted] = useState(initialRsvp !== 'pending');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, rsvp, guestsCount: count, note }),
      });

      const data = await res.json();
      if (data.success) {
        setMessage(
          rsvp === 'confirmed' 
            ? 'Cảm ơn Anh/Chị! Hẹn gặp tại sự kiện Hồn Gốm.'
            : 'Đã ghi nhận. Hy vọng sẽ có cơ hội trong tương lai.'
        );
        setMessageType('success');
        setIsSubmitted(true);
      } else {
        setMessage(data.error || 'Có lỗi xảy ra, vui lòng thử lại.');
        setMessageType('error');
      }
    } catch (err) {
      setMessage('Không thể kết nối tới máy chủ.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Already submitted state */}
      {isSubmitted && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-100 rounded-full mb-3">
            <span className="text-emerald-600"><Icons.Check /></span>
          </div>
          <p className="text-sm font-medium text-emerald-800">Đã xác nhận thành công!</p>
          <p className="text-xs text-emerald-600 mt-1">
            {rsvp === 'confirmed' 
              ? `Rất mong được gặp Anh/Chị với ${count} người.`
              : 'Đã ghi nhận sự vắng mặt của Anh/Chị.'}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* RSVP Selection */}
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-wider text-slate-500 font-bold text-center">
            Xác nhận sự hiện diện của Anh/Chị
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setRsvp('confirmed');
                setIsSubmitted(false);
              }}
              className={`relative py-4 px-4 rounded-xl text-sm font-semibold transition-all border-2 ${
                rsvp === 'confirmed'
                  ? 'bg-emerald-500 text-white border-emerald-500 shadow-xl shadow-emerald-500/30'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 hover:shadow-md transition-all'
              }`}
            >
              <div className="flex flex-col items-center gap-2">
                <span className={rsvp === 'confirmed' ? 'text-white' : 'text-emerald-600'}>
                  <Icons.Check />
                </span>
                <span>Sẽ Tham Dự</span>
              </div>
              {rsvp === 'confirmed' && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-emerald-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs"><Icons.Check /></span>
                </div>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setRsvp('declined');
                setIsSubmitted(false);
              }}
              className={`relative py-4 px-4 rounded-xl text-sm font-semibold transition-all border-2 ${
                rsvp === 'declined'
                  ? 'bg-slate-700 text-white border-slate-700 shadow-xl shadow-slate-500/30'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-slate-50 hover:shadow-md transition-all'
              }`}
            >
              <div className="flex flex-col items-center gap-2">
                <span className={rsvp === 'declined' ? 'text-white' : 'text-slate-500'}>
                  <Icons.X />
                </span>
                <span>Không Thể Đến</span>
              </div>
              {rsvp === 'declined' && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs"><Icons.Check /></span>
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Guest Count (only for confirmed) */}
        {rsvp === 'confirmed' && (
          <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 space-y-3 animate-fade-in">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
              <span className="text-amber-600"><Icons.Users /></span>
              Số lượng khách (bao gồm Anh/Chị)
            </label>
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setCount(Math.max(1, count - 1))}
                className="w-10 h-10 rounded-full bg-white border border-amber-200 text-amber-700 font-bold hover:bg-amber-100 transition-colors flex items-center justify-center"
              >
                -
              </button>
              <span className="text-3xl font-bold text-amber-700 w-12 text-center">{count}</span>
              <button
                type="button"
                onClick={() => setCount(Math.min(5, count + 1))}
                className="w-10 h-10 rounded-full bg-white border border-amber-200 text-amber-700 font-bold hover:bg-amber-100 transition-colors flex items-center justify-center"
              >
                +
              </button>
            </div>
            <p className="text-xs text-center text-amber-700">
              {count === 1 ? '1 người tham dự' : `${count} người tham dự`}
            </p>
          </div>
        )}

        {/* Note */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
            <span className="text-slate-400"><Icons.Message /></span>
            Lời nhắn (tùy chọn)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 300))}
            placeholder="Ví dụ: Ăn chay, dị ứng hải sản, cần hỗ trợ đặc biệt..."
            rows={3}
            className="w-full p-4 border border-slate-200 rounded-2xl bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition-all resize-none shadow-inner"
          />
          <p className="text-xs text-right text-slate-400 font-medium">{note.length}/300</p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || (rsvp !== 'pending' && isSubmitted)}
          className="w-full py-4 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white rounded-2xl font-bold transition-all shadow-xl shadow-orange-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
        >
          {loading ? (
            <><Icons.Loading /> Đang gửi...</>
          ) : (
            <><Icons.Send /> {isSubmitted ? 'Cập nhật xác nhận' : 'Gửi Xác Nhận'}</>
          )}
        </button>

        {/* Message */}
        {message && (
          <div className={`p-4 rounded-xl text-center animate-fade-in ${
            messageType === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            <p className="text-sm font-medium">{message}</p>
          </div>
        )}
      </form>
    </div>
  );
}
