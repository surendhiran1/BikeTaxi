import React from 'react';
import { Container, Typography, Button, Box, Grid, Paper, Card, CardContent } from '@mui/material';
import { Link } from 'react-router-dom';
import {
  DirectionsBike,
  Speed,
  Security,
  AttachMoney,
  LocationOn,
  Schedule,
  People,
  Star
} from '@mui/icons-material';
import './LandingPage.css';
function LandingPage() {
  const features = [
    {
      icon: <Speed />,
      title: 'Fast & Reliable',
      description: 'Quick pickup and drop service with experienced drivers'
    },
    {
      icon: <Security />,
      title: 'Safe & Secure',
      description: 'Verified drivers and secure payment options'
    },
    {
      icon: <AttachMoney />,
      title: 'Affordable',
      description: 'Competitive pricing with transparent fare calculation'
    },
    {
      icon: <LocationOn />,
      title: 'Real-time Tracking',
      description: 'Track your ride in real-time with GPS technology'
    }
  ];

  return (
    <Box className="landing-page">
      <Box className="landing-hero">
        {/* Hero Section */}
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6} className="fade-in-left">
              <Typography className="hero-title">
                🏍️ Bike Taxi Booking
              </Typography>
              <Typography className="hero-subtitle">
                Your reliable partner for quick and affordable bike taxi rides
              </Typography>
              <Typography variant="body1" paragraph sx={{ opacity: 0.8, mb: 4 }}>
                Book a ride, track your driver, and reach your destination safely and efficiently.
                Experience the convenience of modern transportation at your fingertips.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  className="btn btn-primary cta-button"
                  component={Link}
                  to="/login"
                >
                  Get Started
                </Button>
                <Button
                  className="btn btn-outline"
                  component={Link}
                  to="/signup"
                  sx={{
                    borderColor: 'white',
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      borderColor: 'white',
                      transform: 'translateY(-2px)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Sign Up
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6} className="fade-in-right">
              <Box sx={{ textAlign: 'center' }}>
                <DirectionsBike sx={{ fontSize: 200, opacity: 0.3, animation: 'rideStart 3s ease-in-out infinite' }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" align="center" gutterBottom sx={{ mb: 6, fontWeight: 'bold' }}>
          Why Choose Our Bike Taxi Service?
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index} className="fade-in-up">
              <Card className="card">
                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                  <Box className="stat-icon" sx={{ mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Stats Section */}
      <Box className="stats-section">
        <Container maxWidth="lg">
          <Grid container spacing={4} textAlign="center">
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="h3" className="stat-number">
                10K+
              </Typography>
              <Typography variant="h6" className="stat-label">
                Happy Customers
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="h3" className="stat-number">
                500+
              </Typography>
              <Typography variant="h6" className="stat-label">
                Verified Drivers
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="h3" className="stat-number">
                50K+
              </Typography>
              <Typography variant="h6" className="stat-label">
                Rides Completed
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="h3" className="stat-number">
                4.8★
              </Typography>
              <Typography variant="h6" className="stat-label">
                Average Rating
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="md" className="cta-section">
        <Typography variant="h3" className="cta-title">
          Ready to Start Your Journey?
        </Typography>
        <Typography variant="h6" className="cta-subtitle">
          Join thousands of satisfied customers who trust our bike taxi service for their daily commute.
        </Typography>
        <Button
          variant="contained"
          size="large"
          component={Link}
          to="/signup"
          className="book-button"
        >
          Book Your First Ride
        </Button>
      </Container>
    </Box>
  );
}

export default LandingPage;
