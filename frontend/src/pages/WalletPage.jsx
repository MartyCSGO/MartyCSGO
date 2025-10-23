import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'sonner';
import { Wallet, Plus, ArrowUp, ArrowDown, DollarSign } from 'lucide-react';

const WalletPage = () => {
  const { user, token } = useContext(AuthContext);
  const [transactions, setTransactions] = useState([]);
  const [showTopUp, setShowTopUp] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState(10);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${API}/wallet/transactions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTransactions(res.data);
    } catch (error) {
      toast.error('Eroare la încărcarea tranzacțiilor');
    } finally {
      setLoading(false);
    }
  };

  const handleTopUp = async () => {
    try {
      await axios.post(
        `${API}/wallet/topup`,
        { amount: topUpAmount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Portofel alimentat cu succes!');
      setShowTopUp(false);
      window.location.reload(); // Refresh to show new balance
    } catch (error) {
      toast.error('Eroare la alimentarea portofelului');
    }
  };

  return (
    <div className="pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-5xl font-bold neon-red mb-12 text-center" data-testid="wallet-title">Portofel</h1>

        {/* Balance Card */}
        <Card className="glass-red p-8 mb-8 text-center" data-testid="wallet-balance-card">
          <Wallet className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-400 mb-2">Sold Disponibil</p>
          <p className="text-6xl font-bold neon-red mb-6" data-testid="wallet-balance">${user?.wallet_balance?.toFixed(2) || '0.00'}</p>
          <Button
            onClick={() => setShowTopUp(true)}
            className="bg-red-600 hover:bg-red-700 neon-glow"
            data-testid="topup-button"
          >
            <Plus className="w-4 h-4 mr-2" />
            Adaugă Fonduri
          </Button>
        </Card>

        {/* Transactions */}
        <Card className="glass-red p-8">
          <h3 className="text-2xl font-bold text-white mb-6">Istoric Tranzacții</h3>
          {loading ? (
            <div className="text-center py-8">
              <div className="text-red-500 animate-pulse">Loading...</div>
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8">
              <DollarSign className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <p className="text-gray-400">Nu există tranzacții încă</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto">
              {transactions.map((tx) => (
                <Card key={tx.id} className="glass p-4 flex justify-between items-center" data-testid={`transaction-${tx.id}`}>
                  <div className="flex items-center gap-3">
                    {tx.type === 'credit' ? (
                      <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                        <ArrowUp className="w-5 h-5 text-white" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                        <ArrowDown className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div>
                      <p className="text-white font-semibold">{tx.description}</p>
                      <p className="text-gray-400 text-sm">{new Date(tx.created_at).toLocaleString('ro-RO')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xl font-bold ${tx.type === 'credit' ? 'text-green-500' : 'text-red-500'}`}>
                      {tx.type === 'credit' ? '+' : '-'}${tx.amount.toFixed(2)}
                    </p>
                    <p className="text-gray-400 text-sm">Sold: ${tx.balance_after.toFixed(2)}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Top Up Dialog */}
      <Dialog open={showTopUp} onOpenChange={setShowTopUp}>
        <DialogContent className="bg-gray-900 border-red-500/30" data-testid="topup-dialog">
          <DialogHeader>
            <DialogTitle className="text-2xl neon-red">Adaugă Fonduri</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Sumă (USD)</label>
              <Input
                type="number"
                min="5"
                step="5"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(parseFloat(e.target.value))}
                className="bg-gray-800 border-gray-700 text-2xl font-bold text-center"
                data-testid="topup-amount-input"
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[10, 25, 50, 100].map((amount) => (
                <Button
                  key={amount}
                  onClick={() => setTopUpAmount(amount)}
                  variant="outline"
                  className="border-red-500 text-red-500 hover:bg-red-500/10"
                >
                  ${amount}
                </Button>
              ))}
            </div>
            <Button
              onClick={handleTopUp}
              className="w-full bg-red-600 hover:bg-red-700 neon-glow"
              data-testid="topup-submit-button"
            >
              Adaugă ${topUpAmount.toFixed(2)}
            </Button>
            <p className="text-xs text-gray-500 text-center">
              Această este o demonstrație. În producție, vei fi redirecționat către plată.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WalletPage;
