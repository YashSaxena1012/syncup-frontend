import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function Admin() {
  const [message, setMessage] = useState('');
  const [coachName, setCoachName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || !coachName.trim()) return;

    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch(`${API_URL}/feed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message.trim(), coachName: coachName.trim() }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${res.status}`);
      }

      setResult({ type: 'success', text: 'Feed posted successfully!' });
      setMessage('');
      setCoachName('');
    } catch (err) {
      setResult({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Admin — Add Feed</h1>

      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>
          Coach Name
          <input
            style={styles.input}
            value={coachName}
            onChange={(e) => setCoachName(e.target.value)}
            placeholder="Enter coach name"
            disabled={submitting}
          />
        </label>

        <label style={styles.label}>
          Message
          <textarea
            style={{ ...styles.input, minHeight: 80, resize: 'vertical' }}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter feed message"
            disabled={submitting}
          />
        </label>

        <button
          type="submit"
          style={{
            ...styles.submitBtn,
            opacity: submitting || !message.trim() || !coachName.trim() ? 0.6 : 1,
          }}
          disabled={submitting || !message.trim() || !coachName.trim()}
        >
          {submitting ? 'Posting...' : 'Post Feed'}
        </button>
      </form>

      {result && (
        <div style={{
          ...styles.resultBox,
          background: result.type === 'success' ? '#f0fdf4' : '#fef2f2',
          borderColor: result.type === 'success' ? '#bbf7d0' : '#fecaca',
          color: result.type === 'success' ? '#166534' : '#991b1b',
        }}>
          {result.text}
        </div>
      )}

      <a href="/" style={styles.homeLink}>Back to Feed</a>
    </div>
  );
}

const styles = {
  container: { maxWidth: 480, margin: '0 auto', padding: 24, fontFamily: 'system-ui, sans-serif' },
  title: { fontSize: 28, fontWeight: 700, marginBottom: 16 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  label: { fontSize: 14, fontWeight: 500, display: 'flex', flexDirection: 'column', gap: 4 },
  input: { padding: 10, border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14, fontFamily: 'inherit' },
  submitBtn: {
    background: '#22c55e', color: '#fff', border: 'none', borderRadius: 6,
    padding: '10px 0', fontSize: 15, fontWeight: 600, cursor: 'pointer',
  },
  resultBox: {
    marginTop: 16, padding: 12, borderRadius: 6, border: '1px solid',
    fontSize: 14, textAlign: 'center',
  },
  homeLink: { display: 'block', textAlign: 'center', marginTop: 20, color: '#3b82f6' },
};
