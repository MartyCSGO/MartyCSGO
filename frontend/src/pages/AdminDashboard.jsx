import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { Card } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'sonner';
import { Users, DollarSign, Server, MessageSquare, Plus, Tag, Trash2 } from 'lucide-react';
import { Navigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user, token } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [allTickets, setAllTickets] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [showCreateCoupon, setShowCreateCoupon] = useState(false);
  const [newCoupon, setNewCoupon] = useState({ code: '', discount_percent: 10, expiry_days: 30, max_uses: 100 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.is_admin) {
      fetchAdminData();
    }
  }, [user]);

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes, ticketsRes, couponsRes] = await Promise.all([
        axios.get(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/admin/users`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/tickets/all`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/admin/coupons`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setAllTickets(ticketsRes.data);
      setCoupons(couponsRes.data);
    } catch (error) {
      toast.error('Eroare la încărcarea datelor admin');
    } finally {
      setLoading(false);
    }
  };

  const createCoupon = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${API}/admin/coupons`,
        newCoupon,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Cupon creat cu succes!');
      setShowCreateCoupon(false);
      setNewCoupon({ code: '', discount_percent: 10, expiry_days: 30, max_uses: 100 });
      fetchAdminData();
    } catch (error) {
      toast.error('Eroare la crearea cuponului');
    }
  };

  const toggleCoupon = async (couponId, active) => {
    try {
      await axios.patch(
        `${API}/admin/coupons/${couponId}`,
        { active: !active },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Status cupon actualizat!');
      fetchAdminData();
    } catch (error) {
      toast.error('Eroare la actualizarea cuponului');
    }
  };

  if (!user?.is_admin) {
    return <Navigate to="/" />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-red-500 text-2xl animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-5xl font-bold neon-red" data-testid="admin-title">Dashboard Admin</h1>
          <Badge className="bg-purple-600">Administrator</Badge>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="glass-red p-6" data-testid="stat-users">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Utilizatori</p>
                <p className="text-3xl font-bold text-white">{stats?.total_users || 0}</p>
              </div>
              <Users className="w-12 h-12 text-red-500" />
            </div>
          </Card>

          <Card className="glass-red p-6" data-testid="stat-orders">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Comenzi</p>
                <p className="text-3xl font-bold text-white">{stats?.total_orders || 0}</p>
              </div>
              <DollarSign className="w-12 h-12 text-red-500" />
            </div>
          </Card>

          <Card className="glass-red p-6" data-testid="stat-revenue">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Venituri Totale</p>
                <p className="text-3xl font-bold text-white">${stats?.total_revenue?.toFixed(2) || '0.00'}</p>
              </div>
              <DollarSign className="w-12 h-12 text-red-500" />
            </div>
          </Card>

          <Card className="glass-red p-6" data-testid="stat-tickets">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Tickete Deschise</p>
                <p className="text-3xl font-bold text-white">{stats?.pending_tickets || 0}</p>
              </div>
              <MessageSquare className="w-12 h-12 text-red-500" />
            </div>
          </Card>
        </div>

        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-3 bg-gray-800 mb-12">
            <TabsTrigger value="users" data-testid="tab-users">Utilizatori</TabsTrigger>
            <TabsTrigger value="tickets" data-testid="tab-tickets">Tickete</TabsTrigger>
            <TabsTrigger value="coupons" data-testid="tab-coupons">Cupoane</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card className="glass-red p-6">
              <h3 className="text-2xl font-bold text-white mb-6">Utilizatori Înregistrați</h3>
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {users.map((u) => (
                  <Card key={u.id} className="glass p-4 flex justify-between items-center" data-testid={`user-${u.id}`}>
                    <div>
                      <p className="text-white font-semibold">{u.username}</p>
                      <p className="text-gray-400 text-sm">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {u.is_admin && <Badge className="bg-purple-600">Admin</Badge>}
                      <Badge className="bg-gray-600">${u.wallet_balance?.toFixed(2) || '0.00'}</Badge>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="tickets">
            <Card className="glass-red p-6">
              <h3 className="text-2xl font-bold text-white mb-6">Toate Ticketele</h3>
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {allTickets.map((ticket) => (
                  <Card key={ticket.id} className="glass p-4" data-testid={`ticket-${ticket.id}`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="text-white font-semibold">{ticket.subject}</h4>
                        <p className="text-gray-400 text-sm line-clamp-2">{ticket.message}</p>
                      </div>
                      <Badge className={ticket.status === 'open' ? 'bg-green-600' : 'bg-gray-600'}>
                        {ticket.status}
                      </Badge>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="coupons">
            <Card className="glass-red p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">Cupoane de Reducere</h3>
                <Button
                  onClick={() => setShowCreateCoupon(true)}
                  className="bg-red-600 hover:bg-red-700"
                  data-testid="create-coupon-button"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Cupon Nou
                </Button>
              </div>
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {coupons.map((coupon) => (
                  <Card key={coupon.id} className="glass p-4 flex justify-between items-center" data-testid={`coupon-${coupon.code}`}>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Tag className="w-4 h-4 text-red-500" />
                        <p className="text-white font-bold text-lg">{coupon.code}</p>
                        <Badge className={coupon.active ? 'bg-green-600' : 'bg-gray-600'}>
                          {coupon.active ? 'Activ' : 'Inactiv'}
                        </Badge>
                      </div>
                      <p className="text-gray-400 text-sm">Reducere: {coupon.discount_percent}% | Utilizări: {coupon.current_uses}/{coupon.max_uses}</p>
                    </div>
                    <Button
                      onClick={() => toggleCoupon(coupon.id, coupon.active)}
                      variant="outline"
                      size="sm"
                      className="border-red-500 text-red-500"
                    >
                      {coupon.active ? 'Dezactivează' : 'Activează'}
                    </Button>
                  </Card>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Coupon Dialog */}
      <Dialog open={showCreateCoupon} onOpenChange={setShowCreateCoupon}>
        <DialogContent className="bg-gray-900 border-red-500/30" data-testid="create-coupon-dialog">
          <DialogHeader>
            <DialogTitle className="text-2xl neon-red">Creare Cupon Nou</DialogTitle>
          </DialogHeader>
          <form onSubmit={createCoupon} className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Cod Cupon</label>
              <Input
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                required
                className="bg-gray-800 border-gray-700"
                placeholder="ex: SUMMER50"
                data-testid="coupon-code-input"
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Procentaj Reducere (%)</label>
              <Input
                type="number"
                min="1"
                max="100"
                value={newCoupon.discount_percent}
                onChange={(e) => setNewCoupon({ ...newCoupon, discount_percent: parseInt(e.target.value) })}
                required
                className="bg-gray-800 border-gray-700"
                data-testid="coupon-discount-input"
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Valabil (zile)</label>
              <Input
                type="number"
                min="1"
                value={newCoupon.expiry_days}
                onChange={(e) => setNewCoupon({ ...newCoupon, expiry_days: parseInt(e.target.value) })}
                required
                className="bg-gray-800 border-gray-700"
                data-testid="coupon-days-input"
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Număr maxim utilizări</label>
              <Input
                type="number"
                min="1"
                value={newCoupon.max_uses}
                onChange={(e) => setNewCoupon({ ...newCoupon, max_uses: parseInt(e.target.value) })}
                required
                className="bg-gray-800 border-gray-700"
                data-testid="coupon-max-uses-input"
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 neon-glow"
              data-testid="create-coupon-submit"
            >
              Creează Cupon
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
