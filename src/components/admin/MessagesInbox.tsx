import { useEffect, useState } from 'react';
import { Inbox, Mail, MailOpen, Phone, Reply, Trash2 } from 'lucide-react';
import type { Message } from '../../lib/types';
import { api } from '../../lib/api';
import Loader from '../Loader';

export default function MessagesInbox({ onCount }: { onCount: (n: number) => void }) {
  const [items, setItems] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchItems = async () => {
    try {
      const data = await api<Message[]>('/api/messages');
      setItems(data);
      onCount(data.filter((m) => !m.is_read).length);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = async (m: Message) => {
    try {
      await api('/api/messages', { method: 'PUT', body: { id: m.id, is_read: !m.is_read } });
      fetchItems();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    }
  };
  const remove = async (m: Message) => {
    if (!confirm(`Delete message from ${m.name}?`)) return;
    try {
      await api('/api/messages', { method: 'DELETE', body: { id: m.id } });
      fetchItems();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-3">
      {error && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-bone/15 py-20 text-mist">
          <Inbox className="h-10 w-10 text-tiger" /> No messages yet.
        </div>
      ) : (
        items.map((m) => (
          <div key={m.id} className={`rounded-3xl border p-5 transition md:p-6 ${m.is_read ? 'border-bone/5 bg-ink-2/50' : 'border-tiger/30 bg-ink-2'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  {!m.is_read && <span className="h-2 w-2 rounded-full bg-tiger" />}
                  <h4 className="font-semibold">{m.name}</h4>
                  {m.service && <span className="rounded-full bg-bone/5 px-2.5 py-0.5 text-xs capitalize text-bone/60">{m.service}</span>}
                </div>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-mist">
                  <a href={`mailto:${m.email}`} className="flex items-center gap-1 hover:text-tiger">
                    <Mail className="h-3.5 w-3.5" /> {m.email}
                  </a>
                  {m.phone && (
                    <a href={`tel:${m.phone}`} className="flex items-center gap-1 hover:text-tiger">
                      <Phone className="h-3.5 w-3.5" /> {m.phone}
                    </a>
                  )}
                  <span>{new Date(m.created_at).toLocaleString()}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <a href={`mailto:${m.email}?subject=Re: your project with Shad`} title="Reply" className="grid h-9 w-9 place-items-center rounded-full border border-bone/10 hover:border-tiger hover:text-tiger">
                  <Reply className="h-4 w-4" />
                </a>
                <button onClick={() => toggle(m)} title={m.is_read ? 'Mark unread' : 'Mark read'} className="grid h-9 w-9 place-items-center rounded-full border border-bone/10 hover:border-tiger hover:text-tiger">
                  {m.is_read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                </button>
                <button onClick={() => remove(m)} title="Delete" className="grid h-9 w-9 place-items-center rounded-full border border-bone/10 hover:border-red-500 hover:text-red-400">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-4 whitespace-pre-wrap leading-relaxed text-bone/80" dir="auto">{m.message}</p>
          </div>
        ))
      )}
    </div>
  );
}
