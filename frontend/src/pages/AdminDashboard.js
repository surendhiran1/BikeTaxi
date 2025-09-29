import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Typography,
  Button, Box, Alert,
  Chip, Tabs, Tab, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, AppBar, Toolbar, IconButton,
  Avatar, Grid, Card, CardContent, LinearProgress, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions, List,
  ListItem, ListItemText, ListItemIcon, Badge, Switch,
  FormControlLabel, TextField
} from '@mui/material';
import {
  AdminPanelSettings, Person, DirectionsBike, Assessment,
  CheckCircle, Cancel, Block, PlayArrow, Stop,
  TrendingUp, People, LocalTaxi, AttachMoney,
  Notifications, Security, Dashboard, History,
  VerifiedUser, Warning, Error, Info, AttachFile, CameraAlt, Star
} from '@mui/icons-material';
import { Rating } from '@mui/material';
import { adminAPI, driverAPI, userAPI, rideAPI, feedbackAPI } from '../services/api';
import './AdminDashboard.css';
function AdminDashboard({ onLogout }) {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState({
    id: null,
    firstName: '',
    lastName: '',
    email: '',
    role: ''
  });
  const [activeTab, setActiveTab] = useState(0);
  const [drivers, setDrivers] = useState([]);
  const [users, setUsers] = useState([]);
  const [rides, setRides] = useState([]);
  const [alert, setAlert] = useState({ show: false, message: '', severity: 'success' });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [bikeVerifyDialogOpen, setBikeVerifyDialogOpen] = useState(false);
  const [bikeRejectionReason, setBikeRejectionReason] = useState('');
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
    }
  }, [navigate]);

  const fetchAdminData = useCallback(async () => {
    try {
      // Get admin data from localStorage (set during login)
      const userData = localStorage.getItem('user');
      if (userData) {
        const adminInfo = JSON.parse(userData);
        setAdmin(adminInfo);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      setAlert({
        show: true,
        severity: 'error',
        message: 'Failed to fetch admin information'
      });
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  useEffect(() => {
    if (admin.id) {
    fetchAllData();
    }
  }, [admin.id]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [driversRes, usersRes, ridesRes, feedbacksRes] = await Promise.all([
        adminAPI.getAllDrivers(),
        userAPI.getAll(),
        rideAPI.getAll(),
        adminAPI.getAllFeedbacks()
      ]);
      setDrivers(driversRes.data);
      setUsers(usersRes.data);
      setRides(ridesRes.data);
      setFeedbacks(feedbacksRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      setAlert({ show: true, message: 'Failed to fetch data', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveDriver = async (driverId) => {
    try {
      await driverAPI.approve(driverId);
      setAlert({ show: true, message: 'Driver approved successfully! ✅', severity: 'success' });
      fetchAllData();
    } catch (error) {
      setAlert({ show: true, message: 'Failed to approve driver', severity: 'error' });
    }
  };

  const handleBlockDriver = async (driverId) => {
    try {
      await driverAPI.block(driverId);
      setAlert({ show: true, message: 'Driver blocked successfully', severity: 'success' });
      fetchAllData();
    } catch (error) {
      setAlert({ show: true, message: 'Failed to block driver', severity: 'error' });
    }
  };

  const handleUnblockDriver = async (driverId) => {
    try {
      await driverAPI.unblock(driverId);
      setAlert({ show: true, message: 'Driver unblocked successfully', severity: 'success' });
      fetchAllData();
    } catch (error) {
      setAlert({ show: true, message: 'Failed to unblock driver', severity: 'error' });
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

  const getDriverStatusColor = (driver) => {
    if (!driver.isApproved) return 'warning';
    if (driver.isAvailable) return 'success';
    return 'error';
  };

  const getDriverStatusText = (driver) => {
    if (!driver.isApproved) return 'Pending Approval';
    if (driver.isAvailable) return 'Online';
    return 'Offline';
  };

  const getDocumentStatusColor = (status) => {
    switch (status) {
      case 'APPROVED':
        return 'success';
      case 'REJECTED':
        return 'error';
      default:
        return 'warning';
    }
  };

  const handleViewDocuments = (driver) => {
    setSelectedDriver(driver);
    setVerifyDialogOpen(true);
  };

  const handleApproveDocuments = async (id) => {
    try {
      await adminAPI.approveDriverDocuments(id);
      fetchAllData();
      setVerifyDialogOpen(false);
      setAlert({ show: true, severity: 'success', message: 'Documents approved successfully' });
    } catch (err) {
      setAlert({ show: true, severity: 'error', message: 'Failed to approve documents' });
    }
  };

  const handleRejectDocuments = async (id) => {
    if (!rejectionReason.trim()) {
      setAlert({ show: true, severity: 'warning', message: 'Please provide a rejection reason' });
      return;
    }
    try {
      await adminAPI.rejectDriverDocuments(id, rejectionReason);
      fetchAllData();
      setVerifyDialogOpen(false);
      setRejectionReason('');
      setAlert({ show: true, severity: 'success', message: 'Documents rejected successfully' });
    } catch (err) {
      setAlert({ show: true, severity: 'error', message: 'Failed to reject documents' });
    }
  };

  const handleViewBikePhoto = (driver) => {
    setSelectedDriver(driver);
    setBikeVerifyDialogOpen(true);
  };

  const handleApproveBikePhoto = async (id) => {
    try {
      await adminAPI.approveBikePhoto(id);
      fetchAllData();
      setBikeVerifyDialogOpen(false);
      setAlert({ show: true, severity: 'success', message: 'Bike photo approved successfully' });
    } catch (err) {
      setAlert({ show: true, severity: 'error', message: 'Failed to approve bike photo' });
    }
  };

  const handleRejectBikePhoto = async (id) => {
    if (!bikeRejectionReason.trim()) {
      setAlert({ show: true, severity: 'warning', message: 'Please provide a rejection reason' });
      return;
    }
    try {
      await adminAPI.rejectBikePhoto(id, bikeRejectionReason);
      fetchAllData();
      setBikeVerifyDialogOpen(false);
      setBikeRejectionReason('');
      setAlert({ show: true, severity: 'success', message: 'Bike photo rejected successfully' });
    } catch (err) {
      setAlert({ show: true, severity: 'error', message: 'Failed to reject bike photo' });
    }
  };

  // Calculate statistics
  const stats = {
    totalUsers: users.length,
    totalDrivers: drivers.length,
    approvedDrivers: drivers.filter(d => d.isApproved).length,
    onlineDrivers: drivers.filter(d => d.isApproved && d.isAvailable).length,
    totalRides: rides.length,
    completedRides: rides.filter(r => r.status === 'COMPLETED').length,
    activeRides: rides.filter(r => ['REQUESTED', 'ACCEPTED', 'ONGOING'].includes(r.status)).length,
    totalRevenue: rides.filter(r => r.status === 'COMPLETED').reduce((sum, ride) => sum + (ride.fare || 0), 0),
    pendingApprovals: drivers.filter(d => !d.isApproved).length,
    pendingBikePhotos: drivers.filter(d => d.bikePhotoStatus === 'PENDING_REVIEW').length
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <Card className="metric-card fade-in-up" sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography className="metric-value">
              {value}
            </Typography>
            <Typography variant="h6" className="metric-label">
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="textSecondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box className="stat-icon">
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box className="admin-dashboard">
      <div className="floating-bike">🏍️</div>
      <div className="floating-lock">🔒</div>
      <div className="floating-shield">🛡️</div>
      {/* Header */}
      <AppBar position="static" elevation={0} className="dashboard-header">
        <Toolbar>
          <AdminPanelSettings sx={{ mr: 2, color: 'var(--primary-color)' }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Admin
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
          {loading && <LinearProgress sx={{ mb: 2 }} />}
          {/* Welcome Section */}
        <Paper className="welcome-section fade-in-up">
          <Grid container spacing={3} alignItems="center">
            <Grid item>
              <Box className="avatar" sx={{ width: 80, height: 80, fontSize: '2.5rem' }}>
                <AdminPanelSettings sx={{ fontSize: 40 }} />
              </Box>
            </Grid>
            <Grid item xs>
              <Typography variant="h4" gutterBottom className="welcome-title">
                Welcome, {admin.firstName}! 🛡️
              </Typography>
              <Typography variant="h6" className="welcome-subtitle">
                Manage your Bike Taxi platform
              </Typography>
              <Box sx={{ display: 'flex', gap: 3, mt: 2 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {stats.totalUsers}
                  </Typography>
                  <Typography variant="body2">Total Users</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 3, mt: 2 }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {stats.totalDrivers}
                    </Typography>
                    <Typography variant="body2">Total Drivers</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {stats.pendingBikePhotos}
                    </Typography>
                    <Typography variant="body2">Pending Bike Photos</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {stats.totalRides}
                    </Typography>
                    <Typography variant="body2">Total Rides</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      ₹{stats.totalRevenue.toLocaleString()}
                    </Typography>
                    <Typography variant="body2">Revenue</Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon={<People />}
            color="primary"
            subtitle="Registered users"
          />
          <StatCard
            title="Active Drivers"
            value={stats.onlineDrivers}
            icon={<DirectionsBike />}
            color="success"
            subtitle={`${stats.approvedDrivers} approved`}
          />
          <StatCard
            title="Pending Approvals"
            value={stats.pendingApprovals}
            icon={<Warning />}
            color="warning"
            subtitle="Driver applications"
          />
          <StatCard
            title="Pending Bike Photos"
            value={stats.pendingBikePhotos}
            icon={<CameraAlt />}
            color="secondary"
            subtitle="Awaiting review"
          />
          <StatCard
            title="Active Rides"
            value={stats.activeRides}
            icon={<TrendingUp />}
            color="info"
            subtitle={`${stats.completedRides} completed`}
          />
        </div>

        {/* Main Content Tabs */}
        <Paper className="dashboard-card">
          <Tabs value={activeTab} onChange={handleTabChange} className="dashboard-tabs">
            <Tab label="Drivers" icon={<DirectionsBike />} />
            <Tab label="Users" icon={<People />} />
            <Tab label="Rides" icon={<Assessment />} />
            <Tab label="Feedbacks" icon={<Star />} />
            <Tab label="System" icon={<Dashboard />} />
          </Tabs>

          <Box sx={{ p: 3 }}>
            {/* Drivers Tab */}
            {activeTab === 0 && (
              <Box>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                  <DirectionsBike color="primary" />
                  Driver Management
                </Typography>
                <TableContainer className="dashboard-table">
      <Table>
        <TableHead>
          <TableRow>
                        <TableCell>Driver</TableCell>
                        <TableCell>Contact</TableCell>
            <TableCell>Vehicle</TableCell>
                        <TableCell>Status</TableCell>
            <TableCell>Documents</TableCell>
            <TableCell>Bike Photo</TableCell>
            <TableCell>Rating</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {drivers.map((driver) => (
            <TableRow key={driver.id}>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Avatar sx={{ bgcolor: 'primary.main' }}>
                                <DirectionsBike />
                              </Avatar>
                              <Box>
                                <Typography variant="subtitle1">
                                  {driver.firstName} {driver.lastName}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                  {driver.licenseNumber}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{driver.email}</Typography>
                            <Typography variant="body2" color="textSecondary">{driver.phone}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{driver.vehicleNumber}</Typography>
                          </TableCell>
              <TableCell>
                <Chip
                  label={getDriverStatusText(driver)}
                  color={getDriverStatusColor(driver)}
                  size="small"
                  className={`status-${getDriverStatusText(driver).toLowerCase().replace(' ', '-')}`}
                />
              </TableCell>
              <TableCell>
                <Chip
                  label={driver.documentStatus || 'N/A'}
                  color={getDocumentStatusColor(driver.documentStatus)}
                  size="small"
                />
              </TableCell>
              <TableCell>
                <Chip
                  label={driver.bikePhotoStatus || 'Not Uploaded'}
                  color={driver.bikePhotoStatus === 'VERIFIED' ? 'success' : driver.bikePhotoStatus === 'PENDING_REVIEW' ? 'warning' : 'default'}
                  size="small"
                />
              </TableCell>
              <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Typography variant="body2">{driver.rating || 0}</Typography>
                              <Assessment fontSize="small" color="warning" />
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button
                                variant="outlined"
                                size="small"
                                onClick={() => handleViewDocuments(driver)}
                                startIcon={<AttachFile />}
                                sx={{ mr: 1 }}
                              >
                                View Docs
                              </Button>
                              {driver.bikePhotoStatus === 'PENDING_REVIEW' && (
                                <Button
                                  variant="outlined"
                                  size="small"
                                  onClick={() => handleViewBikePhoto(driver)}
                                  startIcon={<CameraAlt />}
                                  sx={{ mr: 1 }}
                                >
                                  Review Bike Photo
                                </Button>
                              )}
                              {!driver.isApproved ? (
                  <Button
                    size="small"
                    variant="contained"
                    color="success"
                    onClick={() => handleApproveDriver(driver.id)}
                                  startIcon={<CheckCircle />}
                    className="action-button"
                  >
                    Approve
                  </Button>
                              ) : driver.isAvailable ? (
                  <Button
                    size="small"
                    variant="contained"
                    color="error"
                    onClick={() => handleBlockDriver(driver.id)}
                                  startIcon={<Block />}
                    className="action-button reject"
                  >
                    Block
                  </Button>
                              ) : (
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="success"
                                  onClick={() => handleUnblockDriver(driver.id)}
                                  startIcon={<CheckCircle />}
                                  className="action-button"
                                >
                                  Unblock
                  </Button>
                )}
                            </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
              </Box>
            )}

            {/* Users Tab */}
            {activeTab === 1 && (
              <Box>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                  <People color="primary" />
                  User Management
                </Typography>
                <TableContainer className="dashboard-table">
      <Table>
        <TableHead>
          <TableRow>
                        <TableCell>User</TableCell>
                        <TableCell>Contact</TableCell>
                        <TableCell>Role</TableCell>
                        <TableCell>Join Date</TableCell>
                        <TableCell>Total Rides</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Avatar sx={{ bgcolor: 'primary.main' }}>
                                <Person />
                              </Avatar>
                              <Typography variant="subtitle1">
                                {user.firstName} {user.lastName}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{user.email}</Typography>
                            <Typography variant="body2" color="textSecondary">{user.phone}</Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={user.role || 'USER'}
                              color="primary"
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {rides.filter(r => r.userId === user.id).length}
                            </Typography>
                          </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
              </Box>
            )}

            {/* Rides Tab */}
            {activeTab === 2 && (
              <Box>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                  <Assessment color="primary" />
                  Ride Management
                </Typography>
                <TableContainer className="dashboard-table">
      <Table>
        <TableHead>
          <TableRow>
                        <TableCell>Ride ID</TableCell>
                        <TableCell>Route</TableCell>
                        <TableCell>Customer</TableCell>
                        <TableCell>Driver</TableCell>
                        <TableCell>Status</TableCell>
            <TableCell>Fare</TableCell>
                        <TableCell>Date</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rides.map((ride) => (
            <TableRow key={ride.id}>
              <TableCell>
                            <Typography variant="body2" fontWeight="bold">
                              #{ride.id}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                {ride.pickupLocation} → {ride.dropLocation}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {ride.distance} km
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {ride.user?.firstName} {ride.user?.lastName}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {ride.driver?.firstName} {ride.driver?.lastName}
                            </Typography>
              </TableCell>
              <TableCell>
                <Chip
                  label={ride.status}
                  color={getStatusColor(ride.status)}
                  size="small"
                />
              </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold">
                              ₹{ride.fare}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {new Date(ride.createdAt).toLocaleDateString()}
                            </Typography>
                          </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
              </Box>
            )}

            {/* Feedbacks Tab */}
            {activeTab === 3 && (
              <Box>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                  <Star color="primary" />
                  User Feedbacks
                </Typography>
                <TableContainer className="dashboard-table">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>User</TableCell>
                        <TableCell>Rating</TableCell>
                        <TableCell>Comment</TableCell>
                        <TableCell>Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {feedbacks.map((feedback) => (
                        <TableRow key={feedback.id}>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Avatar sx={{ bgcolor: 'primary.main' }}>
                                <Person />
                              </Avatar>
                              <Box>
                                <Typography variant="subtitle1">
                                  {feedback.user?.firstName} {feedback.user?.lastName}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                  {feedback.user?.email}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Rating value={feedback.rating} readOnly size="small" />
                              <Typography variant="body2">{feedback.rating}/5</Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {feedback.comment || 'No comment provided'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {new Date(feedback.createdAt).toLocaleDateString()}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                {feedbacks.length === 0 && (
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <Star sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="textSecondary" gutterBottom>
                      No feedbacks yet
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      User feedbacks will appear here once submitted.
                    </Typography>
                  </Box>
                )}
              </Box>
            )}

            {/* System Tab */}
            {activeTab === 4 && (
              <Box>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                  <Dashboard color="primary" />
                  System Overview
      </Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Card className="dashboard-card slide-in-left">
                      <div className="card-header">
                        <Typography variant="h6">
                          <TrendingUp sx={{ mr: 1 }} />
                          Platform Performance
                        </Typography>
                      </div>
                      <CardContent className="card-content">
                        <Box sx={{ mt: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2">Driver Utilization</Typography>
                            <Typography variant="body2">{Math.round((stats.onlineDrivers / stats.approvedDrivers) * 100)}%</Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={(stats.onlineDrivers / stats.approvedDrivers) * 100}
                            sx={{ mb: 2 }}
                          />
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2">Ride Completion Rate</Typography>
                            <Typography variant="body2">{Math.round((stats.completedRides / stats.totalRides) * 100)}%</Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={(stats.completedRides / stats.totalRides) * 100}
                            sx={{ mb: 2 }}
                          />
      </Box>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <Card className="dashboard-card slide-in-up">
                      <CardContent>
                        <Box className="stat-box">
                          <Typography variant="h6" className="stat-title">
                            Pending Verifications
                          </Typography>
                          <Typography variant="h4" className="stat-number">
                            {drivers.filter(d => d.documentStatus === 'PENDING').length}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Card className="dashboard-card slide-in-left">
                      <div className="card-header">
                        <Typography variant="h6">
                          <Notifications sx={{ mr: 1 }} />
                          Quick Actions
                        </Typography>
                      </div>
                      <CardContent className="card-content">
      <Box sx={{ mt: 2 }}>
                          <Button
                            variant="contained"
                            color="primary"
                            fullWidth
                            sx={{ mb: 2 }}
                            onClick={fetchAllData}
                            startIcon={<Assessment />}
                            className="action-button"
                          >
                            Refresh Data
                          </Button>
                          <Button
                            variant="outlined"
                            color="warning"
                            fullWidth
                            sx={{ mb: 2 }}
                            startIcon={<Warning />}
                          >
                            View Pending Approvals
                          </Button>
                          <Button
                            variant="outlined"
                            color="success"
                            fullWidth
                            startIcon={<AttachMoney />}
                          >
                            Generate Reports
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Box>
            )}

            <Dialog open={verifyDialogOpen} onClose={() => {
              setVerifyDialogOpen(false);
              setSelectedDriver(null);
              setRejectionReason('');
            }} maxWidth="md" fullWidth>
              <DialogTitle>Verify Documents for {selectedDriver?.firstName} {selectedDriver?.lastName}</DialogTitle>
              <DialogContent>
                {selectedDriver && (
                  <>
                    <Typography variant="subtitle1" gutterBottom>Current Status: <Chip label={selectedDriver.documentStatus} color={getDocumentStatusColor(selectedDriver.documentStatus)} /></Typography>
                    <Divider sx={{ my: 2 }} />
                    <Grid container spacing={2}>
                      {selectedDriver.licenseDocumentPath && (
                        <Grid item xs={6}>
                          <Button
                            fullWidth
                            variant="outlined"
                            onClick={() => window.open(`/api/files/download/${selectedDriver.licenseDocumentPath}`, '_blank')}
                            startIcon={<AttachFile />}
                          >
                            View License
                          </Button>
                        </Grid>
                      )}
                      {selectedDriver.rcDocumentPath && (
                        <Grid item xs={6}>
                          <Button
                            fullWidth
                            variant="outlined"
                            onClick={() => window.open(`/api/files/download/${selectedDriver.rcDocumentPath}`, '_blank')}
                            startIcon={<AttachFile />}
                          >
                            View RC
                          </Button>
                        </Grid>
                      )}
                      {selectedDriver.insuranceDocumentPath && (
                        <Grid item xs={6}>
                          <Button
                            fullWidth
                            variant="outlined"
                            onClick={() => window.open(`/api/files/download/${selectedDriver.insuranceDocumentPath}`, '_blank')}
                            startIcon={<AttachFile />}
                          >
                            View Insurance
                          </Button>
                        </Grid>
                      )}
                      {selectedDriver.profilePhotoPath && (
                        <Grid item xs={6}>
                          <Button
                            fullWidth
                            variant="outlined"
                            onClick={() => window.open(`/api/files/download/${selectedDriver.profilePhotoPath}`, '_blank')}
                            startIcon={<AttachFile />}
                          >
                            View Profile Photo
                          </Button>
                        </Grid>
                      )}
                    </Grid>
                    {selectedDriver.documentStatus === 'PENDING' && (
                      <>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" gutterBottom>Rejection Reason (if rejecting):</Typography>
                        <TextField
                          multiline
                          rows={3}
                          fullWidth
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder="Enter reason for rejection..."
                          variant="outlined"
                        />
                      </>
                    )}
                  </>
                )}
              </DialogContent>
              <DialogActions>
                {selectedDriver?.documentStatus === 'PENDING' && (
                  <>
                    <Button onClick={() => handleApproveDocuments(selectedDriver.id)} color="success">
                      Approve Documents
                    </Button>
                    <Button
                      onClick={() => handleRejectDocuments(selectedDriver.id)}
                      color="error"
                      disabled={!rejectionReason.trim()}
                    >
                      Reject Documents
                    </Button>
                  </>
                )}
                <Button onClick={() => {
                  setVerifyDialogOpen(false);
                  setSelectedDriver(null);
                  setRejectionReason('');
                }}>
                  Close
                </Button>
              </DialogActions>
            </Dialog>

            <Dialog open={bikeVerifyDialogOpen} onClose={() => {
              setBikeVerifyDialogOpen(false);
              setSelectedDriver(null);
              setBikeRejectionReason('');
            }} maxWidth="md" fullWidth>
              <DialogTitle>Review Bike Photo for {selectedDriver?.firstName} {selectedDriver?.lastName}</DialogTitle>
              <DialogContent>
                {selectedDriver && selectedDriver.bikePhotoUrl && (
                  <>
                    <Typography variant="subtitle1" gutterBottom>Current Status: <Chip label={selectedDriver.bikePhotoStatus} color={selectedDriver.bikePhotoStatus === 'VERIFIED' ? 'success' : selectedDriver.bikePhotoStatus === 'PENDING_REVIEW' ? 'warning' : 'error'} /></Typography>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ textAlign: 'center', mb: 2 }}>
                      <img
                        src={`http://localhost:8080/api/files/download/${selectedDriver.bikePhotoUrl}`}
                        alt="Bike Photo"
                        style={{ width: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '8px' }}
                      />
                    </Box>
                    {selectedDriver.bikePhotoStatus === 'PENDING_REVIEW' && (
                      <>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" gutterBottom>Rejection Reason (if rejecting):</Typography>
                        <TextField
                          multiline
                          rows={3}
                          fullWidth
                          value={bikeRejectionReason}
                          onChange={(e) => setBikeRejectionReason(e.target.value)}
                          placeholder="Enter reason for rejection..."
                          variant="outlined"
                        />
                      </>
                    )}
                  </>
                )}
              </DialogContent>
              <DialogActions>
                {selectedDriver?.bikePhotoStatus === 'PENDING_REVIEW' && (
                  <>
                    <Button onClick={() => handleApproveBikePhoto(selectedDriver.id)} color="success">
                      Approve Bike Photo
                    </Button>
                    <Button
                      onClick={() => handleRejectBikePhoto(selectedDriver.id)}
                      color="error"
                      disabled={!bikeRejectionReason.trim()}
                    >
                      Reject Bike Photo
                    </Button>
                  </>
                )}
                <Button onClick={() => {
                  setBikeVerifyDialogOpen(false);
                  setSelectedDriver(null);
                  setBikeRejectionReason('');
                }}>
                  Close
                </Button>
              </DialogActions>
            </Dialog>
      </Box>
        </Paper>
          </>
        )}
      </Container>
    </Box>
  );
}

export default AdminDashboard;
