import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Server, 
  Users, 
  Package, 
  Activity,
  AlertCircle,
  CheckCircle,
  Cpu,
  HardDrive,
  Clock,
  TrendingUp
} from 'lucide-react';

const Dashboard = () => {
  const [serverStatus, setServerStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchServerStatus();
    const interval = setInterval(fetchServerStatus, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchServerStatus = async () => {
    try {
      const response = await axios.get('/server/status');
      setServerStatus(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch server status');
      console.error('Error fetching server status:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner w-8 h-8"></div>
      </div>
    );
  }

  const statusCards = [
    {
      title: 'Server Status',
      value: serverStatus?.status || 'Unknown',
      icon: Server,
      color: serverStatus?.status === 'online' ? 'text-green-400' : 'text-red-400',
      bgColor: serverStatus?.status === 'online' ? 'bg-green-500/10' : 'bg-red-500/10',
      borderColor: serverStatus?.status === 'online' ? 'border-green-500/20' : 'border-red-500/20'
    },
    {
      title: 'Players Online',
      value: `${serverStatus?.players_online || 0}/${serverStatus?.max_players || 64}`,
      icon: Users,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20'
    },
    {
      title: 'CPU Usage',
      value: `${serverStatus?.cpu_usage?.toFixed(1) || 0}%`,
      icon: Cpu,
      color: serverStatus?.cpu_usage > 80 ? 'text-red-400' : 'text-yellow-400',
      bgColor: serverStatus?.cpu_usage > 80 ? 'bg-red-500/10' : 'bg-yellow-500/10',
      borderColor: serverStatus?.cpu_usage > 80 ? 'border-red-500/20' : 'border-yellow-500/20'
    },
    {
      title: 'Memory Usage',
      value: `${serverStatus?.memory_usage?.toFixed(1) || 0}%`,
      icon: HardDrive,
      color: serverStatus?.memory_usage > 80 ? 'text-red-400' : 'text-green-400',
      bgColor: serverStatus?.memory_usage > 80 ? 'bg-red-500/10' : 'bg-green-500/10',
      borderColor: serverStatus?.memory_usage > 80 ? 'border-red-500/20' : 'border-green-500/20'
    }
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">FiveM Server Overview & Statistics</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 rounded-lg">
          <div className={`status-dot ${serverStatus?.status === 'online' ? 'online' : 'offline'}`}></div>
          <span className="text-sm font-medium">
            {serverStatus?.status === 'online' ? 'Server Online' : 'Server Offline'}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statusCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className={`card p-6 ${card.bgColor} border ${card.borderColor} hover:scale-105 transition-transform duration-200`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm font-medium">{card.title}</p>
                  <p className={`text-2xl font-bold ${card.color} mt-1`}>{card.value}</p>
                </div>
                <Icon className={`w-8 h-8 ${card.color} opacity-80`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Server Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Server Details */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Server className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-semibold text-white">Server Information</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-700/50">
              <span className="text-slate-400">Uptime</span>
              <span className="text-white font-medium flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400" />
                {serverStatus?.uptime || 'Unknown'}
              </span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/50">
              <span className="text-slate-400">Server Status</span>
              <span className={`font-medium flex items-center gap-2 ${
                serverStatus?.status === 'online' ? 'text-green-400' : 'text-red-400'
              }`}>
                {serverStatus?.status === 'online' ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                {serverStatus?.status || 'Unknown'}
              </span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-slate-400">Last Updated</span>
              <span className="text-white font-medium">
                {serverStatus ? new Date(serverStatus.timestamp).toLocaleTimeString() : 'Unknown'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Activity className="w-6 h-6 text-green-400" />
            <h2 className="text-xl font-semibold text-white">Quick Actions</h2>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <button className="btn btn-secondary p-4 flex-col h-auto">
              <Users className="w-6 h-6 mb-2" />
              <span className="text-sm">Manage Players</span>
            </button>
            <button className="btn btn-primary p-4 flex-col h-auto">
              <Package className="w-6 h-6 mb-2" />
              <span className="text-sm">Manage Resources</span>
            </button>
            <button className="btn btn-warning p-4 flex-col h-auto">
              <Server className="w-6 h-6 mb-2" />
              <span className="text-sm">Server Control</span>
            </button>
            <button className="btn btn-secondary p-4 flex-col h-auto">
              <TrendingUp className="w-6 h-6 mb-2" />
              <span className="text-sm">View Logs</span>
            </button>
          </div>
        </div>
      </div>

      {/* Performance Chart Placeholder */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-semibold text-white">Performance Overview</h2>
        </div>
        
        <div className="h-64 flex items-center justify-center bg-slate-800/50 rounded-lg">
          <div className="text-center">
            <Activity className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <p className="text-slate-400">Performance charts will be displayed here</p>
            <p className="text-sm text-slate-500 mt-2">CPU, Memory, and Player activity over time</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;