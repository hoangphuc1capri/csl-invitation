// app/invitation/[code]/RSVPForm.jsx
'use client';

import { useState } from 'react';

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
            ? 'Cảm ơn! Hẹn gặp tại Hồn Gốm.'
            : 'Đã ghi nhận.'
        );
        setMessageType('success');
        setIsSubmitted(true);
      } else {
        setMessage(data.error || 'Có lỗi xảy ra.');
        setMessageType('error');
      }
    } catch (err) {
      setMessage('Không thể kết nối.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Already submitted state */}
      {isSubmitted && (
        <div className="text-center py-3" style={{ color: '#738A7C' }}>
          <p className="text-sm font-medium">✓ {rsvp === 'confirmed' ? 'Đã xác nhận' : 'Đã ghi nhận'}</p>
          {rsvp === 'confirmed' && (
            <p className="text-xs mt-1" style={{ color: '#9A8B7A' }}>
              {count} người tham dự
            </p>
          )}
        </div>
      )}

      {/* RSVP Selection - Minimal buttons */}
      <div className="flex justify-center gap-4">
        <button
          type="button"
          onClick={() => { setRsvp('confirmed'); setIsSubmitted(false); }}
          className={`px-6 py-3 rounded-full text-sm font-medium transition-all border ${
            rsvp === 'confirmed'
              ? 'text-white border-transparent'
              : 'border-current hover:opacity-80'
          }`}
          style={{ 
            background: rsvp === 'confirmed' ? '#B56543' : 'transparent',
            color: rsvp === 'confirmed' ? 'white' : '#8B6B4F',
            borderColor: '#B56543'
          }}
        >
          Tham dự
        </button>
        <button
          type="button"
          onClick={() => { setRsvp('declined'); setIsSubmitted(false); }}
          className="px-6 py-3 rounded-full text-sm font-medium transition-all border"
          style={{ 
            background: rsvp === 'declined' ? '#9A8B7A' : 'transparent',
            color: rsvp === 'declined' ? 'white' : '#9A8B7A',
            borderColor: '#9A8B7A'
          }}
        >
          Không đến
        </button>
      </div>

      {/* Guest Count */}
      {rsvp === 'confirmed' && (
        <div className="text-center py-3">
          <p className="text-xs mb-2" style={{ color: '#9A8B7A' }}>Số người</p>
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setCount(Math.max(1, count - 1))}
              className="w-8 h-8 rounded-full flex items-center justify-center font-bold"
              style={{ background: 'rgba(181, 101, 67, 0.15)', color: '#B56543' }}
            >
              -
            </button>
            <span className="text-2xl font-bold w-8 text-center" style={{ color: '#B56543' }}>{count}</span>
            <button
              type="button"
              onClick={() => setCount(Math.min(5, count + 1))}
              className="w-8 h-8 rounded-full flex items-center justify-center font-bold"
              style={{ background: 'rgba(181, 101, 67, 0.15)', color: '#B56543' }}
            >
              +
            </button>
          </div>
        </div>
      )}

      {/* Note */}
      <div>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 200))}
          placeholder="Lời nhắn bạn muốn gửi cho chương trình"
          rows={2}
          className="w-full p-3 rounded-xl text-sm text-center focus:outline-none resize-none"
          style={{ 
            background: 'rgba(247, 243, 237, 0.3)',
            border: '1px solid rgba(181, 101, 67, 0.2)',
            color: '#5D4E3C'
          }}
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-xl font-semibold text-white transition-all"
        style={{ background: '#B56543' }}
      >
        {loading ? 'Đang gửi...' : 'Xác nhận'}
      </button>

      {/* Message */}
      {message && (
        <p className="text-center text-sm" style={{ color: messageType === 'success' ? '#8BA090' : '#D45D3B' }}>
          {message}
        </p>
      )}
    </form>
  );
}
