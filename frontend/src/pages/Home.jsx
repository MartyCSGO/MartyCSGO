import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Server, Shield, Zap, Clock, Award, Users } from 'lucide-react';

const Home = () => {
  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 w-96 h-96 bg-red-500 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-red-600 rounded-full blur-[120px] animate-pulse delay-1000"></div>
        </div>
        
        <div className="container mx-auto px-4 z-10" data-testid="hero-section">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold neon-red float-animation" data-testid="hero-title">
              Gazduire Servere Gaming Premium
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto" data-testid="hero-subtitle">
              Cele mai bune servere pentru CS 1.6, CS2 și FiveM cu performanțe maxime și suport non-stop
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/gazduire">
                <Button size="lg" className="bg-red-600 hover:bg-red-700 text-lg px-8 py-6 neon-glow" data-testid="hero-get-started-button">
                  Începe Acum
                </Button>
              </Link>
              <Link to="/asistenta">
                <Button size="lg" variant="outline" className="border-red-500 text-red-500 hover:bg-red-500/10 text-lg px-8 py-6" data-testid="hero-learn-more-button">
                  Afla Mai Multe
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 relative">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-16 neon-red" data-testid="features-title">
            De ce să ne alegi?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="glass-red p-8 space-y-4 hover:scale-105 transition-transform" data-testid="feature-card-performance">
              <Zap className="w-12 h-12 text-red-500" />
              <h3 className="text-2xl font-bold text-white">Performanță Maximă</h3>
              <p className="text-gray-400">Hardware de ultimă generație cu SSD și NVMe pentru viteză maximă</p>
            </Card>

            <Card className="glass-red p-8 space-y-4 hover:scale-105 transition-transform" data-testid="feature-card-protection">
              <Shield className="w-12 h-12 text-red-500" />
              <h3 className="text-2xl font-bold text-white">Protecție DDoS</h3>
              <p className="text-gray-400">Protecție avansată împotriva atacurilor DDoS 24/7</p>
            </Card>

            <Card className="glass-red p-8 space-y-4 hover:scale-105 transition-transform" data-testid="feature-card-support">
              <Clock className="w-12 h-12 text-red-500" />
              <h3 className="text-2xl font-bold text-white">Suport 24/7</h3>
              <p className="text-gray-400">Echipă dedicată gata să te ajute oricând ai nevoie</p>
            </Card>

            <Card className="glass-red p-8 space-y-4 hover:scale-105 transition-transform" data-testid="feature-card-delivery">
              <Server className="w-12 h-12 text-red-500" />
              <h3 className="text-2xl font-bold text-white">Livrare Instantă</h3>
              <p className="text-gray-400">Serverul tău este pregătit în maxim 5 minute</p>
            </Card>

            <Card className="glass-red p-8 space-y-4 hover:scale-105 transition-transform" data-testid="feature-card-quality">
              <Award className="w-12 h-12 text-red-500" />
              <h3 className="text-2xl font-bold text-white">Calitate Premium</h3>
              <p className="text-gray-400">Configurații personalizate și optimizate pentru fiecare joc</p>
            </Card>

            <Card className="glass-red p-8 space-y-4 hover:scale-105 transition-transform" data-testid="feature-card-community">
              <Users className="w-12 h-12 text-red-500" />
              <h3 className="text-2xl font-bold text-white">Comunitate Mare</h3>
              <p className="text-gray-400">Alătură-te miilor de jucători mulțumiți</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Games Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-16 neon-red" data-testid="games-title">
            Jocuri Suportate
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Link to="/gazduire">
              <Card className="game-card-bg glass-red p-8 text-center space-y-4 hover:scale-110 transition-transform cursor-pointer pulse-glow h-64 flex flex-col justify-center" 
                    style={{backgroundImage: 'url(https://images.unsplash.com/photo-1632017734927-48988a0efae7?w=600)'}}
                    data-testid="game-card-cs16">
                <div className="text-6xl font-bold neon-red-strong text-readable">CS 1.6</div>
                <p className="text-white font-semibold text-readable">Counter-Strike 1.6</p>
                <Button className="w-full bg-red-600 hover:bg-red-700 neon-glow" data-testid="game-card-cs16-button">
                  Vezi Planuri
                </Button>
              </Card>
            </Link>

            <Link to="/gazduire">
              <Card className="game-card-bg glass-red p-8 text-center space-y-4 hover:scale-110 transition-transform cursor-pointer pulse-glow h-64 flex flex-col justify-center" 
                    style={{backgroundImage: 'url(https://images.unsplash.com/photo-1685914963658-11d4c18527c1?w=600)'}}
                    data-testid="game-card-cs2">
                <div className="text-6xl font-bold neon-red-strong text-readable">CS2</div>
                <p className="text-white font-semibold text-readable">Counter-Strike 2</p>
                <Button className="w-full bg-red-600 hover:bg-red-700 neon-glow" data-testid="game-card-cs2-button">
                  Vezi Planuri
                </Button>
              </Card>
            </Link>

            <Link to="/gazduire">
              <Card className="game-card-bg glass-red p-8 text-center space-y-4 hover:scale-110 transition-transform cursor-pointer pulse-glow h-64 flex flex-col justify-center" 
                    style={{backgroundImage: 'url(https://images.unsplash.com/photo-1599604079629-bb0dfe72f847?w=600)'}}
                    data-testid="game-card-fivem">
                <div className="text-5xl font-bold neon-red-strong text-readable">FiveM</div>
                <p className="text-white font-semibold text-readable">GTA V Multiplayer</p>
                <Button className="w-full bg-red-600 hover:bg-red-700 neon-glow" data-testid="game-card-fivem-button">
                  Vezi Planuri
                </Button>
              </Card>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
