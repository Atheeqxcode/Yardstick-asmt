"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './Dashboard.module.css';
import { jwtDecode } from 'jwt-decode';

interface Note {
  _id: string;
  content: string;
}

interface DecodedToken {
  userId: string;
  role: string;
  tenantId: string;
  slug: string;
}

export default function DashboardPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [content, setContent] = useState('');
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [tenantSlug, setTenantSlug] = useState('');
  const [isLoading, setIsLoading] = useState(true); // Add loading state
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const decodedToken = jwtDecode<DecodedToken>(token);
    setUserRole(decodedToken.role);
    setTenantSlug(decodedToken.slug);

    const fetchNotes = async () => {
      const res = await fetch('/api/notes', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setNotes(data);
      }
      setIsLoading(false); // Set loading to false after fetching
    };

    fetchNotes();
  }, [router]);

  if (isLoading) {
    return <div>Loading...</div>; // Render a loading indicator
  }

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content }),
    });

    if (res.ok) {
      const newNote = await res.json();
      setNotes([...notes, newNote]);
      setContent('');
      setShowUpgrade(false);
    } else if (res.status === 403) {
      setShowUpgrade(true);
    }
  };

  const handleDeleteNote = async (id: string) => {
    const token = localStorage.getItem('token');
    await fetch(`/api/notes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    setNotes(notes.filter((note) => note._id !== id));
  };

  const handleUpgrade = async () => {
    const token = localStorage.getItem('token');
    await fetch(`/api/tenants/${tenantSlug}/upgrade`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    setShowUpgrade(false);
    // Optionally, refetch notes or show a success message
  };

  return (
    <div className={styles.container}>
      <h1>Dashboard</h1>
      {showUpgrade && (
        <div className={styles.upgradeBanner}>
          <p>You have reached the limit for the FREE plan.</p>
          {userRole === 'ADMIN' && (
            <button onClick={handleUpgrade}>Upgrade to Pro</button>
          )}
        </div>
      )}
      <form onSubmit={handleCreateNote} className={styles.form}>
        <input
          type="text"
          placeholder="New note"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
        <button type="submit">Add Note</button>
      </form>
      <div className={styles.notesList}>
        {notes.map((note) => (
          <div key={note._id} className={styles.noteItem}>
            <p>{note.content}</p>
            <button onClick={() => handleDeleteNote(note._id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}