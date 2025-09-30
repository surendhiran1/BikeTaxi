import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Typography, Grid, Card, CardContent,
  TextField, Button, Box, Alert, List, ListItem, ListItemText,
  Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  Avatar, Paper, IconButton, Fab, AppBar, Toolbar, Badge,
  LinearProgress, Divider, ListItemIcon, ListItemSecondaryAction,
  FormControl, InputLabel, Select, MenuItem, Rating, CardMedia, CardActions
} from '@mui/material';
import {
  DirectionsBike, LocationOn, Schedule, Star, Add,
  Person, Phone, Email, History, Cancel, CheckCircle,
  DirectionsCar, AccessTime, MonetizationOn, Map, MyLocation
} from '@mui/icons-material';
import { rideAPI, userAPI, driverAPI, feedbackAPI } from '../services/api';
import {
  GoogleMap,
  LoadScript,
  Marker,
  useLoadScript
} from '@react-google-maps/api';
import './UserDashboard.css';
function UserDashboard({ onLogout }) {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    id: null,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    totalRides: 0,
    rating: 0
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
    }
  }, [navigate]);
  const [rides, setRides] = useState([]);
  const [bookingForm, setBookingForm] = useState({
    pickupLocation: '',
    dropLocation: '',
    distance: '',
    bikeType: 'STANDARD'
  });
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [bookingDialog, setBookingDialog] = useState(false);
  const [showDrivers, setShowDrivers] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', severity: 'success' });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Feedback states
  const [feedbackDialog, setFeedbackDialog] = useState(false);
  const [selectedRide, setSelectedRide] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');

  // Map related state
  const [mapCenter, setMapCenter] = useState({ lat: 20.5937, lng: 78.9629 }); // Default to India
  const [pickupLocation, setPickupLocation] = useState(null);
  const [dropLocation, setDropLocation] = useState(null);
  const [selectingPickup, setSelectingPickup] = useState(false);
  const [selectingDrop, setSelectingDrop] = useState(false);

  const fetchUserData = useCallback(async () => {
    try {
      // Get user data from localStorage (set during login)
      const userData = localStorage.getItem('user');
      if (userData) {
        const userInfo = JSON.parse(userData);
        setUser(userInfo);
        
        // Fetch additional user statistics
        const response = await userAPI.getById(userInfo.id);
        const userStats = response.data;
        
        // Update user with stats from backend
        setUser(prev => ({
          ...prev,
          totalRides: userStats.totalRides || 0,
          rating: userStats.rating || 0
        }));
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
     
      setAlert({
        show: true,
        severity: 'error',
        message: 'Failed to fetch user information'
      });
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  useEffect(() => {
    if (user.id) {
      fetchUserRides();
      // Poll for ride updates every 10 seconds
      const interval = setInterval(fetchUserRides, 10000);
      return () => clearInterval(interval);
    }
  }, [user.id]);

  useEffect(() => {
    if (bookingForm.bikeType) {
      fetchAvailableDrivers(bookingForm.bikeType);
    }
  }, [bookingForm.bikeType]);

  // Calculate distance using DistanceMatrixService
  useEffect(() => {
    if (pickupLocation && dropLocation) {
      // Initialize services
      const service = new window.google.maps.DistanceMatrixService();

      // Build Distance Matrix request
      const request = {
        origins: [{ lat: pickupLocation.lat, lng: pickupLocation.lng }],
        destinations: [{ lat: dropLocation.lat, lng: dropLocation.lng }],
        travelMode: window.google.maps.TravelMode.DRIVING,
        unitSystem: window.google.maps.UnitSystem.METRIC,
        avoidHighways: false,
        avoidTolls: false,
      };

      // Get distance matrix response
      service.getDistanceMatrix(request).then((response) => {
        // Put response (for debugging, similar to HTML example)
        console.log('Distance Matrix Response:', response);

        if (response.rows[0].elements[0].status === 'OK') {
          const distance = response.rows[0].elements[0].distance.value / 1000; // in km
          setBookingForm(prev => ({ ...prev, distance: distance.toFixed(2) }));
        } else {
          console.error('Distance matrix request failed:', response.rows[0].elements[0].status);
          setAlert({
            show: true,
            severity: 'error',
            message: 'Unable to calculate distance. Please try again.'
          });
        }
      }).catch((error) => {
        console.error('Error in distance matrix request:', error);
        setAlert({
          show: true,
          severity: 'error',
          message: 'Error calculating distance. Please check your locations.'
        });
      });
    }
  }, [pickupLocation, dropLocation]);

  const handleShowDrivers = () => {
    if (availableDrivers.length === 0) {
      fetchAvailableDrivers(bookingForm.bikeType);
    }
    setShowDrivers(true);
  };

  const handleSelectDriver = (driver) => {
    setSelectedDriver(driver);
    setShowDrivers(false);
  };

  const fetchUserRides = async () => {
    try {
      const response = await rideAPI.getByUserId(user.id);
      setRides(response.data);
    } catch (error) {
      console.error('Error fetching rides:', error);
      setAlert({ show: true, message: 'Failed to fetch rides', severity: 'error' });
    }
  };

  const fetchAvailableDrivers = async (bikeType) => {
    try {
      const response = await driverAPI.getAvailableByBikeType(bikeType);
      setAvailableDrivers(response.data);
    } catch (error) {
      console.error('Error fetching available drivers:', error);
      setAlert({ show: true, message: 'Failed to fetch available drivers', severity: 'error' });
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const rideData = {
        userId: user.id,
        pickupLocation: bookingForm.pickupLocation,
        dropLocation: bookingForm.dropLocation,
        distance: parseFloat(bookingForm.distance),
        bikeType: bookingForm.bikeType,
        driverId: selectedDriver?.id
      };
      
      const response = await rideAPI.book(rideData);
      setAlert({ show: true, message: 'Ride booked successfully! 🎉', severity: 'success' });
      setBookingDialog(false);
      setBookingForm({ pickupLocation: '', dropLocation: '', distance: '' });
      setSelectedDriver(null);
      setAvailableDrivers([]);
      // Reset map states
      setPickupLocation(null);
      setDropLocation(null);
      setSelectingPickup(false);
      setSelectingDrop(false);
      fetchUserRides();
    } catch (error) {
      setAlert({ show: true, message: 'Failed to book ride', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRide = async (rideId) => {
    try {
      await rideAPI.cancel(rideId);
      setAlert({ show: true, message: 'Ride cancelled successfully', severity: 'success' });
      fetchUserRides();
    } catch (error) {
      setAlert({ show: true, message: 'Failed to cancel ride', severity: 'error' });
    }
  };

  const handleOpenFeedback = (ride) => {
    if (!ride.driverId) {
      setAlert({ show: true, message: 'Cannot submit feedback for this ride - no driver was assigned', severity: 'error' });
      return;
    }
    setSelectedRide(ride);
    setFeedbackDialog(true);
  };

  const handleSubmitFeedback = async () => {
    if (feedbackRating === 0) {
      setAlert({ show: true, message: 'Please select a rating', severity: 'warning' });
      return;
    }
    try {
      await feedbackAPI.submitFeedback({
        userId: user.id,
        driverId: selectedRide.driverId,
        rating: feedbackRating,
        comment: feedbackComment
      });
      setAlert({ show: true, message: 'Thank you for your feedback!', severity: 'success' });
      setFeedbackDialog(false);
      setFeedbackRating(0);
      setFeedbackComment('');
      setSelectedRide(null);
    } catch (error) {
      setAlert({ show: true, message: 'Failed to submit feedback', severity: 'error' });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'REQUESTED': return 'warning';
      case 'ACCEPTED': return 'info';
      case 'ONGOING': return 'primary';
      case 'COMPLETED': return 'success';
      case 'CANCELLED': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'REQUESTED': return <Schedule />;
      case 'ACCEPTED': return <CheckCircle />;
      case 'ONGOING': return <DirectionsBike />;
      case 'COMPLETED': return <Star />;
      case 'CANCELLED': return <Cancel />;
      default: return <History />;
    }
  };

  const getFareRate = (bikeType) => {
    switch (bikeType) {
      case 'STANDARD': return 10;
      case 'PREMIUM': return 15;
      case 'LUXURY': return 20;
      default: return 10;
    }
  };

  const handleMapClick = (event) => {
    const lat = event.latLng.lat();
    const lng = event.latLng.lng();
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === 'OK' && results[0]) {
        const address = results[0].formatted_address;
        if (selectingPickup) {
          setPickupLocation({ lat, lng, address });
          setBookingForm(prev => ({ ...prev, pickupLocation: address }));
          setSelectingPickup(false);
        } else if (selectingDrop) {
          setDropLocation({ lat, lng, address });
          setBookingForm(prev => ({ ...prev, dropLocation: address }));
          setSelectingDrop(false);
        }
      }
    });
  };

  return (
    <Box className="user-dashboard">
      {/* Header */}
      <AppBar position="static" elevation={0} className="dashboard-header">
        <Toolbar>
          <DirectionsBike sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Bike Taxi User Dashboard
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {alert.show && (
          <Alert 
            severity={alert.severity} 
            onClose={() => setAlert({ ...alert, show: false })}
            sx={{ mb: 3 }}
          >
            {alert.message}
          </Alert>
        )}

        {initialLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <LinearProgress sx={{ width: '100%' }} />
          </Box>
        ) : (
          <>
          {/* Welcome Section */}
        <Paper className="welcome-card fade-in-up">
          <Grid container spacing={3} alignItems="center">
            <Grid item>
              <Avatar className="profile-avatar">
                <Person sx={{ fontSize: 40 }} />
              </Avatar>
            </Grid>
            <Grid item xs>
              <Typography variant="h4" gutterBottom>
                Welcome back, {user.firstName}! 👋
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.9 }}>
                Ready for your next adventure?
              </Typography>
              <Box sx={{ display: 'flex', gap: 3, mt: 2 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {user.totalRides}
                  </Typography>
                  <Typography variant="body2">Total Rides</Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {user.rating}
                  </Typography>
                  <Typography variant="body2">Rating</Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {rides.filter(r => r.status === 'COMPLETED').length}
                  </Typography>
                  <Typography variant="body2">Completed</Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        <Grid container spacing={3}>
          {/* Quick Book Ride */}
          <Grid item xs={12} md={8}>
            <Card className="dashboard-card">
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Map color="primary" />
                  Book a New Ride
                </Typography>
                <Grid container spacing={2} sx={{ mt: 2 }}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Pickup Location"
                      placeholder="Select on map"
                      value={bookingForm.pickupLocation}
                      InputProps={{
                        readOnly: true,
                        startAdornment: <LocationOn color="action" sx={{ mr: 1 }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Drop Location"
                      placeholder="Select on map"
                      value={bookingForm.dropLocation}
                      InputProps={{
                        readOnly: true,
                        startAdornment: <LocationOn color="action" sx={{ mr: 1 }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Distance (km)"
                      type="number"
                      placeholder="0.0"
                      value={bookingForm.distance}
                      InputProps={{
                        readOnly: true,
                        startAdornment: <DirectionsCar color="action" sx={{ mr: 1 }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                      <InputLabel>Bike Type</InputLabel>
                      <Select
                        value={bookingForm.bikeType}
                        label="Bike Type"
                        onChange={(e) => setBookingForm({...bookingForm, bikeType: e.target.value})}
                      >
                        <MenuItem value="STANDARD">Standard (₹10/km)</MenuItem>
                        <MenuItem value="PREMIUM">Premium (₹15/km)</MenuItem>
                        <MenuItem value="LUXURY">Luxury (₹20/km)</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{ height: 400, width: '100%', mb: 2 }}>
                      <LoadScript googleMapsApiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY}>
                        <GoogleMap
                          mapContainerStyle={{ height: '100%', width: '100%' }}
                          center={mapCenter}
                          zoom={10}
                          onClick={handleMapClick}
                        >
                          {pickupLocation && <Marker position={pickupLocation} label="P" />}
                          {dropLocation && <Marker position={dropLocation} label="D" />}
                        </GoogleMap>
                      </LoadScript>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                      <Button
                        variant={selectingPickup ? "contained" : "outlined"}
                        onClick={() => {
                          setSelectingPickup(!selectingPickup);
                          if (selectingDrop) setSelectingDrop(false);
                        }}
                        startIcon={<LocationOn />}
                      >
                        {selectingPickup ? "Click on map for Pickup" : "Select Pickup on Map"}
                      </Button>
                      <Button
                        variant={selectingDrop ? "contained" : "outlined"}
                        onClick={() => {
                          setSelectingDrop(!selectingDrop);
                          if (selectingPickup) setSelectingPickup(false);
                        }}
                        startIcon={<LocationOn />}
                      >
                        {selectingDrop ? "Click on map for Drop" : "Select Drop on Map"}
                      </Button>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Button
                      fullWidth
                      variant="outlined"
                      size="large"
                      onClick={handleShowDrivers}
                      startIcon={<DirectionsBike />}
                      sx={{ mt: 1 }}
                    >
                      View Available Drivers ({availableDrivers.length})
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={8}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Button 
                        variant="contained" 
                        size="large"
                        onClick={() => {
                          if (availableDrivers.length === 0) {
                            fetchAvailableDrivers(bookingForm.bikeType);
                          }
                          setBookingDialog(true);
                        }}
                        disabled={!bookingForm.pickupLocation || !bookingForm.dropLocation || !bookingForm.distance}
                        sx={{ 
                          background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)',
                          px: 4
                        }}
                      >
                        <Add sx={{ mr: 1 }} />
                        Book Now
                      </Button>
                      {bookingForm.distance && (
                        <Typography variant="h6" color="primary">
                          Est. ₹{(bookingForm.distance * getFareRate(bookingForm.bikeType)).toFixed(0)}
                        </Typography>
                      )}
                    </Box>
                  </Grid>
                </Grid>

                {/* Available Drivers Section */}
                {showDrivers && (
                  <Grid container spacing={2} sx={{ mt: 3 }}>
                    <Grid item xs={12}>
                      <Typography variant="h6" gutterBottom>
                        Available Drivers
                      </Typography>
                    </Grid>
                    {availableDrivers.length === 0 ? (
                      <Grid item xs={12}>
                        <Alert severity="info">
                          No drivers available for {bookingForm.bikeType} bikes at the moment. Your ride will be assigned automatically.
                        </Alert>
                      </Grid>
                    ) : (
                      availableDrivers.map((driver) => (
                        <Grid item xs={12} sm={6} md={4} key={driver.id}>
                          <Card sx={{ height: '100%' }}>
                            <CardMedia
                              component="img"
                              height="200"
                              image={
                                driver.bikePhotoUrl && driver.bikePhotoStatus === 'APPROVED'
                                  ? `http://localhost:8080${driver.bikePhotoUrl}`
                                  : '/placeholder-bike.jpg' // Assume placeholder in public folder
                              }
                              alt={`${driver.firstName} ${driver.lastName}'s bike`}
                              sx={{ 
                                objectFit: driver.bikePhotoUrl && driver.bikePhotoStatus === 'APPROVED' ? 'cover' : 'contain',
                                backgroundColor: driver.bikePhotoUrl && driver.bikePhotoStatus === 'APPROVED' ? 'inherit' : '#f5f5f5'
                              }}
                            />
                            <CardContent>
                              <Typography variant="h6" gutterBottom>
                                {driver.firstName} {driver.lastName}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Rating value={driver.rating || 0} readOnly size="small" />
                                <Typography variant="body2" color="textSecondary" sx={{ ml: 1 }}>
                                  {driver.rating || 0}/5
                                </Typography>
                              </Box>
                              <Typography variant="body2" color="textSecondary" gutterBottom>
                                Bike: {driver.bikeType}
                              </Typography>
                              <Typography variant="body2" color="textSecondary">
                                Vehicle: {driver.vehicleNumber}
                              </Typography>
                            </CardContent>
                            <CardActions>
                              <Button 
                                fullWidth
                                variant="contained" 
                                size="small"
                                onClick={() => handleSelectDriver(driver)}
                                sx={{ 
                                  background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)'
                                }}
                              >
                                Select Driver
                              </Button>
                            </CardActions>
                          </Card>
                        </Grid>
                      ))
                    )}
                    <Grid item xs={12}>
                      <Button 
                        variant="outlined" 
                        onClick={() => setShowDrivers(false)}
                        sx={{ mt: 2 }}
                      >
                        Hide Drivers
                      </Button>
                    </Grid>
                  </Grid>
                )}
              </CardContent>
            </Card>

            {/* Recent Rides */}
            <Card className="dashboard-card">
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <History color="primary" />
                  Recent Rides
                </Typography>
                {rides.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <DirectionsBike sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="textSecondary" gutterBottom>
                      No rides yet
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Book your first ride to get started!
                    </Typography>
                  </Box>
                ) : (
                  <List sx={{ mt: 2 }}>
                    {rides.slice(0, 5).map((ride, index) => (
                      <React.Fragment key={ride.id}>
                        <ListItem sx={{ px: 0 }}>
                          <ListItemIcon>
                            {getStatusIcon(ride.status)}
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Typography variant="h6">
                                {ride.pickupLocation} → {ride.dropLocation}
                                {ride.status === 'ACCEPTED' && (
                                  <Typography variant="body2" color="success.main" sx={{ fontWeight: 'bold', mt: 0.5 }}>
                                    🚀 Journey begins!
                                  </Typography>
                                )}
                              </Typography>
                            }
                            secondary={
                              <Box sx={{ mt: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                  <Chip
                                    icon={getStatusIcon(ride.status)}
                                    label={ride.status}
                                    color={getStatusColor(ride.status)}
                                    size="small"
                                    variant="outlined"
                                  />
                                </Box>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                  <Typography variant="body2" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <DirectionsCar fontSize="small" />
                                    {ride.distance} km
                                  </Typography>
                                  <Typography variant="body2" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <MonetizationOn fontSize="small" />
                                    ₹{ride.fare}
                                  </Typography>
                                  <Typography variant="body2" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <AccessTime fontSize="small" />
                                    {new Date(ride.createdAt).toLocaleDateString()}
                                  </Typography>
                                </Box>
                              </Box>
                            }
                          />
                          <ListItemSecondaryAction>
                            {ride.status === 'REQUESTED' && (
                              <Button
                                variant="outlined"
                                color="error"
                                size="small"
                                onClick={() => handleCancelRide(ride.id)}
                                startIcon={<Cancel />}
                              >
                                Cancel
                              </Button>
                            )}
                            {ride.status === 'COMPLETED' && (
                              <Button
                                variant="outlined"
                                color="primary"
                                size="small"
                                onClick={() => handleOpenFeedback(ride)}
                                startIcon={<Star />}
                              >
                                Feedback
                              </Button>
                            )}
                          </ListItemSecondaryAction>
                        </ListItem>
                        {index < rides.slice(0, 5).length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Side Panel */}
          <Grid item xs={12} md={4}>
            {/* Profile Card */}
            <Card className="profile-card">
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Person color="primary" />
                  Profile
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar className="profile-avatar">
                    {user.firstName[0]}
                  </Avatar>
                  <Box>
                    <Typography variant="h6">
                      {user.firstName} {user.lastName}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Regular Rider
                    </Typography>
                  </Box>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Email fontSize="small" color="action" />
                  <Typography variant="body2">{user.email}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Phone fontSize="small" color="action" />
                  <Typography variant="body2">{user.phone}</Typography>
                </Box>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="stats-card">
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Star color="primary" />
                  Your Stats
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2">Total Rides</Typography>
                    <Typography variant="h6" color="primary">{user.totalRides}</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={(user.totalRides / 100) * 100} 
                    sx={{ mb: 2 }}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2">Completed</Typography>
                    <Typography variant="h6" color="success.main">
                      {rides.filter(r => r.status === 'COMPLETED').length}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2">Average Rating</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Star fontSize="small" color="warning" />
                      <Typography variant="h6">{user.rating}</Typography>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Floating Action Button */}
        <Fab 
          color="primary" 
          aria-label="book ride"
          sx={{ 
            position: 'fixed', 
            bottom: 16, 
            right: 16,
            background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)'
          }}
          onClick={() => setBookingDialog(true)}
        >
          <Add />
        </Fab>
          </>
        )}
      </Container>

      {/* Booking Dialog */}
      <Dialog open={bookingDialog} onClose={() => setBookingDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DirectionsBike color="primary" />
            Confirm Ride Booking
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Paper elevation={1} sx={{ p: 3, mb: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <LocationOn color="success" />
                  <Typography variant="body1">
                    <strong>Pickup:</strong> {bookingForm.pickupLocation}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <LocationOn color="error" />
                  <Typography variant="body1">
                    <strong>Destination:</strong> {bookingForm.dropLocation}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <DirectionsCar color="info" />
                  <Typography variant="body1">
                    <strong>Distance:</strong> {bookingForm.distance} km
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <MonetizationOn color="warning" />
                  <Typography variant="h6" color="primary">
                    <strong>Fare:</strong> ₹{(bookingForm.distance * getFareRate(bookingForm.bikeType)).toFixed(0)}
                  </Typography>
                </Box>
              </Grid>
              {selectedDriver && (
                <Grid item xs={12}>
                  <Card sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      Selected Driver
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <CardMedia
                        component="img"
                        sx={{ width: 80, height: 80, borderRadius: 2 }}
                        image={
                          selectedDriver.bikePhotoUrl && selectedDriver.bikePhotoStatus === 'APPROVED'
                            ? `http://localhost:8080${selectedDriver.bikePhotoUrl}`
                            : '/placeholder-bike.jpg'
                        }
                        alt={`${selectedDriver.firstName} ${selectedDriver.lastName}'s bike`}
                      />
                      <Box>
                        <Typography variant="h6">
                          {selectedDriver.firstName} {selectedDriver.lastName}
                        </Typography>
                        <Rating value={selectedDriver.rating || 0} readOnly size="small" />
                        <Typography variant="body2" color="textSecondary">
                          {selectedDriver.bikeType} | {selectedDriver.vehicleNumber}
                        </Typography>
                      </Box>
                    </Box>
                  </Card>
                </Grid>
              )}
              {availableDrivers.length === 0 && !selectedDriver && (
                <Grid item xs={12}>
                  <Alert severity="info">
                    No available drivers at the moment. The ride will be requested and assigned automatically.
                  </Alert>
                </Grid>
              )}
            </Grid>
          </Paper>
          {loading && <LinearProgress sx={{ mb: 2 }} />}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setBookingDialog(false)} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleBookingSubmit} 
            variant="contained" 
            disabled={loading}
            sx={{ 
              background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)',
              px: 4
            }}
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Feedback Dialog */}
      <Dialog open={feedbackDialog} onClose={() => setFeedbackDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Star color="primary" />
            Leave Feedback
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedRide && (
            <Paper elevation={1} sx={{ p: 3, mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                Ride: {selectedRide.pickupLocation} → {selectedRide.dropLocation}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                {new Date(selectedRide.createdAt).toLocaleDateString()} • ₹{selectedRide.fare}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ mb: 2 }}>
                <Typography variant="body1" gutterBottom>
                  How was your experience?
                </Typography>
                <Rating
                  name="feedback-rating"
                  value={feedbackRating}
                  onChange={(event, newValue) => {
                    setFeedbackRating(newValue);
                  }}
                  size="large"
                />
              </Box>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Additional Comments (Optional)"
                placeholder="Tell us more about your ride experience..."
                value={feedbackComment}
                onChange={(e) => setFeedbackComment(e.target.value)}
                variant="outlined"
              />
            </Paper>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setFeedbackDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmitFeedback}
            variant="contained"
            disabled={feedbackRating === 0}
            sx={{
              background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)',
              px: 4
            }}
          >
            Submit Feedback
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default UserDashboard;