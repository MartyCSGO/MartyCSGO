import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'sonner';
import { MessageSquare, Plus, Send } from 'lucide-react';

const Tickets = () => {
  const { user, token } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [newTicket, setNewTicket] = useState({ subject: '', message: '' });
  const [replyMessage, setReplyMessage] = useState('');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await axios.get(`${API}/tickets/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTickets(res.data);
    } catch (error) {
      toast.error('Eroare la încărcarea ticketelor');
    } finally {
      setLoading(false);
    }
  };

  const createTicket = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/tickets`, newTicket, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Ticket creat cu succes!');
      setShowCreate(false);
      setNewTicket({ subject: '', message: '' });
      fetchTickets();
    } catch (error) {
      toast.error('Eroare la crearea ticketului');
    }
  };

  const replyToTicket = async (ticketId) => {
    if (!replyMessage.trim()) return;

    try {
      await axios.post(
        `${API}/tickets/${ticketId}/respond`,
        { message: replyMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Răspuns trimis!');
      setReplyMessage('');
      fetchTickets();
      // Refresh selected ticket
      const updatedTicket = tickets.find(t => t.id === ticketId);
      if (updatedTicket) {
        const res = await axios.get(`${API}/tickets/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const refreshedTicket = res.data.find(t => t.id === ticketId);
        setSelectedTicket(refreshedTicket);
      }
    } catch (error) {
      toast.error('Eroare la trimiterea răspunsului');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'bg-green-600';
      case 'in_progress':
        return 'bg-yellow-600';
      case 'closed':
        return 'bg-gray-600';
      default:
        return 'bg-gray-600';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'open':
        return 'Deschis';
      case 'in_progress':
        return 'În Progres';
      case 'closed':
        return 'Închis';
      default:
        return status;
    }
  };

  return (
    <div className="pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-5xl font-bold neon-red" data-testid="tickets-title">Tickete Suport</h1>
          <Button
            onClick={() => setShowCreate(true)}
            className="bg-red-600 hover:bg-red-700 neon-glow"
            data-testid="create-ticket-button"
          >
            <Plus className="w-4 h-4 mr-2" />
            Ticket Nou
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="text-red-500 text-xl animate-pulse">Loading...</div>
          </div>
        ) : tickets.length === 0 ? (
          <Card className="glass-red p-12 text-center" data-testid="no-tickets">
            <MessageSquare className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Nu ai încă tickete</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tickets.map((ticket) => (
              <Card
                key={ticket.id}
                className="glass-red p-6 cursor-pointer hover:scale-105 transition-transform"
                onClick={() => setSelectedTicket(ticket)}
                data-testid={`ticket-card-${ticket.id}`}
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold text-white" data-testid="ticket-subject">{ticket.subject}</h3>
                    <Badge className={getStatusColor(ticket.status)} data-testid="ticket-status">
                      {getStatusText(ticket.status)}
                    </Badge>
                  </div>
                  <p className="text-gray-400 line-clamp-2">{ticket.message}</p>
                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span>#{ticket.id.slice(0, 8)}</span>
                    <span>{new Date(ticket.created_at).toLocaleDateString('ro-RO')}</span>
                  </div>
                  {ticket.responses && ticket.responses.length > 0 && (
                    <Badge className="bg-blue-600">{ticket.responses.length} răspunsuri</Badge>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create Ticket Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="bg-gray-900 border-red-500/30" data-testid="create-ticket-dialog">
          <DialogHeader>
            <DialogTitle className="text-2xl neon-red">Ticket Nou</DialogTitle>
          </DialogHeader>
          <form onSubmit={createTicket} className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Subiect</label>
              <Input
                value={newTicket.subject}
                onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                required
                className="bg-gray-800 border-gray-700"
                placeholder="De exemplu: Problemă cu serverul"
                data-testid="create-ticket-subject-input"
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Mesaj</label>
              <Textarea
                value={newTicket.message}
                onChange={(e) => setNewTicket({ ...newTicket, message: e.target.value })}
                required
                rows={6}
                className="bg-gray-800 border-gray-700"
                placeholder="Descrie problema ta..."
                data-testid="create-ticket-message-input"
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 neon-glow"
              data-testid="create-ticket-submit-button"
            >
              Creează Ticket
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Ticket Dialog */}
      <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
        <DialogContent className="bg-gray-900 border-red-500/30 max-w-3xl max-h-[80vh] overflow-y-auto" data-testid="view-ticket-dialog">
          {selectedTicket && (
            <>
              <DialogHeader>
                <div className="flex justify-between items-start">
                  <DialogTitle className="text-2xl neon-red">{selectedTicket.subject}</DialogTitle>
                  <Badge className={getStatusColor(selectedTicket.status)}>
                    {getStatusText(selectedTicket.status)}
                  </Badge>
                </div>
                <p className="text-gray-500 text-sm">#{selectedTicket.id}</p>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Original Message */}
                <Card className="glass p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center flex-shrink-0">
                      {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-white">{user?.username}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(selectedTicket.created_at).toLocaleString('ro-RO')}
                        </span>
                      </div>
                      <p className="text-gray-300">{selectedTicket.message}</p>
                    </div>
                  </div>
                </Card>

                {/* Responses */}
                {selectedTicket.responses && selectedTicket.responses.map((response, idx) => (
                  <Card key={idx} className={response.is_admin ? 'glass-red p-4' : 'glass p-4'}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 ${response.is_admin ? 'bg-purple-600' : 'bg-red-600'} rounded-full flex items-center justify-center flex-shrink-0`}>
                        {response.username?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white">{response.username}</span>
                            {response.is_admin && <Badge className="bg-purple-600 text-xs">Admin</Badge>}
                          </div>
                          <span className="text-xs text-gray-500">
                            {new Date(response.created_at).toLocaleString('ro-RO')}
                          </span>
                        </div>
                        <p className="text-gray-300">{response.message}</p>
                      </div>
                    </div>
                  </Card>
                ))}

                {/* Reply Section */}
                {selectedTicket.status !== 'closed' && (
                  <div className="flex gap-2">
                    <Textarea
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="Scrie un răspuns..."
                      className="bg-gray-800 border-gray-700"
                      rows={3}
                      data-testid="reply-message-input"
                    />
                    <Button
                      onClick={() => replyToTicket(selectedTicket.id)}
                      disabled={!replyMessage.trim()}
                      className="bg-red-600 hover:bg-red-700"
                      data-testid="reply-submit-button"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Tickets;
