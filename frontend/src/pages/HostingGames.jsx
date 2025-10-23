import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { toast } from 'sonner';
import { Check, Tag, Zap } from 'lucide-react';

const HostingGames = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponValid, setCouponValid] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [paypalOrderId, setPaypalOrderId] = useState(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await axios.get(`${API}/hosting/plans`);
      setPlans(res.data);
    } catch (error) {
      toast.error('Eroare la încărcarea planurilor');
    } finally {
      setLoading(false);
    }
  };

  const validateCoupon = async () => {
    if (!user) {
      toast.error('Trebuie să fii autentificat');
      return;
    }

    try {
      const res = await axios.post(
        `${API}/coupons/validate`,
        { code: couponCode },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCouponValid(res.data);
      toast.success(`Cupon aplicat! ${res.data.discount_percent}% reducere`);
    } catch (error) {
      setCouponValid(null);
      toast.error(error.response?.data?.detail || 'Cupon invalid');
    }
  };

  const handlePurchase = async (plan) => {
    if (!user) {
      toast.error('Trebuie să te autentifici pentru a cumpăra');
      return;
    }

    setSelectedPlan(plan);
    setShowCheckout(true);
  };

  const createOrder = async () => {
    try {
      const orderRes = await axios.post(
        `${API}/orders/create`,
        {
          plan_id: selectedPlan.id,
          coupon_code: couponValid?.code || null
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentOrder(orderRes.data);

      const paypalRes = await axios.post(
        `${API}/paypal/create-order`,
        { order_id: orderRes.data.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setPaypalOrderId(paypalRes.data.paypal_order_id);
      return paypalRes.data.paypal_order_id;
    } catch (error) {
      toast.error('Eroare la crearea comenzii');
      throw error;
    }
  };

  const onApprove = async (data) => {
    try {
      await axios.post(
        `${API}/paypal/capture-order/${data.orderID}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Plată finalizată cu succes!');
      setShowCheckout(false);
      navigate('/my-account');
    } catch (error) {
      toast.error('Eroare la finalizarea plății');
    }
  };

  const calculatePrice = (price) => {
    if (couponValid) {
      return (price * (1 - couponValid.discount_percent / 100)).toFixed(2);
    }
    return price.toFixed(2);
  };

  const groupedPlans = {
    'CS1.6': plans.filter(p => p.game_type === 'CS1.6'),
    'CS2': plans.filter(p => p.game_type === 'CS2'),
    'FIVEM': plans.filter(p => p.game_type === 'FIVEM')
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
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold neon-red mb-4" data-testid="hosting-title">Gazduire Jocuri Premium</h1>
          <p className="text-gray-400 text-lg" data-testid="hosting-subtitle">Alege planul perfect pentru serverul tău</p>
          
          {/* Coupon Section */}
          <div className="max-w-md mx-auto mt-8 glass-red p-6 rounded-lg" data-testid="coupon-section">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="w-5 h-5 text-red-500" />
              <h3 className="text-lg font-semibold">Ai un cupon de reducere?</h3>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Introdu codul cuponului"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="bg-gray-800 border-gray-700"
                data-testid="coupon-input"
              />
              <Button
                onClick={validateCoupon}
                disabled={!couponCode || !user}
                className="bg-red-600 hover:bg-red-700"
                data-testid="coupon-validate-button"
              >
                Validează
              </Button>
            </div>
            {couponValid && (
              <Badge className="mt-3 bg-green-600" data-testid="coupon-success-badge">
                Reducere {couponValid.discount_percent}% aplicată!
              </Badge>
            )}
          </div>
        </div>

        <Tabs defaultValue="CS1.6" className="w-full">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 bg-gray-800 mb-12">
            <TabsTrigger value="CS1.6" className="text-lg" data-testid="tab-cs16">CS 1.6</TabsTrigger>
            <TabsTrigger value="CS2" className="text-lg" data-testid="tab-cs2">CS2</TabsTrigger>
            <TabsTrigger value="FIVEM" className="text-lg" data-testid="tab-fivem">FiveM</TabsTrigger>
          </TabsList>

          {Object.entries(groupedPlans).map(([gameType, gamePlans]) => (
            <TabsContent key={gameType} value={gameType}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {gamePlans.map((plan) => {
                  const originalPrice = plan.price;
                  const finalPrice = calculatePrice(plan.price);
                  const hasDiscount = couponValid && originalPrice !== parseFloat(finalPrice);

                  return (
                    <Card
                      key={plan.id}
                      className="glass-red p-8 space-y-6 hover:scale-105 transition-transform relative overflow-hidden"
                      data-testid={`plan-card-${plan.name.toLowerCase()}`}
                    >
                      {hasDiscount && (
                        <div className="absolute top-4 right-4">
                          <Badge className="bg-green-600 animate-pulse" data-testid="discount-badge">
                            -{couponValid.discount_percent}%
                          </Badge>
                        </div>
                      )}
                      
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                        <div className="flex items-baseline gap-2">
                          {hasDiscount && (
                            <span className="text-2xl text-gray-500 line-through">${originalPrice}</span>
                          )}
                          <span className="text-4xl font-bold neon-red">${finalPrice}</span>
                          <span className="text-gray-400">/lună</span>
                        </div>
                      </div>

                      <ul className="space-y-3">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-gray-300">
                            <Check className="w-5 h-5 text-red-500 flex-shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <Button
                        onClick={() => handlePurchase(plan)}
                        className="w-full bg-red-600 hover:bg-red-700 neon-glow"
                        data-testid={`purchase-button-${plan.name.toLowerCase()}`}
                      >
                        <Zap className="w-4 h-4 mr-2" />
                        Comandă Acum
                      </Button>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>

      {/* PayPal Checkout Dialog */}
      <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
        <DialogContent className="bg-gray-900 border-red-500/30 max-w-md" data-testid="checkout-dialog">
          <DialogHeader>
            <DialogTitle className="text-2xl neon-red">Finalizează Comanda</DialogTitle>
          </DialogHeader>
          
          {selectedPlan && currentOrder && (
            <div className="space-y-4">
              <div className="glass-red p-4 rounded space-y-2">
                <p className="text-gray-400">Plan: <span className="text-white font-semibold">{selectedPlan.name}</span></p>
                <p className="text-gray-400">Joc: <span className="text-white font-semibold">{selectedPlan.game_type}</span></p>
                {currentOrder.discount_applied > 0 && (
                  <p className="text-green-500">Reducere: {currentOrder.discount_applied}%</p>
                )}
                <p className="text-2xl font-bold neon-red">Total: ${currentOrder.final_price.toFixed(2)}</p>
              </div>

              <PayPalScriptProvider options={{ "client-id": "test", currency: "USD" }}>
                <PayPalButtons
                  createOrder={createOrder}
                  onApprove={onApprove}
                  onError={(err) => {
                    console.error('PayPal Error:', err);
                    toast.error('Eroare la procesarea plății');
                  }}
                  style={{ layout: "vertical" }}
                />
              </PayPalScriptProvider>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HostingGames;
