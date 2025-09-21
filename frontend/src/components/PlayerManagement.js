import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  UserX, 
  Shield, 
  Search, 
  MoreVertical,
  Eye,
  Ban,
  UserCheck,
  Clock,
  AlertCircle
} from 'lucide-react';

const PlayerManagement = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, online, banned, whitelisted
  const [actionLoading, setActionLoading] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPlayers();
    const interval = setInterval(fetchPlayers, 15000); // Update every 15 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchPlayers = async () => {
    try {
      const response = await axios.get('/players');
      setPlayers(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch players');
    } finally {
      setLoading(false);
    }
  };

  const handlePlayerAction = async (playerId, action, reason = '') => {
    setActionLoading(`${playerId}-${action}`);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(`/players/${playerId}/${action}`, { reason });
      setSuccess(response.data.message);
      fetchPlayers(); // Refresh player list
    } catch (err) {
      setError(err.response?.data?.detail || `Failed to ${action} player`);
    } finally {
      setActionLoading('');
    }
  };

  const filteredPlayers = players.filter(player => {
    const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         player.steam_id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filter === 'all' ||
                         (filter === 'online' && player.is_online) ||
                         (filter === 'banned' && player.is_banned) ||
                         (filter === 'whitelisted' && player.is_whitelisted);

    return matchesSearch && matchesFilter;
  });

  const PlayerActionModal = ({ player, onClose, onAction }) => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md mx-4">
        <h3 className="text-lg font-semibold text-white mb-4">Player Actions</h3>
        <p className="text-slate-300 mb-6">Choose an action for {player.name}</p>
        
        <div className="space-y-3">
          <button
            onClick={() => { onAction(player.id, 'kick', 'Kicked by admin'); onClose(); }}
            className="w-full btn btn-warning justify-start"
          >
            <UserX className="w-4 h-4" />
            Kick Player
          </button>
          
          <button
            onClick={() => { onAction(player.id, 'ban', 'Banned by admin'); onClose(); }}
            className="w-full btn btn-danger justify-start"
            disabled={player.is_banned}
          >
            <Ban className="w-4 h-4" />
            {player.is_banned ? 'Already Banned' : 'Ban Player'}
          </button>
          
          <button
            onClick={() => { onAction(player.id, 'whitelist'); onClose(); }}
            className="w-full btn btn-secondary justify-start"
            disabled={player.is_whitelisted}
          >
            <UserCheck className="w-4 h-4" />
            {player.is_whitelisted ? 'Already Whitelisted' : 'Add to Whitelist'}
          </button>
        </div>
        
        <button
          onClick={onClose}
          className="w-full mt-4 px-4 py-2 text-slate-400 hover:text-white"
        >
          Cancel
        </button>
      </div>
    </div>
  );

  const [selectedPlayer, setSelectedPlayer] = useState(null);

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
          <h1 className="text-3xl font-bold text-white">Player Management</h1>
          <p className="text-slate-400 mt-1">Manage players, bans, and whitelist</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 rounded-lg">
            <Users className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-medium">{players.filter(p => p.is_online).length} Online</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 rounded-lg">
            <Shield className="w-4 h-4 text-green-400" />
            <span className="text-sm font-medium">{players.filter(p => p.is_whitelisted).length} Whitelisted</span>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3">
          <Users className="w-5 h-5 text-green-400" />
          <p className="text-green-400">{success}</p>
        </div>
      )}

      {/* Filters and Search */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search players by name or Steam ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-10"
            />
          </div>

          {/* Filter */}
          <div className="flex gap-2">
            {[
              { key: 'all', label: 'All Players' },
              { key: 'online', label: 'Online' },
              { key: 'banned', label: 'Banned' },
              { key: 'whitelisted', label: 'Whitelisted' }
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === key
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Players Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Steam ID</th>
                <th>Status</th>
                <th>Play Time</th>
                <th>Last Seen</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlayers.map((player) => (
                <tr key={player.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${
                        player.is_online ? 'bg-green-400' : 'bg-slate-500'
                      }`}></div>
                      <div>
                        <p className="font-medium text-white">{player.name}</p>
                        <p className="text-xs text-slate-400">{player.ip_address}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-slate-300 font-mono text-sm">{player.steam_id}</td>
                  <td>
                    <div className="flex gap-2">
                      {player.is_online && (
                        <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">
                          Online
                        </span>
                      )}
                      {player.is_banned && (
                        <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs">
                          Banned
                        </span>
                      )}
                      {player.is_whitelisted && (
                        <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">
                          Whitelisted
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="text-slate-300">
                    {Math.floor(player.play_time / 60)}h {player.play_time % 60}m
                  </td>
                  <td className="text-slate-300">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {new Date(player.last_seen).toLocaleDateString()}
                    </div>
                  </td>
                  <td>
                    <button
                      onClick={() => setSelectedPlayer(player)}
                      className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                    >
                      <MoreVertical className="w-4 h-4 text-slate-400" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredPlayers.length === 0 && (
            <div className="p-8 text-center text-slate-400">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No players found matching your criteria</p>
            </div>
          )}
        </div>
      </div>

      {/* Player Action Modal */}
      {selectedPlayer && (
        <PlayerActionModal
          player={selectedPlayer}
          onClose={() => setSelectedPlayer(null)}
          onAction={handlePlayerAction}
        />
      )}
    </div>
  );
};

export default PlayerManagement;