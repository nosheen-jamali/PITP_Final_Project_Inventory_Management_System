import React, { useState, useEffect, useRef } from 'react';
import { textContent } from '../constants';
import { FaUser, FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaEdit, FaSave, FaTools, FaUserCheck, FaCamera, FaUpload } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: '',
    profession: '',
    location: '',
    phone: '',
    email: '',
    experience: '',
    rating: 0,
    reviews: 0,
    bio: '',
    skills: [],
    userType: 'client',
    avatar: ''
  });

  const [editForm, setEditForm] = useState(profile);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      // Initialize profile with user data from database
      setProfile({
        name: user.name || '',
        profession: user.userType === 'worker' ? 'Service Provider' : 'Client',
        location: user.profile?.location || 'Karachi, Pakistan',
        phone: user.phone || '',
        email: user.email || '',
        experience: user.profile?.experience || (user.userType === 'worker' ? 'New Professional' : 'N/A'),
        rating: user.profile?.rating || 0,
        reviews: user.profile?.reviewCount || 0,
        bio: user.profile?.bio || (user.userType === 'worker'
          ? 'Professional service provider ready to help with your needs.'
          : 'Looking for quality services in my area.'),
        skills: user.profile?.skills || (user.userType === 'worker' ? ['General Services'] : []),
        userType: user.userType || 'client',
        avatar: user.profile?.avatar || ''
      });
    }
  }, [user]);

  const handleEdit = () => {
    setIsEditing(true);
    setEditForm(profile);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please select a valid image file (JPEG, PNG, or GIF)');
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }

      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUploadPicture = async () => {
    if (!selectedFile) {
      toast.error('Please select an image first');
      return;
    }

    try {
      const token = user.token || localStorage.getItem('token');
      if (!token) {
        toast.error('Authentication token not found. Please login again.');
        return;
      }

      const formData = new FormData();
      formData.append('profilePicture', selectedFile);

      const response = await fetch('http://localhost:5000/api/auth/upload-profile-picture', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        // Update profile with new avatar
        const updatedProfile = { ...profile, avatar: data.data.profilePictureUrl };
        setProfile(updatedProfile);

        // Update user context
        updateProfile({
          ...user,
          profile: { ...user.profile, avatar: data.data.profilePictureUrl }
        });

        setSelectedFile(null);
        setPreviewUrl('');
        toast.success('Profile picture uploaded successfully!');
      } else {
        toast.error(data.message || 'Failed to upload profile picture');
      }
    } catch (error) {
      console.error('Profile picture upload error:', error);
      toast.error('Network error. Please try again.');
    }
  };

  const handleSave = async () => {
    try {
      const token = user.token || localStorage.getItem('token');

      if (!token) {
        toast.error('Authentication token not found. Please login again.');
        return;
      }

      const response = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editForm.name,
          phone: editForm.phone,
          'profile.bio': editForm.bio,
          'profile.location': editForm.location,
          'profile.experience': editForm.experience,
          'profile.skills': editForm.skills.filter(skill => skill.trim() !== ''), // Filter out empty skills
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setProfile(editForm);
        setIsEditing(false);

        // Update user profile in context and localStorage with data from API response
        const profileData = {
          name: data.data.user.name,
          phone: data.data.user.phone,
          email: data.data.user.email,
          profile: data.data.user.profile,
          userType: user.userType
        };

        updateProfile(profileData);
        toast.success('Profile updated successfully!');
      } else {
        // Handle validation errors
        if (data.errors && data.errors.length > 0) {
          const errorMessages = data.errors.map(error => error.msg).join(', ');
          toast.error(`Validation failed: ${errorMessages}`);
        } else {
          toast.error(data.message || 'Failed to update profile');
        }
      }
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error('Network error. Please try again.');
    }
  };

  const handleCancel = () => {
    setEditForm(profile);
    setIsEditing(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSkillsChange = (index, value) => {
    const newSkills = [...editForm.skills];
    newSkills[index] = value;
    setEditForm(prev => ({
      ...prev,
      skills: newSkills
    }));
  };

  const addSkill = () => {
    setEditForm(prev => ({
      ...prev,
      skills: [...prev.skills, '']
    }));
  };

  const removeSkill = (index) => {
    setEditForm(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {textContent.profile.title}
            </h1>
            <p className="text-xl text-gray-600">
              {textContent.profile.description}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <FaUser size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Please Login</h3>
            <p className="text-gray-600">You need to be logged in to view your profile.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {textContent.profile.title}
          </h1>
          <p className="text-xl text-gray-600">
            {textContent.profile.description}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white p-8">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center overflow-hidden">
                  {profile.avatar ? (
                    <img
                      src={`http://localhost:5000${profile.avatar}`}
                      alt="Profile"
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : profile.userType === 'worker' ? (
                    <FaTools size={32} className="text-blue-600" />
                  ) : (
                    <FaUserCheck size={32} className="text-blue-600" />
                  )}
                </div>
                {isEditing && (
                  <div className="absolute -bottom-2 -right-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
                      title="Change profile picture"
                    >
                      <FaCamera size={12} />
                    </button>
                  </div>
                )}
                {previewUrl && (
                  <div className="absolute -top-2 -right-2 bg-green-600 text-white px-2 py-1 rounded text-xs">
                    New
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold">{profile.name}</h2>
                <p className="text-xl opacity-90">{profile.profession}</p>
                <div className="flex items-center mt-2">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    profile.userType === 'worker'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {profile.userType === 'worker' ? 'Service Provider' : 'Client'}
                  </span>
                  {profile.userType === 'worker' && (
                    <>
                      <FaStar className="text-yellow-400 ml-4 mr-1" />
                      <span className="font-semibold">{profile.rating}</span>
                      <span className="ml-1 opacity-75">({profile.reviews} reviews)</span>
                    </>
                  )}
                </div>
              </div>
              <div className="text-right">
                {!isEditing ? (
                  <button
                    onClick={handleEdit}
                    className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200 flex items-center"
                  >
                    <FaEdit className="mr-2" />
                    Edit Profile
                  </button>
                ) : (
                  <div className="space-x-2">
                    {selectedFile && (
                      <button
                        onClick={handleUploadPicture}
                        className="bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors duration-200 flex items-center"
                      >
                        <FaUpload className="mr-2" />
                        Upload Picture
                      </button>
                    )}
                    <button
                      onClick={handleSave}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors duration-200 flex items-center"
                    >
                      <FaSave className="mr-2" />
                      Save Profile
                    </button>
                    <button
                      onClick={handleCancel}
                      className="bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition-colors duration-200"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Basic Information */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Basic Information</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <FaMapMarkerAlt className="text-gray-400 mr-3" />
                    {isEditing ? (
                      <input
                        type="text"
                        name="location"
                        value={editForm.location}
                        onChange={handleInputChange}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <span className="text-gray-700">{profile.location}</span>
                    )}
                  </div>

                  <div className="flex items-center">
                    <FaPhone className="text-gray-400 mr-3" />
                    {isEditing ? (
                      <input
                        type="tel"
                        name="phone"
                        value={editForm.phone}
                        onChange={handleInputChange}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <span className="text-gray-700">{profile.phone}</span>
                    )}
                  </div>

                  <div className="flex items-center">
                    <FaEnvelope className="text-gray-400 mr-3" />
                    {isEditing ? (
                      <input
                        type="email"
                        name="email"
                        value={editForm.email}
                        onChange={handleInputChange}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <span className="text-gray-700">{profile.email}</span>
                    )}
                  </div>

                  {profile.userType === 'worker' && (
                    <div className="flex items-center">
                      <span className="text-gray-400 mr-3 font-medium">Experience:</span>
                      {isEditing ? (
                        <input
                          type="text"
                          name="experience"
                          value={editForm.experience}
                          onChange={handleInputChange}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      ) : (
                        <span className="text-gray-700">{profile.experience}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Bio and Skills */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">About Me</h3>
                {isEditing ? (
                  <textarea
                    name="bio"
                    value={editForm.bio}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-6"
                  />
                ) : (
                  <p className="text-gray-700 mb-6">{profile.bio}</p>
                )}

                {profile.userType === 'worker' && (
                  <>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Skills</h3>
                    <div className="space-y-2">
                      {editForm.skills.map((skill, index) => (
                        <div key={index} className="flex items-center">
                          {isEditing ? (
                            <>
                              <input
                                type="text"
                                value={skill}
                                onChange={(e) => handleSkillsChange(index, e.target.value)}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                              <button
                                onClick={() => removeSkill(index)}
                                className="ml-2 text-red-600 hover:text-red-800"
                              >
                                ×
                              </button>
                            </>
                          ) : (
                            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                              {skill}
                            </span>
                          )}
                        </div>
                      ))}
                      {isEditing && (
                        <button
                          onClick={addSkill}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          + Add Skill
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;