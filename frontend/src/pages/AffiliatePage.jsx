import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { Share2, Users, DollarSign, Copy, Check } from 'lucide-react';

const AffiliatePage = () => {
  const { user, token } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const referralLink = `${window.location.origin}?ref=${user?.referral_code}`;

  useEffect(() => {
    fetchAffiliateStats();
  }, []);

  const fetchAffiliateStats = async () => {
    try {
      const res = await axios.get(`${API}/affiliate/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data);
    } catch (error) {
      toast.error('Eroare la încărcarea statisticilor');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast.success('Link copiat în clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-red-500 text-2xl animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold neon-red mb-4" data-testid="affiliate-title">Program Afiliere</h1>
          <p className="text-gray-400 text-lg">Câștigă comision din fiecare referral</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="glass-red p-6 text-center" data-testid="stat-referrals">
            <Users className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-gray-400 mb-2">Total Referrals</p>
            <p className="text-4xl font-bold text-white">{stats?.total_referrals || 0}</p>
          </Card>

          <Card className="glass-red p-6 text-center" data-testid="stat-earnings">
            <DollarSign className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-gray-400 mb-2">Total Câștigat</p>
            <p className="text-4xl font-bold neon-red">${stats?.total_earned?.toFixed(2) || '0.00'}</p>
          </Card>

          <Card className="glass-red p-6 text-center" data-testid="stat-rate">
            <Share2 className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-gray-400 mb-2">Rata Comision</p>
            <p className="text-4xl font-bold text-white">10%</p>
          </Card>
        </div>

        {/* Referral Link */}
        <Card className="glass-red p-8 mb-8">
          <h3 className="text-2xl font-bold text-white mb-4">Link-ul Tău de Recomandare</h3>
          <p className="text-gray-400 mb-4">
            Distribuie acest link pentru a câștiga 10% comision din toate achizițiile făcute de persoanele recomandate!
          </p>
          <div className="flex gap-2">
            <Input
              value={referralLink}
              readOnly
              className="bg-gray-800 border-gray-700 font-mono"
              data-testid="referral-link-input"
            />
            <Button
              onClick={copyToClipboard}
              className="bg-red-600 hover:bg-red-700 neon-glow"
              data-testid="copy-link-button"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-500 mb-3">Codul tău de recomandare:</p>
            <Badge className="bg-red-600 text-2xl px-6 py-2" data-testid="referral-code">
              {stats?.referral_code}
            </Badge>
          </div>
        </Card>

        {/* How it works */}
        <Card className="glass-red p-8 mb-8">
          <h3 className="text-2xl font-bold text-white mb-6">Cum Funcționează?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h4 className="text-white font-semibold mb-2">Distribuie Link-ul</h4>
              <p className="text-gray-400 text-sm">Trimite link-ul tău de recomandare prietenilor</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h4 className="text-white font-semibold mb-2">Ei Se Înregistrează</h4>
              <p className="text-gray-400 text-sm">Prietenii tăi creează cont și cumpără planuri</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">3</span>
              </div>
              <h4 className="text-white font-semibold mb-2">Câștigi Comision</h4>
              <p className="text-gray-400 text-sm">Primești 10% din valoarea comenzilor lor</p>
            </div>
          </div>
        </Card>

        {/* Earnings History */}
        <Card className="glass-red p-8">
          <h3 className="text-2xl font-bold text-white mb-6">Istoric Comisioane</h3>
          {stats?.earnings && stats.earnings.length > 0 ? (
            <div className="space-y-4 max-h-[400px] overflow-y-auto">
              {stats.earnings.map((earning) => (
                <Card key={earning.id} className="glass p-4 flex justify-between items-center" data-testid={`earning-${earning.id}`}>
                  <div>
                    <p className="text-white font-semibold">Comision din Comandă</p>
                    <p className="text-gray-400 text-sm">{new Date(earning.created_at).toLocaleDateString('ro-RO')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-500">${earning.commission.toFixed(2)}</p>
                    <Badge className={earning.status === 'paid' ? 'bg-green-600' : 'bg-yellow-600'}>
                      {earning.status === 'paid' ? 'Plătit' : 'În Așteptare'}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <DollarSign className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <p className="text-gray-400">Nu ai câștigat comisioane încă</p>
              <p className="text-gray-500 text-sm mt-2">Începe să distribui link-ul tău pentru a câștiga!</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AffiliatePage;
