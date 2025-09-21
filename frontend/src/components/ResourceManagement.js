import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Package, 
  Play, 
  Square, 
  RotateCcw, 
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Download,
  Trash2
} from 'lucide-react';

const ResourceManagement = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchResources();
    const interval = setInterval(fetchResources, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchResources = async () => {
    try {
      const response = await axios.get('/resources');
      setResources(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch resources');
    } finally {
      setLoading(false);
    }
  };

  const handleResourceAction = async (resourceName, action) => {
    setActionLoading(`${resourceName}-${action}`);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(`/resources/${resourceName}/${action}`);
      setSuccess(response.data.message);
      
      // Refresh resources after action
      setTimeout(() => {
        fetchResources();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.detail || `Failed to ${action} resource`);
    } finally {
      setActionLoading('');
    }
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (resource.description && resource.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || resource.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'running':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'stopped':
        return <XCircle className="w-4 h-4 text-red-400" />;
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
      default:
        return <Info className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'running':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'stopped':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'error':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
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
          <h1 className="text-3xl font-bold text-white">Resource Management</h1>
          <p className="text-slate-400 mt-1">Manage FiveM server resources and scripts</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 rounded-lg">
            <Package className="w-4 h-4 text-green-400" />
            <span className="text-sm font-medium">
              {resources.filter(r => r.status === 'running').length} Running
            </span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-medium">
              {resources.filter(r => r.status === 'error').length} Errors
            </span>
          </div>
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

      {/* Search and Filter */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search resources by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-10"
            />
          </div>

          {/* Status Filter */}
          <div className="flex gap-2">
            {[
              { key: 'all', label: 'All Resources' },
              { key: 'running', label: 'Running' },
              { key: 'stopped', label: 'Stopped' },
              { key: 'error', label: 'Error' }
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === key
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

      {/* Resources Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredResources.map((resource) => (
          <div key={resource.id} className="card p-6 hover:border-slate-600/50 transition-all">
            {/* Resource Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Package className="w-5 h-5 text-blue-400" />
                  <h3 className="text-lg font-semibold text-white">{resource.name}</h3>
                </div>
                
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${getStatusColor(resource.status)}`}>
                  {getStatusIcon(resource.status)}
                  <span className="text-sm font-medium capitalize">{resource.status}</span>
                </div>
              </div>
            </div>

            {/* Resource Details */}
            <div className="space-y-3 mb-6">
              {resource.description && (
                <div>
                  <p className="text-sm text-slate-400 mb-1">Description</p>
                  <p className="text-slate-300">{resource.description}</p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4">
                {resource.version && (
                  <div>
                    <p className="text-sm text-slate-400 mb-1">Version</p>
                    <p className="text-white font-mono text-sm">{resource.version}</p>
                  </div>
                )}
                
                {resource.author && (
                  <div>
                    <p className="text-sm text-slate-400 mb-1">Author</p>
                    <p className="text-slate-300">{resource.author}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Resource Actions */}
            <div className="flex gap-2">
              {resource.status === 'stopped' ? (
                <button
                  onClick={() => handleResourceAction(resource.name, 'restart')}
                  disabled={actionLoading === `${resource.name}-restart`}
                  className="flex-1 btn btn-secondary text-sm py-2"
                >
                  {actionLoading === `${resource.name}-restart` ? (
                    <div className="loading-spinner w-4 h-4"></div>
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  Start
                </button>
              ) : (
                <button
                  onClick={() => handleResourceAction(resource.name, 'stop')}
                  disabled={actionLoading === `${resource.name}-stop`}
                  className="flex-1 btn btn-danger text-sm py-2"
                >
                  {actionLoading === `${resource.name}-stop` ? (
                    <div className="loading-spinner w-4 h-4"></div>
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                  Stop
                </button>
              )}

              <button
                onClick={() => handleResourceAction(resource.name, 'restart')}
                disabled={actionLoading === `${resource.name}-restart`}
                className="flex-1 btn btn-warning text-sm py-2"
              >
                {actionLoading === `${resource.name}-restart` ? (
                  <div className="loading-spinner w-4 h-4"></div>
                ) : (
                  <RotateCcw className="w-4 h-4" />
                )}
                Restart
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* No Resources Found */}
      {filteredResources.length === 0 && (
        <div className="card p-12 text-center">
          <Package className="w-16 h-16 mx-auto mb-4 text-slate-600" />
          <h3 className="text-xl font-semibold text-white mb-2">No Resources Found</h3>
          <p className="text-slate-400 mb-6">
            {searchTerm || statusFilter !== 'all' 
              ? 'No resources match your current filters' 
              : 'No resources are currently installed on the server'
            }
          </p>
          {(!searchTerm && statusFilter === 'all') && (
            <button className="btn btn-primary">
              <Download className="w-4 h-4" />
              Install Resource
            </button>
          )}
        </div>
      )}

      {/* Resource Statistics */}
      {resources.length > 0 && (
        <div className="card p-6">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
            <Package className="w-6 h-6 text-blue-400" />
            Resource Statistics
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-slate-700/30 rounded-lg">
              <div className="text-2xl font-bold text-white mb-1">{resources.length}</div>
              <div className="text-sm text-slate-400">Total Resources</div>
            </div>
            
            <div className="text-center p-4 bg-green-500/10 rounded-lg border border-green-500/20">
              <div className="text-2xl font-bold text-green-400 mb-1">
                {resources.filter(r => r.status === 'running').length}
              </div>
              <div className="text-sm text-slate-400">Running</div>
            </div>
            
            <div className="text-center p-4 bg-red-500/10 rounded-lg border border-red-500/20">
              <div className="text-2xl font-bold text-red-400 mb-1">
                {resources.filter(r => r.status === 'stopped').length}
              </div>
              <div className="text-sm text-slate-400">Stopped</div>
            </div>
            
            <div className="text-center p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
              <div className="text-2xl font-bold text-yellow-400 mb-1">
                {resources.filter(r => r.status === 'error').length}
              </div>
              <div className="text-sm text-slate-400">Errors</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResourceManagement;