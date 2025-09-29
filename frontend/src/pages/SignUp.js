import React, { useState } from 'react';
import { Container, Typography, TextField, Button, Box, Alert, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { authAPI, fileAPI } from '../services/api';
import './SignUp.css';

function SignUp() {
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: '',
    licenseNumber: '',
    vehicleNumber: ''
  });

  const [success, setSuccess] = useState(false);

  // Helper function to determine the maximum step based on the selected role
  const getMaxStep = () => form.role === 'driver' ? 4 : 2;

  const [documents, setDocuments] = useState({
    licenseDocument: null,
    rcDocument: null,
    insuranceDocument: null,
    profilePhoto: null
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handlers for form state updates
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (role) => {
    setForm({ ...form, role });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setDocuments({ ...documents, [e.target.name]: file });
    }
  };

  // Handlers for step navigation
  const nextStep = () => {
    if (currentStep < getMaxStep()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Main submission logic
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (form.role === 'driver') {
        // --- Driver Flow: Upload documents first ---
        const documentPaths = {};

        // Upload and record path for each document
        if (documents.licenseDocument) {
          const licenseResponse = await fileAPI.upload(documents.licenseDocument, 'license');
          documentPaths.licenseDocumentPath = licenseResponse.data.filename;
        }

        if (documents.rcDocument) {
          const rcResponse = await fileAPI.upload(documents.rcDocument, 'rc');
          documentPaths.rcDocumentPath = rcResponse.data.filename;
        }

        if (documents.insuranceDocument) {
          const insuranceResponse = await fileAPI.upload(documents.insuranceDocument, 'insurance');
          documentPaths.insuranceDocumentPath = insuranceResponse.data.filename;
        }

        if (documents.profilePhoto) {
          const photoResponse = await fileAPI.upload(documents.profilePhoto, 'bike-photo');
          documentPaths.profilePhotoPath = photoResponse.data.filename;
        }

        // Use driver signup endpoint with form data and document paths
        await authAPI.signupDriver({ ...form, ...documentPaths });
      } else {
        // --- User/Admin Flow: Use regular signup endpoint ---
        await authAPI.signup(form);
      }

      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);

    } catch (err) {
      console.error('Signup error:', err);
      let errorMessage = 'Sign up failed';

      // Enhanced error message extraction
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.validationErrors) {
        const errors = Object.values(err.response.data.validationErrors);
        errorMessage = errors.join(', ');
      }
      setError(errorMessage);

    } finally {
      setLoading(false);
    }
  };

  // Render function for the multi-step indicator
  const renderStepIndicator = () => {
    const maxStep = getMaxStep();
    return (
      <div className="step-indicator">
        <div className={`step ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>1</div>
        <div className={`step ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>2</div>
        {maxStep > 2 && (
          <>
            <div className={`step ${currentStep >= 3 ? 'active' : ''} ${currentStep > 3 ? 'completed' : ''}`}>3</div>
            <div className={`step ${currentStep >= 4 ? 'active' : ''}`}>4</div>
          </>
        )}
      </div>
    );
  };

  // Render function for the content of the current step
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="form-section">
            <Typography variant="h6" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
              Personal Information
            </Typography>
            <TextField
              fullWidth
              label="First Name"
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Last Name"
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
          </div>
        );
      case 2:
        return (
          <div className="form-section">
            <Typography variant="h6" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
              Choose Your Role
            </Typography>
            <div className="role-selection">
              <div
                className={`role-card ${form.role === 'user' ? 'selected' : ''}`}
                onClick={() => handleRoleSelect('user')}
              >
                <span className="role-icon">👤</span>
                <div className="role-title">User</div>
                <div className="role-description">Book rides and enjoy the service</div>
              </div>
              <div
                className={`role-card ${form.role === 'admin' ? 'selected' : ''}`}
                onClick={() => handleRoleSelect('admin')}
              >
                <span className="role-icon">🏢</span>
                <div className="role-title">Admin</div>
                <div className="role-description">Manage the platform and users/drivers</div>
              </div>
              <div
                className={`role-card ${form.role === 'driver' ? 'selected' : ''}`}
                onClick={() => handleRoleSelect('driver')}
              >
                <span className="role-icon">🏍️</span>
                <div className="role-title">Driver</div>
                <div className="role-description">Provide rides and earn money</div>
              </div>
            </div>
          </div>
        );
      case 3:
        if (form.role === 'driver') {
          return (
            <div className="form-section">
              <Typography variant="h6" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
                Vehicle Information
              </Typography>
              <TextField
                fullWidth
                label="License Number"
                name="licenseNumber"
                value={form.licenseNumber}
                onChange={handleChange}
                required
                sx={{ mb: 2 }}
                placeholder="e.g., DL123456789"
              />
              <TextField
                fullWidth
                label="Vehicle Number"
                name="vehicleNumber"
                value={form.vehicleNumber}
                onChange={handleChange}
                required
                sx={{ mb: 2 }}
                placeholder="e.g., DL01CA1234"
              />
            </div>
          );
        }
        return null;
      case 4:
        if (form.role === 'driver') {
          return (
            <div className="form-section">
              <Typography variant="h6" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
                Upload Documents
              </Typography>
              {/* Driving License Upload */}
              <div className="file-upload">
                <input
                  accept=".pdf"
                  style={{ display: 'none' }}
                  id="license-document"
                  type="file"
                  name="licenseDocument"
                  onChange={handleFileChange}
                />
                <label htmlFor="license-document">
                  <div className="upload-icon">📄</div>
                  <div className="upload-text">Driving License</div>
                  <div className="upload-subtext">Upload PDF document</div>
                </label>
              </div>
              {/* RC Book Upload */}
              <div className="file-upload">
                <input
                  accept=".pdf"
                  style={{ display: 'none' }}
                  id="rc-document"
                  type="file"
                  name="rcDocument"
                  onChange={handleFileChange}
                />
                <label htmlFor="rc-document">
                  <div className="upload-icon">📋</div>
                  <div className="upload-text">RC Book</div>
                  <div className="upload-subtext">Upload PDF document</div>
                </label>
              </div>
              {/* Insurance Document Upload */}
              <div className="file-upload">
                <input
                  accept=".pdf"
                  style={{ display: 'none' }}
                  id="insurance-document"
                  type="file"
                  name="insuranceDocument"
                  onChange={handleFileChange}
                />
                <label htmlFor="insurance-document">
                  <div className="upload-icon">🛡️</div>
                  <div className="upload-text">Insurance Document</div>
                  <div className="upload-subtext">Upload PDF document</div>
                </label>
              </div>
              {/* Bike Photo Upload */}
              <div className="file-upload">
                <input
                  accept="image/jpeg,image/png,image/jpg"
                  style={{ display: 'none' }}
                  id="bike-photo"
                  type="file"
                  name="profilePhoto"
                  onChange={handleFileChange}
                />
                <label htmlFor="bike-photo">
                  <div className="upload-icon">🏍️</div>
                  <div className="upload-text">Bike Photo</div>
                  <div className="upload-subtext">Upload JPEG or PNG image</div>
                </label>
              </div>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 2, textAlign: 'center' }}>
                Note: Your application will be reviewed by admin. You can login only after approval.
              </Typography>
            </div>
          );
        }
        return null;
      default:
        return null;
    }
  };

  // Validation function for the current step
  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return form.firstName && form.lastName && form.email && form.phone && form.password;
      case 2:
        return form.role;
      case 3:
        return form.role !== 'driver' || (form.licenseNumber && form.vehicleNumber);
      case 4:
        return form.role !== 'driver' || (documents.licenseDocument && documents.rcDocument && documents.insuranceDocument && documents.profilePhoto);
      default:
        return true;
    }
  };

  return (
    <Box className="signup-page">
      <Paper className="signup-card">
        <Typography variant="h4" className="signup-title">
          Sign Up
        </Typography>
        {renderStepIndicator()}
        
        {/* Alerts for Error and Success */}
        {error && <Alert severity="error" className="signup-alert">{error}</Alert>}
        {success && <Alert severity="success" className="signup-alert">Signed up successfully! Redirecting to login...</Alert>}

        {!success && (
          <Box component="form" onSubmit={handleSubmit} className="signup-form">
            {renderStepContent()}
            
            {/* Navigation Buttons */}
            <div className="button-group">
              {currentStep > 1 && (
                <Button type="button" className="back-button" onClick={prevStep}>
                  Back
                </Button>
              )}
              
              {currentStep < getMaxStep() ? (
                <Button
                  type="button"
                  className="signup-button"
                  onClick={nextStep}
                  disabled={!isStepValid()}
                >
                  Next
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="signup-button"
                  disabled={loading || !isStepValid()}
                >
                  {loading ? 'Signing Up...' : 'Sign Up'}
                </Button>
              )}
            </div>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

export default SignUp;