import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Typography, Grid, Card, CardContent,
  Button, Box, Alert, List, ListItem, ListItemText,
  Chip, AppBar, Toolbar, IconButton, Avatar, Paper,
  LinearProgress, Divider, ListItemIcon, ListItemSecondaryAction,
  Badge, Switch, FormControlLabel
} from '@mui/material';
import {
  DirectionsBike, LocationOn, Schedule, Star, Person,
  Phone, Email, History, Cancel, CheckCircle, PlayArrow,
  Stop, DirectionsCar, AccessTime, MonetizationOn, Map,
  Speed, LocalGasStation, Directions, NotificationsActive
} from '@mui/icons-material';
import { rideAPI, driverAPI, fileAPI } from '../services/api';
import './DriverDashboard.css';
function DriverDashboard({ onLogout }) {
  const navigate = useNavigate();
  const [driver, setDriver] = useState({
    id: null,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    vehicleNumber: '',
    licenseNumber: '',
    rating: 0,
    totalRides: 0,
    isAvailable: false,
    isApproved: false,
    totalEarnings: 0
  });
  const [rides, setRides] = useState([]);
  const [availableRides, setAvailableRides] = useState([]);
  const [alert, setAlert] = useState({ show: false, message: '', severity: 'success' });
  const [isOnline, setIsOnline] = useState(true);
  const [loading, setLoading] = useState(true);
  const [bikePhotoFile, setBikePhotoFile] = useState(null);
  const [uploadingBikePhoto, setUploadingBikePhoto] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
    }
  }, [navigate]);

  const fetchDriverData = useCallback(async () => {
    try {
      // Get driver data from localStorage (set during login)
      const userData = localStorage.getItem('user');
      if (userData) {
        const driverData = JSON.parse(userData);
        setDriver(driverData);
        // Use isAvailable from login response if available, otherwise default to false
        setIsOnline(driverData.isAvailable !== undefined ? driverData.isAvailable : false);

        // Fetch additional driver statistics
        const response = await driverAPI.getStats(driverData.id);
        const stats = response.data;

        // Update driver with stats from backend
        setDriver(prev => ({
          ...prev,
          rating: stats.driver.rating || 0,
          totalRides: stats.totalRides || 0,
          totalEarnings: stats.totalEarnings || 0,
          isAvailable: stats.driver.isAvailable
        }));

        // Update isOnline with the latest from backend
        setIsOnline(stats.driver.isAvailable || false);
      }
    } catch (error) {
      console.error('Error fetching driver data:', error);
      setAlert({
        show: true,
        severity: 'error',
        message: 'Failed to fetch driver information'
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDriverRides = useCallback(async () => {
    try {
      const response = await rideAPI.getByDriverId(driver.id);
      setRides(response.data);
    } catch (error) {
      console.error('Error fetching rides:', error);
      setAlert({
        show: true,
        severity: 'error',
        message: 'Failed to fetch your rides'
      });
    }
  }, [driver.id]);

  const fetchPendingRides = useCallback(async () => {
    try {
      const response = await rideAPI.getPending(driver.id);
      setAvailableRides(response.data);
    } catch (error) {
      console.error('Error fetching pending rides:', error);
      setAlert({
        show: true,
        severity: 'error',
        message: 'Failed to fetch pending rides'
      });
    }
  }, [driver.id]);

  useEffect(() => {
    fetchDriverData();
  }, [fetchDriverData]);

  useEffect(() => {
    if (driver.id) {
      fetchDriverRides();
      if (isOnline) {
        fetchPendingRides();
        const interval = setInterval(fetchPendingRides, 10000); // Refresh every 10 seconds
        return () => clearInterval(interval);
      }
    }
  }, [driver.id, fetchDriverRides, fetchPendingRides, isOnline]);

  const handleAcceptRide = async (rideId) => {
    try {
      await rideAPI.accept(rideId, driver.id);
      setAlert({ show: true, message: 'Ride accepted successfully! 🎉', severity: 'success' });
      fetchDriverRides();
      fetchPendingRides();
    } catch (error) {
      setAlert({ show: true, message: 'Failed to accept ride', severity: 'error' });
    }
  };

  const handleStartRide = async (rideId) => {
    try {
      await rideAPI.start(rideId);
      setAlert({ show: true, message: 'Ride started successfully!', severity: 'success' });
      fetchDriverRides();
    } catch (error) {
      setAlert({ show: true, message: 'Failed to start ride', severity: 'error' });
    }
  };

  const handleCompleteRide = async (rideId) => {
    try {
      await rideAPI.complete(rideId);
      setAlert({ show: true, message: 'Ride completed successfully! 💰', severity: 'success' });
      fetchDriverRides();
    } catch (error) {
      setAlert({ show: true, message: 'Failed to complete ride', severity: 'error' });
    }
  };

  const toggleOnlineStatus = async () => {
    try {
      const newStatus = !isOnline;
      await driverAPI.updateAvailability(driver.id, newStatus);
      setIsOnline(newStatus);
      setDriver(prev => ({ ...prev, isAvailable: newStatus }));

      // Update localStorage with new availability status
      const userData = JSON.parse(localStorage.getItem('user'));
      if (userData) {
        userData.isAvailable = newStatus;
        localStorage.setItem('user', JSON.stringify(userData));
      }

      setAlert({
        show: true,
        message: `You are now ${newStatus ? 'online' : 'offline'}`,
        severity: 'success'
      });
    } catch (error) {
      console.error('Error updating availability:', error);
      setAlert({
        show: true,
        message: 'Failed to update online status',
        severity: 'error'
      });
    }
  };

  const handleBikePhotoUpload = async () => {
    if (!bikePhotoFile) {
      setAlert({
        show: true,
        message: 'Please select a photo to upload',
        severity: 'warning'
      });
      return;
    }

    setUploadingBikePhoto(true);
    try {
      const response = await fileAPI.uploadBikePhoto(bikePhotoFile, driver.id);
      setDriver(prev => ({ ...prev, bikePhotoUrl: response.data.url, bikePhotoStatus: 'PENDING_REVIEW' }));
      setBikePhotoFile(null);
      setAlert({
        show: true,
        message: 'Bike photo uploaded successfully! It will be reviewed by admin.',
        severity: 'success'
      });
    } catch (error) {
      console.error('Error uploading bike photo:', error);
      setAlert({
        show: true,
        message: 'Failed to upload bike photo',
        severity: 'error'
      });
    } finally {
      setUploadingBikePhoto(false);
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

  const currentRide = rides.find(ride => ride.status === 'ONGOING');
  const pendingRides = rides.filter(ride => ride.status === 'ACCEPTED');
  const completedToday = rides.filter(ride =>
    ride.status === 'COMPLETED' &&
    new Date(ride.completedAt).toDateString() === new Date().toDateString()
  );

  return (
    <Box className="driver-dashboard">
      {/* Header */}
      <AppBar position="static" elevation={0} className="driver-header">
        <Toolbar>
          <DirectionsBike sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Driver Dashboard
          </Typography>
          <div className="status-toggle-container">
            <span className="status-toggle-label">
              {isOnline ? 'Online' : 'Offline'}
            </span>
            <Switch
              checked={isOnline}
              onChange={toggleOnlineStatus}
              className="status-toggle"
            />
          </div>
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

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <LinearProgress sx={{ width: '100%' }} />
          </Box>
        ) : (
          <>
            {/* Status Banner */}
            <Paper className={`status-banner ${isOnline ? 'online' : 'offline'} fade-in`}>
              <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`}></div>
              <div>
                <div className={`status-text ${isOnline ? 'online' : 'offline'}`}>
                  {isOnline ? 'You are Online' : 'You are Offline'}
                </div>
                <div className="status-subtitle">
                  {isOnline ? 'Ready to accept ride requests' : 'Go online to start receiving rides'}
                </div>
              </div>
            </Paper>

            {/* Stats Grid */}
            <div className="driver-stats-grid">
              <Card className="driver-metric-card slide-up">
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography className="driver-metric-value">
                        {driver.totalRides}
                      </Typography>
                      <Typography variant="h6" className="driver-metric-label">
                        Total Rides
                      </Typography>
                    </Box>
                    <Box className="driver-stat-icon">
                      <DirectionsBike />
                    </Box>
                  </Box>
                </CardContent>
              </Card>

              <Card className="driver-metric-card slide-up">
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography className="driver-metric-value">
                        ₹{driver.totalEarnings.toLocaleString()}
                      </Typography>
                      <Typography variant="h6" className="driver-metric-label">
                        Total Earnings
                      </Typography>
                    </Box>
                    <Box className="driver-stat-icon">
                      <MonetizationOn />
                    </Box>
                  </Box>
                </CardContent>
              </Card>

              <Card className="driver-metric-card slide-up">
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography className="driver-metric-value">
                        {driver.rating}
                      </Typography>
                      <Typography variant="h6" className="driver-metric-label">
                        Rating
                      </Typography>
                    </Box>
                    <Box className="driver-stat-icon">
                      <Star />
                    </Box>
                  </Box>
                </CardContent>
              </Card>

              <Card className="driver-metric-card slide-up">
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography className="driver-metric-value">
                        {completedToday.length}
                      </Typography>
                      <Typography variant="h6" className="driver-metric-label">
                        Today's Rides
                      </Typography>
                    </Box>
                    <Box className="driver-stat-icon">
                      <Speed />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </div>

            {/* Content Grid */}
            <div className="driver-content-grid">
              {/* Main Content */}
              <div>
                {/* Current Ride */}
                {currentRide && (
                  <Card className="driver-dashboard-card">
                    <div className="driver-card-header">
                      <Typography variant="h6">
                        <DirectionsBike sx={{ mr: 1 }} />
                        Current Ride
                      </Typography>
                    </div>
                    <CardContent className="driver-card-content">
                      <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="h6" gutterBottom>
                              {currentRide.pickupLocation} → {currentRide.dropLocation}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                              <Chip
                                icon={<DirectionsCar />}
                                label={`${currentRide.distance} km`}
                                color="info"
                                variant="outlined"
                              />
                              <Chip
                                icon={<MonetizationOn />}
                                label={`₹${currentRide.fare}`}
                                color="success"
                                variant="outlined"
                              />
                            </Box>
                            <Typography variant="body2" color="textSecondary">
                              Customer: {currentRide.user?.firstName} {currentRide.user?.lastName}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', alignItems: 'center', height: '100%' }}>
                            <Button
                              variant="contained"
                              color="success"
                              size="large"
                              onClick={() => handleCompleteRide(currentRide.id)}
                              startIcon={<CheckCircle />}
                              sx={{ px: 4 }}
                            >
                              Complete Ride
                            </Button>
                          </Box>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                )}

                {/* Available Rides */}
                {isOnline && availableRides.length > 0 && (
                  <Card className="driver-dashboard-card">
                    <div className="driver-card-header">
                      <Typography variant="h6">
                        <NotificationsActive sx={{ mr: 1 }} />
                        Pending Requests
                        <Badge badgeContent={availableRides.length} color="primary" sx={{ ml: 1 }} />
                      </Typography>
                    </div>
                    <CardContent className="driver-card-content">
                      {availableRides.map((ride) => (
                        <div key={ride.id} className="ride-request-card">
                          <div className="ride-request-header">
                            <div className="ride-request-icon">🔔</div>
                            <div className="ride-request-title">New Ride Request</div>
                          </div>
                          <div className="ride-request-details">
                            <div className="ride-detail-item">
                              <span className="ride-detail-label">Route:</span>
                              <span className="ride-detail-value">{ride.pickupLocation} → {ride.dropLocation}</span>
                            </div>
                            <div className="ride-detail-item">
                              <span className="ride-detail-label">Distance:</span>
                              <span className="ride-detail-value">{ride.distance} km</span>
                            </div>
                            <div className="ride-detail-item">
                              <span className="ride-detail-label">Fare:</span>
                              <span className="ride-detail-value">₹{ride.fare}</span>
                            </div>
                            <div className="ride-detail-item">
                              <span className="ride-detail-label">Customer:</span>
                              <span className="ride-detail-value">{ride.user?.firstName} {ride.user?.lastName}</span>
                            </div>
                          </div>
                          <div className="ride-actions">
                            <Button
                              className="ride-accept-btn"
                              onClick={() => handleAcceptRide(ride.id)}
                            >
                              Accept Ride
                            </Button>
                            <Button
                              className="ride-reject-btn"
                              onClick={() => {/* Handle reject */}}
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* No Pending Rides Message */}
                {isOnline && availableRides.length === 0 && !currentRide && (
                  <Card className="driver-dashboard-card">
                    <CardContent className="driver-card-content" sx={{ textAlign: 'center', py: 6 }}>
                      <Schedule sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                      <Typography variant="h6" color="textSecondary" gutterBottom>
                        No pending requests
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Stay online to receive ride requests
                      </Typography>
                    </CardContent>
                  </Card>
                )}

                {/* Recent Rides */}
                <Card className="driver-dashboard-card">
                  <div className="driver-card-header">
                    <Typography variant="h6">
                      <History sx={{ mr: 1 }} />
                      Recent Rides
                    </Typography>
                  </div>
                  <CardContent className="driver-card-content">
                    {rides.length === 0 ? (
                      <Box sx={{ textAlign: 'center', py: 6 }}>
                        <DirectionsBike sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
                        <Typography variant="h6" color="textSecondary" gutterBottom>
                          No rides yet
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          Start accepting rides to see your history here
                        </Typography>
                      </Box>
                    ) : (
                      <List sx={{ mt: 2 }}>
                        {rides.slice(0, 10).map((ride, index) => (
                          <React.Fragment key={ride.id}>
                            <ListItem sx={{ px: 0 }}>
                              <ListItemIcon>
                                {getStatusIcon(ride.status)}
                              </ListItemIcon>
                              <ListItemText
                                primary={
                                  <Typography variant="h6">
                                    {ride.pickupLocation} → {ride.dropLocation}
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
                                {ride.status === 'ACCEPTED' && (
                                  <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    onClick={() => handleStartRide(ride.id)}
                                    startIcon={<PlayArrow />}
                                  >
                                    Start
                                  </Button>
                                )}
                              </ListItemSecondaryAction>
                            </ListItem>
                            {index < rides.slice(0, 10).length - 1 && <Divider />}
                          </React.Fragment>
                        ))}
                      </List>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Side Panel */}
              <div>
                {/* Profile Card */}
                <Card className="driver-dashboard-card">
                  <div className="driver-card-header">
                    <Typography variant="h6">
                      <Person sx={{ mr: 1 }} />
                      Driver Profile
                    </Typography>
                  </div>
                  <CardContent className="driver-card-content">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Avatar className="profile-avatar">
                        <DirectionsBike />
                      </Avatar>
                      <Box>
                        <Typography variant="h6">
                          {driver.firstName} {driver.lastName}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          Professional Driver
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                          <Star fontSize="small" color="warning" />
                          <Typography variant="body2">{driver.rating}</Typography>
                        </Box>
                      </Box>
                    </Box>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Email fontSize="small" color="action" />
                      <Typography variant="body2">{driver.email}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Phone fontSize="small" color="action" />
                      <Typography variant="body2">{driver.phone}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <DirectionsCar fontSize="small" color="action" />
                      <Typography variant="body2">{driver.vehicleNumber}</Typography>
                    </Box>
                  </CardContent>
                </Card>

                {/* Daily Stats */}
                <Card className="driver-dashboard-card">
                  <div className="driver-card-header">
                    <Typography variant="h6">
                      <Speed sx={{ mr: 1 }} />
                      Today's Performance
                    </Typography>
                  </div>
                  <CardContent className="driver-card-content">
                    <Box sx={{ mt: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="body2">Rides Completed</Typography>
                        <Typography variant="h6" color="primary">{completedToday.length}</Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={(completedToday.length / 20) * 100}
                        sx={{ mb: 2 }}
                      />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="body2">Earnings</Typography>
                        <Typography variant="h6" color="success.main">
                          ₹{completedToday.reduce((sum, ride) => sum + (ride.fare || 0), 0)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="body2">Rating</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Star fontSize="small" color="warning" />
                          <Typography variant="h6">{driver.rating}</Typography>
                        </Box>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>

                {/* Vehicle Info */}
                <Card className="driver-dashboard-card">
                  <div className="driver-card-header">
                    <Typography variant="h6">
                      <LocalGasStation sx={{ mr: 1 }} />
                      Vehicle Info
                    </Typography>
                  </div>
                  <CardContent className="driver-card-content">
                    <Box sx={{ mt: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Vehicle Number</Typography>
                        <Typography variant="body2" fontWeight="bold">{driver.vehicleNumber}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">License</Typography>
                        <Typography variant="body2" fontWeight="bold">{driver.licenseNumber}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Status</Typography>
                        <Chip
                          label={driver.isApproved ? 'Approved' : 'Pending'}
                          color={driver.isApproved ? 'success' : 'warning'}
                          size="small"
                        />
                      </Box>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="body2" sx={{ mb: 1 }}>Bike Photo</Typography>
                      {driver.bikePhotoUrl ? (
                        <Box sx={{ mb: 2 }}>
                          <img
                            src={`http://localhost:8080/api/files/download/${driver.bikePhotoUrl}`}
                            alt="Bike"
                            style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '8px' }}
                          />
                          <Chip
                            label={driver.bikePhotoStatus === 'VERIFIED' ? 'Verified' : driver.bikePhotoStatus === 'PENDING_REVIEW' ? 'Under Review' : 'Rejected'}
                            color={driver.bikePhotoStatus === 'VERIFIED' ? 'success' : driver.bikePhotoStatus === 'PENDING_REVIEW' ? 'warning' : 'error'}
                            size="small"
                            sx={{ mt: 1 }}
                          />
                        </Box>
                      ) : (
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                          No bike photo uploaded
                        </Typography>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setBikePhotoFile(e.target.files[0])}
                        style={{ display: 'none' }}
                        id="bike-photo-input"
                      />
                      <label htmlFor="bike-photo-input">
                        <Button
                          variant="outlined"
                          component="span"
                          fullWidth
                          sx={{ mb: 1 }}
                        >
                          {bikePhotoFile ? bikePhotoFile.name : 'Select Bike Photo'}
                        </Button>
                      </label>
                      <Button
                        variant="contained"
                        fullWidth
                        onClick={handleBikePhotoUpload}
                        disabled={!bikePhotoFile || uploadingBikePhoto}
                      >
                        {uploadingBikePhoto ? 'Uploading...' : 'Upload Bike Photo'}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </Container>
    </Box>
  );
}

export default DriverDashboard;
