import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Server, 
  Play, 
  Square, 
  RotateCcw, 
  Activity,
  AlertTriangle,
  CheckCircle,
  Cpu,
  HardDrive,
  Users
} from 'lucide-react';

const ServerManagement = () => {
  const [serverStatus, setServerStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchServerStatus();
    const interval = setInterval(fetchServerStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchServerStatus = async () => {
    try {
      const response = await axios.get('/server/status');
      setServerStatus(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch server status');
    } finally {
      setLoading(false);
    }
  };

  const handleServerAction = async (action) => {
    setActionLoading(action);
    setSuccess('');
    setError('');

    try {
      const response = await axios.post(`/server/${action}`);
      setSuccess(response.data.message);
      
      // Refresh status after action
      setTimeout(() => {
        fetchServerStatus();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.detail || `Failed to ${action} server`);
    } finally {
      setActionLoading('');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner w-8 h-8"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Server Management</h1>
          <p className="text-slate-400 mt-1">Control and monitor your FiveM server</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 rounded-lg">
          <div className={`status-dot ${serverStatus?.status === 'online' ? 'online' : 'offline'}`}></div>
          <span className="text-sm font-medium">
            {serverStatus?.status === 'online' ? 'Server Online' : 'Server Offline'}
          </span>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <p className="text-green-400">{success}</p>
        </div>
      )}

      {/* Server Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Server Actions */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Server className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-semibold text-white">Server Control</h2>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => handleServerAction('start')}
              disabled={actionLoading === 'start' || serverStatus?.status === 'online'}
              className="w-full btn btn-secondary flex items-center justify-center gap-3 py-4"
            >
              {actionLoading === 'start' ? (
                <div className="loading-spinner"></div>
              ) : (
                <Play className="w-5 h-5" />
              )}
              Start Server
            </button>

            <button
              onClick={() => handleServerAction('restart')}
              disabled={actionLoading === 'restart'}
              className="w-full btn btn-warning flex items-center justify-center gap-3 py-4"
            >
              {actionLoading === 'restart' ? (
                <div className="loading-spinner"></div>
              ) : (
                <RotateCcw className="w-5 h-5" />
              )}
              Restart Server
            </button>

            <button
              onClick={() => handleServerAction('stop')}
              disabled={actionLoading === 'stop' || serverStatus?.status === 'offline'}
              className="w-full btn btn-danger flex items-center justify-center gap-3 py-4"
            >
              {actionLoading === 'stop' ? (
                <div className="loading-spinner"></div>
              ) : (
                <Square className="w-5 h-5" />
              )}
              Stop Server
            </button>
          </div>

          <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-yellow-400" />
              <span className="text-yellow-400 font-medium text-sm">Warning</span>
            </div>
            <p className="text-yellow-300 text-sm">
              Server actions will affect all connected players. Use with caution during peak hours.
            </p>
          </div>
        </div>

        {/* Server Status Details */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Activity className="w-6 h-6 text-green-400" />
            <h2 className="text-xl font-semibold text-white">Server Status</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
              <div className="flex items-center gap-3">
                <Server className="w-5 h-5 text-blue-400" />
                <span className="text-slate-300">Status</span>
              </div>
              <span className={`font-medium ${
                serverStatus?.status === 'online' ? 'text-green-400' : 'text-red-400'
              }`}>
                {serverStatus?.status || 'Unknown'}
              </span>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-blue-400" />
                <span className="text-slate-300">Players</span>
              </div>
              <span className="font-medium text-white">
                {serverStatus?.players_online || 0}/{serverStatus?.max_players || 64}
              </span>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
              <div className="flex items-center gap-3">
                <Cpu className="w-5 h-5 text-yellow-400" />
                <span className="text-slate-300">CPU Usage</span>
              </div>
              <span className={`font-medium ${
                serverStatus?.cpu_usage > 80 ? 'text-red-400' : 'text-green-400'
              }`}>
                {serverStatus?.cpu_usage?.toFixed(1) || 0}%
              </span>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
              <div className="flex items-center gap-3">
                <HardDrive className="w-5 h-5 text-purple-400" />
                <span className="text-slate-300">Memory Usage</span>
              </div>
              <span className={`font-medium ${
                serverStatus?.memory_usage > 80 ? 'text-red-400' : 'text-green-400'
              }`}>
                {serverStatus?.memory_usage?.toFixed(1) || 0}%
              </span>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-green-400" />
                <span className="text-slate-300">Uptime</span>
              </div>
              <span className="font-medium text-white">
                {serverStatus?.uptime || 'Unknown'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Monitoring */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-semibold text-white">Performance Monitoring</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* CPU Usage */}
          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-4">
              <div className="w-full h-full rounded-full bg-slate-700">
                <div 
                  className="w-full h-full rounded-full bg-gradient-to-r from-yellow-400 to-orange-500"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + (serverStatus?.cpu_usage || 0) * 0.5}% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 0%)`
                  }}
                ></div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white font-bold">{serverStatus?.cpu_usage?.toFixed(0) || 0}%</span>
              </div>
            </div>
            <p className="text-slate-300 font-medium">CPU Usage</p>
          </div>

          {/* Memory Usage */}
          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-4">
              <div className="w-full h-full rounded-full bg-slate-700">
                <div 
                  className="w-full h-full rounded-full bg-gradient-to-r from-purple-400 to-pink-500"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + (serverStatus?.memory_usage || 0) * 0.5}% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 0%)`
                  }}
                ></div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white font-bold">{serverStatus?.memory_usage?.toFixed(0) || 0}%</span>
              </div>
            </div>
            <p className="text-slate-300 font-medium">Memory Usage</p>
          </div>

          {/* Players */}
          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-4">
              <div className="w-full h-full rounded-full bg-slate-700">
                <div 
                  className="w-full h-full rounded-full bg-gradient-to-r from-blue-400 to-green-500"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + ((serverStatus?.players_online || 0) / (serverStatus?.max_players || 64)) * 50}% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 0%)`
                  }}
                ></div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white font-bold text-xs">{serverStatus?.players_online || 0}</span>
              </div>
            </div>
            <p className="text-slate-300 font-medium">Players Online</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServerManagement;