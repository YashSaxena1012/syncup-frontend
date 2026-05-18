import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function Home() {
  const [feeds, setFeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const processedRef = useRef(new Set());

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('feed:new', (feed) => {
      if (processedRef.current.has(feed._id)) return;
      processedRef.current.add(feed._id);
      setFeeds((prev) => [feed, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchFeeds = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_URL}/feed`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setFeeds(json.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeeds();
  }, [fetchFeeds]);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Coaching Feed</h1>
      <div style={styles.statusBar}>
        <span style={{ color: connected ? '#22c55e' : '#ef4444' }}>
          {connected ? '● Live' : '○ Disconnected'}
        </span>
        <button onClick={fetchFeeds} style={styles.refreshBtn}>
          Refresh
        </button>
      </div>

      {loading && <p style={styles.centerText}>Loading feeds...</p>}
      {error && (
        <div style={styles.errorBox}>
          <p>Error: {error}</p>
          <button onClick={fetchFeeds} style={styles.retryBtn}>Retry</button>
        </div>
      )}

      {!loading && !error && feeds.length === 0 && (
        <p style={styles.centerText}>No feeds yet. Go to Admin to add one.</p>
      )}

      <ul style={styles.feedList}>
        {feeds.map((feed) => (
          <li key={feed._id} style={styles.feedItem}>
            <p style={styles.message}>{feed.message}</p>
            <p style={styles.meta}>
              {feed.coachName} &middot; {new Date(feed.createdAt).toLocaleString()}
            </p>
          </li>
        ))}
      </ul>

      <a href="/admin" style={styles.adminLink}>Go to Admin</a>
    </div>
  );
}

const styles = {
  container: { maxWidth: 640, margin: '0 auto', padding: 24, fontFamily: 'system-ui, sans-serif' },
  title: { fontSize: 28, fontWeight: 700, marginBottom: 8 },
  statusBar: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 16, fontSize: 14,
  },
  refreshBtn: { background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, padding: '4px 12px', cursor: 'pointer' },
  centerText: { textAlign: 'center', color: '#6b7280', marginTop: 32 },
  errorBox: { background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6, padding: 12, marginBottom: 16 },
  retryBtn: { background: '#ef4444', color: '#fff', border: 'none', borderRadius: 4, padding: '4px 12px', cursor: 'pointer', marginTop: 8 },
  feedList: { listStyle: 'none', padding: 0, margin: 0 },
  feedItem: { background: '#f9fafb', borderRadius: 8, padding: 16, marginBottom: 12, border: '1px solid #e5e7eb' },
  message: { fontSize: 16, margin: '0 0 6px' },
  meta: { fontSize: 12, color: '#9ca3af', margin: 0 },
  adminLink: { display: 'block', textAlign: 'center', marginTop: 24, color: '#3b82f6' },
};
