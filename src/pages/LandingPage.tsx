how dmy import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Leaf, 
  TrendingUp, 
  Shield, 
  MapPin, 
  Cloud, 
  BarChart3, 
  Users, 
  ArrowRight,
  CheckCircle,
  Globe,
  Smartphone,
  Zap,
  Target,
  Heart
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import riceImage from '@/assets/rice-crop.jpg';
import wheatImage from '@/assets/wheat-crop.jpg';
import maizeImage from '@/assets/maize-crop.jpg';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <BarChart3 className="w-8 h-8 text-primary" />,
      title: "AI-Powered Analysis",
      description: "Advanced machine learning algorithms (Random Forest, SVM, XGBoost) analyze soil conditions, weather patterns, and market data to provide accurate crop recommendations."
    },
    {
      icon: <MapPin className="w-8 h-8 text-success" />,
      title: "Location-Based Insights",
      description: "Interactive map integration with real-time weather data and regional agricultural patterns for precise recommendations."
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-profit" />,
      title: "Profit Optimization",
      description: "Get detailed profit projections, market demand analysis, and cost-benefit calculations for each crop recommendation."
    },
    {
      icon: <Shield className="w-8 h-8 text-warning" />,
      title: "Risk Assessment",
      description: "Comprehensive pest risk analysis, sustainability scoring, and climate resilience evaluation for informed decision making."
    },
    {
      icon: <Cloud className="w-8 h-8 text-primary" />,
      title: "Real-Time Weather",
      description: "Live weather data integration automatically fills environmental parameters for accurate crop suitability analysis."
    },
    {
      icon: <Heart className="w-8 h-8 text-success" />,
      title: "Sustainable Farming",
      description: "Promote eco-friendly practices with carbon footprint analysis and sustainability scoring for each crop option."
    }
  ];

  const stats = [
    { number: "95%", label: "Accuracy Rate", icon: <Target className="w-6 h-6" /> },
    { number: "25+", label: "Crop Types", icon: <Leaf className="w-6 h-6" /> }
  ];


  const cropShowcase = [
    { name: "Rice", image: riceImage, description: "Staple crop with high market demand" },
    { name: "Wheat", image: wheatImage, description: "High-value cereal with excellent storage" },
    { name: "Maize", image: maizeImage, description: "Versatile crop with good drought tolerance" }
  ];

  return (
    <div 
      className="min-h-screen relative"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/20"></div>
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-primary to-success rounded-lg">
                <Leaf className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
                CropAI
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
              <Zap className="w-4 h-4 mr-2" />
              AI-Powered Agriculture
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
                Smart Crop
              </span>
              <br />
              <span className="text-foreground">Recommendations</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Transform your farming with AI-powered crop recommendations using advanced machine learning. Get personalized insights based on your soil, weather, and market conditions to maximize profits and ensure sustainable agriculture.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                onClick={() => navigate('/dashboard')}
                className="px-8 py-4 text-lg bg-gradient-to-r from-primary to-success hover:from-primary-glow hover:to-success/90 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Start Analysis
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="px-8 py-4 text-lg border-2 hover:bg-primary/5"
              >
                Watch Demo
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-6 mb-16">
            {stats.map((stat, index) => (
              <Card key={index} className="text-center p-6 bg-gradient-to-br from-primary/5 to-success/5 border-primary/10">
                <div className="flex justify-center mb-2 text-primary">
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold text-primary mb-1">{stat.number}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why Choose CropAI?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Our advanced AI system combines multiple data sources to provide the most accurate and profitable crop recommendations for Indian farmers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                </div>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Crop Showcase */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Supported Crops</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Get recommendations for a wide variety of crops suitable for Indian agriculture, from staple grains to cash crops.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {cropShowcase.map((crop, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="relative">
                  <img 
                    src={crop.image} 
                    alt={crop.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <h3 className="text-2xl font-bold text-white">{crop.name}</h3>
                    <p className="text-white/90">{crop.description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>


      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-primary/10 to-success/10 rounded-3xl p-12">
            <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Farming?</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join thousands of farmers who are already using AI to maximize their crop yields and profits. Get started today with our free analysis.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                onClick={() => navigate('/dashboard')}
                className="px-8 py-4 text-lg bg-gradient-to-r from-primary to-success hover:from-primary-glow hover:to-success/90 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Start Free Analysis
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="px-8 py-4 text-lg border-2 hover:bg-primary/5"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/50 py-12 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-gradient-to-r from-primary to-success rounded-lg">
                  <Leaf className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
                  CropAI
                </span>
              </div>
              <p className="text-muted-foreground mb-4 max-w-md">
                Empowering Indian farmers with AI-driven crop recommendations for sustainable and profitable agriculture.
              </p>
              <div className="flex gap-4">
                <Button variant="outline" size="sm">
                  <Globe className="w-4 h-4 mr-2" />
                  Website
                </Button>
                <Button variant="outline" size="sm">
                  <Smartphone className="w-4 h-4 mr-2" />
                  Mobile App
                </Button>
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Features</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Crop Recommendations</li>
                <li>Weather Integration</li>
                <li>Profit Analysis</li>
                <li>Risk Assessment</li>
                <li>Sustainability Scoring</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Documentation</li>
                <li>Community</li>
                <li>Feedback</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 CropAI. All rights reserved. Empowering farmers with AI technology.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
