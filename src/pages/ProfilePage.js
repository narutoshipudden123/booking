import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleLabel } from '../utils/helpers';
import '../styles/Profile.css';

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, userProfile, updateProfile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: userProfile?.full_name || '',
    phone: userProfile?.phone || '',
    bio: userProfile?.bio || '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      setError('');
      setSuccess('');
      await updateProfile(formData);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      await logout();
      navigate('/');
    }
  };

  return (
    <div className="profile-page">
      <h1>👤 My Profile</h1>

      {error && (
        <div className="error-message">{error}</div>
      )}
      {success && (
        <div className="success-message">{success}</div>
      )}

      <div className="profile-container">
        <div className="profile-section">
          <h2>Account Information</h2>

          <div className="profile-field">
            <label>Email</label>
            <p className="field-value">{user?.email}</p>
          </div>

          <div className="profile-field">
            <label>Role</label>
            <p className="field-value">
              {getRoleLabel(userProfile?.role)}
            </p>
          </div>

          {isEditing ? (
            <>
              <div className="profile-field">
                <label htmlFor="full_name">Full Name</label>
                <input
                  id="full_name"
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="bio">Bio</label>
                <textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows="4"
                />
              </div>

              <div className="profile-actions">
                <button
                  onClick={handleSave}
                  className="btn-save"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="btn-cancel"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="profile-field">
                <label>Full Name</label>
                <p className="field-value">
                  {userProfile?.full_name || 'Not set'}
                </p>
              </div>

              <div className="profile-field">
                <label>Phone</label>
                <p className="field-value">
                  {userProfile?.phone || 'Not set'}
                </p>
              </div>

              <div className="profile-field">
                <label>Bio</label>
                <p className="field-value">
                  {userProfile?.bio || 'Not set'}
                </p>
              </div>

              <button
                onClick={() => setIsEditing(true)}
                className="btn-edit"
              >
                Edit Profile
              </button>
            </>
          )}
        </div>

        <div className="profile-section account-section">
          <h2>Account Actions</h2>

          <button
            onClick={() => navigate('/orders')}
            className="btn-link"
          >
            → View My Orders
          </button>

          <button
            onClick={() => navigate('/settings')}
            className="btn-link"
          >
            → Account Settings
          </button>

          <button
            onClick={handleLogout}
            className="btn-logout"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};
