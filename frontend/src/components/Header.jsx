import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import axios from 'axios';
import { API } from '../App';
import { toast } from 'sonner';
import { User, LogOut, Server } from 'lucide-react';

const Header = () => {
  const { user, login, logout } = useContext(AuthContext);
  const [showAuth, setShowAuth] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ username: '', email: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/login`, loginData);
      login(res.data.access_token, res.data.user);
      setShowAuth(false);
      toast.success('Autentificare reușită!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Eroare la autentificare');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/register`, registerData);
      login(res.data.access_token, res.data.user);
      setShowAuth(false);
      toast.success('Înregistrare reușită!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Eroare la înregistrare');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 glass-red">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2" data-testid="logo-link">
              <Server className="w-8 h-8 text-red-500" />
              <span className="text-2xl font-bold neon-red">GameHost</span>
            </Link>

            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-gray-300 hover:text-red-500 transition-colors" data-testid="nav-home">Acasa</Link>
              <Link to="/gazduire" className="text-gray-300 hover:text-red-500 transition-colors" data-testid="nav-hosting">Gazduire Jocuri</Link>
              {user ? (
                <>
                  <Link to="/my-account" className="text-gray-300 hover:text-red-500 transition-colors" data-testid="nav-account">My Account</Link>
                  <Link to="/tickets" className="text-gray-300 hover:text-red-500 transition-colors" data-testid="nav-tickets">Tickets</Link>
                  {user.is_admin && (
                    <Link to="/admin" className="text-purple-400 hover:text-purple-300 transition-colors" data-testid="nav-admin">Admin</Link>
                  )}
                  <Button
                    variant="ghost"
                    onClick={() => {
                      logout();
                      navigate('/');
                      toast.success('Deconectare reușită');
                    }}
                    className="text-gray-300 hover:text-red-500"
                    data-testid="logout-button"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/asistenta" className="text-gray-300 hover:text-red-500 transition-colors" data-testid="nav-support">Asistenta</Link>
                  <Button
                    onClick={() => setShowAuth(true)}
                    className="bg-red-600 hover:bg-red-700 neon-glow text-white"
                    data-testid="login-button"
                  >
                    <User className="w-4 h-4 mr-2" />
                    Clientarea
                  </Button>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      <Dialog open={showAuth} onOpenChange={setShowAuth}>
        <DialogContent className="bg-gray-900 border-red-500/30" data-testid="auth-dialog">
          <DialogHeader>
            <DialogTitle className="text-2xl neon-red">Clientarea</DialogTitle>
            <DialogDescription className="text-gray-400">
              Autentifică-te sau înregistrează-te pentru a continua
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gray-800">
              <TabsTrigger value="login" data-testid="tab-login">Login</TabsTrigger>
              <TabsTrigger value="register" data-testid="tab-register">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4" data-testid="login-form">
                <div>
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    required
                    className="bg-gray-800 border-gray-700"
                    data-testid="login-email-input"
                  />
                </div>
                <div>
                  <Label htmlFor="login-password">Parolă</Label>
                  <Input
                    id="login-password"
                    type="password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    required
                    className="bg-gray-800 border-gray-700"
                    data-testid="login-password-input"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 neon-glow"
                  data-testid="login-submit-button"
                >
                  {loading ? 'Se încarcă...' : 'Login'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4" data-testid="register-form">
                <div>
                  <Label htmlFor="register-username">Username</Label>
                  <Input
                    id="register-username"
                    value={registerData.username}
                    onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
                    required
                    className="bg-gray-800 border-gray-700"
                    data-testid="register-username-input"
                  />
                </div>
                <div>
                  <Label htmlFor="register-email">Email</Label>
                  <Input
                    id="register-email"
                    type="email"
                    value={registerData.email}
                    onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                    required
                    className="bg-gray-800 border-gray-700"
                    data-testid="register-email-input"
                  />
                </div>
                <div>
                  <Label htmlFor="register-password">Parolă</Label>
                  <Input
                    id="register-password"
                    type="password"
                    value={registerData.password}
                    onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                    required
                    className="bg-gray-800 border-gray-700"
                    data-testid="register-password-input"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 neon-glow"
                  data-testid="register-submit-button"
                >
                  {loading ? 'Se încarcă...' : 'Register'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Header;
