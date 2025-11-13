import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Building2, Globe, Calendar, Check, Users, FileText, MessageCircle, ChevronRight, ChevronLeft, Upload } from 'lucide-react';

const Onboarding = () => {
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [faqQuestions, setFaqQuestions] = useState([]);
  const [uploadingBrochure, setUploadingBrochure] = useState(false);
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    // Step 1: Basic Company Info
    websiteUrl: '',
    companyName: '',
    industry: '',
    usp: '',
    services: [],
    targetAudience: '',
    
    // Step 2: Social Media & Materials
    socialProfiles: {
      linkedin: '',
      twitter: '',
      facebook: '',
      instagram: '',
      youtube: ''
    },
    brochureUrl: '',
    channels: [], // Fix: Add missing channels array
    
    // Step 3: Content Preferences
    tone: 'Professional',
    preferredKeywords: [],
    language: 'English',
    importantDates: [],
    
    // Step 4: FAQ Responses
    faqResponses: []
  });

  const totalSteps = 4;

  const channelOptions = ['LinkedIn', 'Twitter', 'Facebook', 'Instagram', 'YouTube', 'TikTok'];
  const toneOptions = ['Professional', 'Casual', 'Technical', 'Friendly', 'Authoritative'];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSocialProfileChange = (platform, value) => {
    setFormData({
      ...formData,
      socialProfiles: {
        ...formData.socialProfiles,
        [platform]: value
      }
    });
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
      
      // Generate FAQ when moving to step 4
      if (currentStep === 3) {
        generateFAQQuestions();
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const generateFAQQuestions = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/onboarding/generate-faq`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      if (response.data.success) {
        setFaqQuestions(response.data.data);
        setFormData({
          ...formData,
          faqResponses: response.data.data
        });
        toast.success('FAQ questions generated!');
      }
    } catch (error) {
      console.error('FAQ generation error:', error);
      toast.error('Failed to generate FAQ questions');
    } finally {
      setLoading(false);
    }
  };

  const handleFAQChange = (index, answer) => {
    const updatedFAQs = [...formData.faqResponses];
    updatedFAQs[index] = { ...updatedFAQs[index], answer };
    setFormData({
      ...formData,
      faqResponses: updatedFAQs
    });
  };

  const handleArrayInput = (name, value) => {
    setFormData({
      ...formData,
      [name]: value.split(',').map((item) => item.trim()).filter(Boolean),
    });
  };

  const toggleChannel = (channel) => {
    const channels = formData.channels.includes(channel)
      ? formData.channels.filter((c) => c !== channel)
      : [...formData.channels, channel];
    setFormData({ ...formData, channels });
  };

  const addImportantDate = () => {
    setFormData({
      ...formData,
      importantDates: [
        ...formData.importantDates,
        { date: '', event: '' },
      ],
    });
  };

  const updateImportantDate = (index, field, value) => {
    const dates = [...formData.importantDates];
    dates[index][field] = value;
    setFormData({ ...formData, importantDates: dates });
  };

  const removeImportantDate = (index) => {
    const dates = formData.importantDates.filter((_, i) => i !== index);
    setFormData({ ...formData, importantDates: dates });
  };

  const handleBrochureUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a PDF or image file');
      return;
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setUploadingBrochure(true);
    
    try {
      const formData = new FormData();
      formData.append('brochure', file);
      
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/onboarding/upload-brochure`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        setFormData(prev => ({
          ...prev,
          brochureUrl: response.data.data.url
        }));
        toast.success('Brochure uploaded successfully!');
      }
    } catch (error) {
      console.error('Brochure upload error:', error);
      toast.error('Failed to upload brochure');
    } finally {
      setUploadingBrochure(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await axios.post('/api/onboarding', {
        ...formData,
        completed: true,
        currentStep: 1,
      });
      
      updateUser({ ...user, isOnboarded: true });
      toast.success('Onboarding completed successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome to Blogspeed!</h1>
          <p className="text-gray-600">Let's set up your AI-powered blog platform</p>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8">
          <div className="space-y-8">
            {/* Section 1: Company Information */}
            <div className="space-y-6 animate-in">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                <Building2 className="w-6 h-6 text-primary-600" />
                Company Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website URL *
                  </label>
                  <input
                    type="url"
                    name="websiteUrl"
                    required
                    value={formData.websiteUrl}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="https://yourcompany.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    required
                    value={formData.companyName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Your Company Inc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Punchline / Tagline
                  </label>
                  <input
                    type="text"
                    name="punchline"
                    value={formData.punchline}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Your company's tagline"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Industry *
                  </label>
                  <input
                    type="text"
                    name="industry"
                    required
                    value={formData.industry}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="e.g., SaaS, E-commerce, Healthcare"
                  />
                </div>
              </div>

              <div className="col-span-full">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Marketing Channels
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {channelOptions.map((channel) => (
                    <button
                      key={channel}
                      type="button"
                      onClick={() => toggleChannel(channel)}
                      className={`px-4 py-2 rounded-lg border-2 transition ${
                        formData.channels.includes(channel)
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {channel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-span-full">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Unique Selling Proposition (USP) *
                </label>
                <textarea
                  name="usp"
                  required
                  value={formData.usp}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="What makes your company unique?"
                />
              </div>

              {/* Brochure Upload */}
              <div className="col-span-full">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Brochure (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition">
                  {formData.brochureUrl ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText className="w-8 h-8 text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-green-600">Brochure uploaded successfully!</p>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, brochureUrl: '' })}
                          className="text-xs text-gray-500 hover:text-gray-700 mt-1"
                        >
                          Remove file
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 mb-2">
                        Upload your company brochure or marketing materials
                      </p>
                      <p className="text-xs text-gray-500 mb-4">
                        PDF, JPG, PNG or GIF (Max 10MB)
                      </p>
                      <label className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer">
                        {uploadingBrochure ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600 mr-2"></div>
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            Choose File
                          </>
                        )}
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.jpg,.jpeg,.png,.gif"
                          onChange={handleBrochureUpload}
                          disabled={uploadingBrochure}
                        />
                      </label>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Section 2: Content Preferences */}
            <div className="space-y-6 pt-6 border-t">
              <h3 className="text-xl font-bold text-gray-900">Content Preferences</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tone of Voice
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {toneOptions.map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => setFormData({ ...formData, tone })}
                      className={`px-4 py-2 rounded-lg border-2 transition ${
                        formData.tone === tone
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.preferredKeywords.join(', ')}
                    onChange={(e) => handleArrayInput('preferredKeywords', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="SEO, Marketing, Growth"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language
                  </label>
                  <select
                    name="language"
                    value={formData.language}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                    <option value="Portuguese">Portuguese</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Important Dates */}
            <div className="space-y-6 pt-6 border-t">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary-600" />
                  Important Dates
                </h3>
                <button
                  type="button"
                  onClick={addImportantDate}
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  + Add Date
                </button>
              </div>

              {formData.importantDates.length === 0 ? (
                <p className="text-gray-500 text-sm italic">No important dates added yet</p>
              ) : (
                formData.importantDates.map((date, index) => (
                  <div key={index} className="flex gap-3">
                    <input
                      type="date"
                      value={date.date}
                      onChange={(e) => updateImportantDate(index, 'date', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    />
                    <input
                      type="text"
                      value={date.event}
                      onChange={(e) => updateImportantDate(index, 'event', e.target.value)}
                      placeholder="Event name"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeImportantDate(index)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end mt-8 pt-6 border-t">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Completing...</span>
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  <span>Complete Onboarding</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;
