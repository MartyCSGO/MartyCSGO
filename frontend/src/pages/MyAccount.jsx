import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { Card } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { User, Server, Package, Wallet, Share2, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

const MyAccount = () => {
  const { user, token } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, serversRes] = await Promise.all([
        axios.get(`${API}/orders/my`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/servers/my`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setOrders(ordersRes.data);
      setServers(serversRes.data);
    } catch (error) {
      toast.error('Eroare la încărcarea datelor');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-600';
      case 'pending':
        return 'bg-yellow-600';
      case 'failed':
        return 'bg-red-600';
      default:
        return 'bg-gray-600';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Finalizat';
      case 'pending':
        return 'În Așteptare';
      case 'failed':
        return 'Eșuat';
      default:
        return status;
    }
  };

  return (
    <div className="pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-6xl">
        <h1 className="text-5xl font-bold neon-red mb-12 text-center" data-testid="account-title">Contul Meu</h1>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-4 bg-gray-800 mb-12">
            <TabsTrigger value="profile" className="text-lg" data-testid="tab-profile">
              <User className="w-4 h-4 mr-2" />
              Profil
            </TabsTrigger>
            <TabsTrigger value="orders" className="text-lg" data-testid="tab-orders">
              <Package className="w-4 h-4 mr-2" />
              Comenzi
            </TabsTrigger>
            <TabsTrigger value="servers" className="text-lg" data-testid="tab-servers">
              <Server className="w-4 h-4 mr-2" />
              Servere
            </TabsTrigger>
            <TabsTrigger value="quick" className="text-lg" data-testid="tab-quick">
              Quick
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card className="glass-red p-8 max-w-2xl mx-auto" data-testid="profile-card">
              <div className="space-y-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-white" data-testid="profile-username">{user?.username}</h2>
                    {user?.is_admin && <Badge className="bg-purple-600 mt-2">Admin</Badge>}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-gray-400 text-sm">Email</label>
                    <p className="text-white text-lg" data-testid="profile-email">{user?.email}</p>
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm">ID Utilizator</label>
                    <p className="text-white text-lg font-mono" data-testid="profile-id">{user?.id}</p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            {loading ? (
              <div className="text-center py-12">
                <div className="text-red-500 text-xl animate-pulse">Loading...</div>
              </div>
            ) : orders.length === 0 ? (
              <Card className="glass-red p-12 text-center" data-testid="no-orders">
                <Server className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">Nu ai încă comenzi</p>
              </Card>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <Card key={order.id} className="glass-red p-6" data-testid={`order-card-${order.id}`}>
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <h3 className="text-2xl font-bold text-white" data-testid="order-plan-name">{order.plan_name}</h3>
                          <Badge className="bg-blue-600">{order.game_type}</Badge>
                          <Badge className={getStatusColor(order.payment_status)} data-testid="order-status">
                            {getStatusText(order.payment_status)}
                          </Badge>
                        </div>
                        <p className="text-gray-400">Comandă #{order.id.slice(0, 8)}</p>
                        <p className="text-gray-400">Data: {new Date(order.created_at).toLocaleDateString('ro-RO')}</p>
                        {order.coupon_code && (
                          <Badge className="bg-green-600">Cupon: {order.coupon_code}</Badge>
                        )}
                      </div>
                      <div className="text-right space-y-2">
                        {order.discount_applied > 0 && (
                          <p className="text-gray-500 line-through">${order.original_price}</p>
                        )}
                        <p className="text-3xl font-bold neon-red" data-testid="order-price">${order.final_price.toFixed(2)}</p>
                        {order.discount_applied > 0 && (
                          <p className="text-green-500 text-sm">Reducere: {order.discount_applied}%</p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="servers">
            {loading ? (
              <div className="text-center py-12">
                <div className="text-red-500 text-xl animate-pulse">Loading...</div>
              </div>
            ) : servers.length === 0 ? (
              <Card className="glass-red p-12 text-center" data-testid="no-servers">
                <Server className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">Nu ai servere active</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {servers.map((server) => (
                  <Card key={server.id} className="glass-red p-6" data-testid={`server-card-${server.id}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white">{server.plan_name}</h3>
                        <p className="text-gray-400">{server.game_type}</p>
                      </div>
                      <Badge className={server.status === 'running' ? 'bg-green-600' : 'bg-red-600'}>
                        {server.status === 'running' ? 'Activ' : 'Oprit'}
                      </Badge>
                    </div>
                    <div className="space-y-2 mb-4">
                      <p className="text-gray-400 text-sm">IP: <span className="text-white font-mono">{server.server_ip}:{server.server_port}</span></p>
                      <p className="text-gray-400 text-sm">Expiră: <span className="text-white">{new Date(server.expires_at).toLocaleDateString('ro-RO')}</span></p>
                    </div>
                    <Link to={`/server/${server.id}`}>
                      <Button className="w-full bg-red-600 hover:bg-red-700">
                        <Settings className="w-4 h-4 mr-2" />
                        Gestionează Server
                      </Button>
                    </Link>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="quick">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link to="/wallet">
                <Card className="glass-red p-8 text-center hover:scale-105 transition-transform cursor-pointer">
                  <Wallet className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-white mb-2">Portofel</h3>
                  <p className="text-gray-400 mb-4">Sold: ${user?.wallet_balance?.toFixed(2) || '0.00'}</p>
                  <Button className="bg-red-600 hover:bg-red-700">Vizualizează</Button>
                </Card>
              </Link>

              <Link to="/affiliate">
                <Card className="glass-red p-8 text-center hover:scale-105 transition-transform cursor-pointer">
                  <Share2 className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-white mb-2">Program Afiliere</h3>
                  <p className="text-gray-400 mb-4">Câștigă 10% comision</p>
                  <Button className="bg-red-600 hover:bg-red-700">Detalii</Button>
                </Card>
              </Link>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default MyAccount;
