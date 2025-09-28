'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/contexts/AuthContext';
import { notesAPI, tenantAPI, Note } from '@/lib/api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle, Plus, Edit, Trash2, Crown } from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function DashboardPage() {
  const { user, logout, refreshUser } = useAuth();
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [showUpgradeAlert, setShowUpgradeAlert] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchNotes();
  }, [user, router]);

  const fetchNotes = async () => {
    try {
      const response = await notesAPI.getAllNotes();
      setNotes(response.notes || []);
    } catch (error: any) {
      toast.error('Failed to fetch notes');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.title.trim() || !newNote.content.trim()) return;

    try {
      const response = await notesAPI.createNote(newNote);
      setNotes([...notes, response.note]);
      setNewNote({ title: '', content: '' });
      setShowCreateForm(false);
      toast.success('Note created successfully!');
    } catch (error: any) {
      if (error.response?.status === 403) {
        setShowUpgradeAlert(true);
        toast.error('Note limit reached! Upgrade to Pro for unlimited notes.');
      } else {
        toast.error('Failed to create note');
      }
    }
  };

  const handleUpdateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNote) return;

    try {
      const response = await notesAPI.updateNote(editingNote.id, {
        title: editingNote.title,
        content: editingNote.content
      });
      setNotes(notes.map(note => note.id === editingNote.id ? response.note : note));
      setEditingNote(null);
      toast.success('Note updated successfully!');
    } catch (error) {
      toast.error('Failed to update note');
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      await notesAPI.deleteNote(id);
      setNotes(notes.filter(note => note.id !== id));
      toast.success('Note deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete note');
    }
  };

  const handleUpgrade = async () => {
    if (!user) return;
    
    try {
      const slug = user.email.includes('acme') ? 'acme' : 'globex';
      await tenantAPI.upgradeTenant(slug);
      toast.success('Successfully upgraded to Pro!');
      setShowUpgradeAlert(false);
      await refreshUser();
    } catch (error: any) {
      if (error.response?.status === 403) {
        toast.error('Only admins can upgrade the tenant');
      } else {
        toast.error('Failed to upgrade');
      }
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Upgrade Alert */}
        {showUpgradeAlert && (
          <Alert className="mb-6 border-yellow-200 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="flex items-center justify-between">
            <div className='flex flex-col'>
                <span className="text-yellow-800">
                You've reached your note limit. Upgrade to Pro for unlimited notes!
                </span>
                {
                user.role == "MEMBER" && <span>
                    (Only admins can upgrade the tenant)
                </span>
                }
            </div>
              <Button
                size="sm"
                onClick={handleUpgrade}
                className="ml-4"
                disabled={user.role !== 'ADMIN'}
              >
                <Crown className="h-4 w-4 mr-1" />
                Upgrade to Pro
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Create Note Button */}
        <div className="mb-6">
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Note
          </Button>
        </div>

        {/* Create Note Form */}
        {showCreateForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Create New Note</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateNote} className="space-y-4">
                <Input
                  placeholder="Note title"
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  required
                />
                <Textarea
                  placeholder="Note content"
                  value={newNote.content}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewNote({ ...newNote, content: e.target.value })}
                  rows={4}
                  required
                />
                <div className="flex space-x-2">
                  <Button type="submit">Create Note</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowCreateForm(false);
                      setNewNote({ title: '', content: '' });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Edit Note Form */}
        {editingNote && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Edit Note</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateNote} className="space-y-4">
                <Input
                  placeholder="Note title"
                  value={editingNote.title}
                  onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                  required
                />
                <Textarea
                  placeholder="Note content"
                  value={editingNote.content}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditingNote({ ...editingNote, content: e.target.value })}
                  rows={4}
                  required
                />
                <div className="flex space-x-2">
                  <Button type="submit">Update Note</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingNote(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Notes List */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {notes.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500">No notes yet. Create your first note!</p>
            </div>
          ) : (
            notes.map((note) => (
              <Card key={note.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{note.title}</CardTitle>
                      <CardDescription>
                        By {note.user?.name} • {new Date(note.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingNote(note)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteNote(note.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 line-clamp-3">{note.content}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}