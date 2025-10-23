import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Progress } from '../components/ui/progress';
import { toast } from 'sonner';
import { Server, Play, Square, RotateCw, Folder, Terminal, Download, Activity } from 'lucide-react';
import { useParams } from 'react-router-dom';

const ServerManagement = () => {
  const { serverId } = useParams();
  const { token } = useContext(AuthContext);
  const [server, setServer] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (serverId) {
      fetchServerData();
      const interval = setInterval(fetchStats, 30000); // Update stats every 30s
      return () => clearInterval(interval);
    }
  }, [serverId]);

  const fetchServerData = async () => {
    try {
      const res = await axios.get(`${API}/servers/${serverId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setServer(res.data);
      await fetchStats();
    } catch (error) {
      toast.error('Eroare la încărcarea serverului');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API}/servers/${serverId}/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching stats');
    }
  };

  const handleServerAction = async (action) => {
    setActionLoading(true);
    try {
      await axios.post(
        `${API}/servers/${serverId}/action`,
        { action },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Server ${action === 'start' ? 'pornit' : action === 'stop' ? 'oprit' : 'repornit'}!`);
      await fetchServerData();
    } catch (error) {
      toast.error('Eroare la executarea acțiunii');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !server) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-red-500 text-2xl animate-pulse">Loading...</div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'running': return 'bg-green-600';
      case 'stopped': return 'bg-red-600';
      case 'suspended': return 'bg-yellow-600';
      default: return 'bg-gray-600';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'running': return 'Activ';
      case 'stopped': return 'Oprit';
      case 'suspended': return 'Suspendat';
      default: return status;
    }
  };

  return (
    <div className="pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Server Header */}
        <Card className="glass-red p-8 mb-8" data-testid="server-header">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-red-600 rounded-lg flex items-center justify-center">
                <Server className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white" data-testid="server-name">{server.plan_name}</h1>
                <p className="text-gray-400">{server.game_type} Server</p>
                <Badge className={getStatusColor(server.status)} data-testid="server-status">
                  {getStatusText(server.status)}
                </Badge>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={() => handleServerAction('start')}
                disabled={server.status === 'running' || actionLoading}
                className="bg-green-600 hover:bg-green-700"
                data-testid="server-start-button"
              >
                <Play className="w-4 h-4 mr-2" />
                Start
              </Button>
              <Button
                onClick={() => handleServerAction('stop')}
                disabled={server.status === 'stopped' || actionLoading}
                className="bg-red-600 hover:bg-red-700"
                data-testid="server-stop-button"
              >
                <Square className="w-4 h-4 mr-2" />
                Stop
              </Button>
              <Button
                onClick={() => handleServerAction('restart')}
                disabled={actionLoading}
                className="bg-yellow-600 hover:bg-yellow-700"
                data-testid="server-restart-button"
              >
                <RotateCw className="w-4 h-4 mr-2" />
                Restart
              </Button>
            </div>
          </div>
        </Card>

        {/* Server Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="glass-red p-6">
            <p className="text-gray-400 text-sm mb-2">IP Server</p>
            <p className="text-white font-mono text-lg" data-testid="server-ip">{server.server_ip}:{server.server_port}</p>
          </Card>
          
          <Card className="glass-red p-6">
            <p className="text-gray-400 text-sm mb-2">FTP Access</p>
            <p className="text-white font-mono text-sm">{server.ftp_host}</p>
          </Card>
          
          <Card className="glass-red p-6">
            <p className="text-gray-400 text-sm mb-2">Expirare</p>
            <p className="text-white text-lg">{new Date(server.expires_at).toLocaleDateString('ro-RO')}</p>
          </Card>
          
          <Card className="glass-red p-6">
            <p className="text-gray-400 text-sm mb-2">Auto Renew</p>
            <Badge className={server.auto_renew ? 'bg-green-600' : 'bg-gray-600'}>
              {server.auto_renew ? 'Activat' : 'Dezactivat'}
            </Badge>
          </Card>
        </div>

        {/* Stats Dashboard */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="glass-red p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-gray-400">CPU Usage</p>
                <Activity className="w-5 h-5 text-red-500" />
              </div>
              <Progress value={stats.cpu_usage} className="mb-2" />
              <p className="text-white text-2xl font-bold">{stats.cpu_usage}%</p>
            </Card>

            <Card className="glass-red p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-gray-400">RAM Usage</p>
                <Activity className="w-5 h-5 text-red-500" />
              </div>
              <Progress value={stats.ram_usage} className="mb-2" />
              <p className="text-white text-2xl font-bold">{stats.ram_usage}%</p>
            </Card>

            <Card className="glass-red p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-gray-400">Disk Usage</p>
                <Activity className="w-5 h-5 text-red-500" />
              </div>
              <Progress value={stats.disk_usage} className="mb-2" />
              <p className="text-white text-2xl font-bold">{stats.disk_usage}%</p>
            </Card>
          </div>
        )}

        {/* Management Tabs */}
        <Tabs defaultValue="info" className="w-full">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-4 bg-gray-800 mb-8">
            <TabsTrigger value="info">Info</TabsTrigger>
            <TabsTrigger value="files">Files</TabsTrigger>
            <TabsTrigger value="console">Console</TabsTrigger>
            <TabsTrigger value="backups">Backups</TabsTrigger>
          </TabsList>

          <TabsContent value="info">
            <Card className="glass-red p-8">
              <h3 className="text-2xl font-bold text-white mb-6">Informații Server</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-400 text-sm">FTP Username</p>
                    <p className="text-white font-mono">{server.ftp_username}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">FTP Password</p>
                    <p className="text-white font-mono">{server.ftp_password}</p>
                  </div>
                </div>
                {stats && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-gray-400 text-sm">Jucători Online</p>
                        <p className="text-white text-2xl font-bold">{stats.players_online}/{stats.players_max}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Uptime</p>
                        <p className="text-white text-2xl font-bold">{Math.floor(stats.uptime / 3600)}h</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="files">
            <Card className="glass-red p-8 text-center">
              <Folder className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-4">File Manager</h3>
              <p className="text-gray-400 mb-6">Conectează-te folosind un client FTP</p>
              <div className="bg-gray-800 p-4 rounded-lg text-left">
                <p className="text-gray-400 text-sm mb-1">Host: <span className="text-white">{server.ftp_host}</span></p>
                <p className="text-gray-400 text-sm mb-1">Username: <span className="text-white">{server.ftp_username}</span></p>
                <p className="text-gray-400 text-sm">Password: <span className="text-white">{server.ftp_password}</span></p>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="console">
            <Card className="glass-red p-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-white">Console</h3>
                <Terminal className="w-6 h-6 text-red-500" />
              </div>
              <div className="bg-black p-4 rounded-lg h-96 overflow-y-auto font-mono text-sm text-green-400">
                <p>[Server] Server started successfully</p>
                <p>[Server] Loading map de_dust2</p>
                <p>[Server] Server is ready to accept connections</p>
                <p className="text-gray-500">Console live feed...</p>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="backups">
            <Card className="glass-red p-8 text-center">
              <Download className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-4">Backup & Restore</h3>
              <p className="text-gray-400 mb-6">Creează backup-uri automate ale serverului tău</p>
              <Button className="bg-red-600 hover:bg-red-700 neon-glow">
                <Download className="w-4 h-4 mr-2" />
                Creează Backup
              </Button>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ServerManagement;
