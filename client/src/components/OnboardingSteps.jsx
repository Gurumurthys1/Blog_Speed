import React from 'react';
import { Building2, Users, FileText, MessageCircle } from 'lucide-react';

// Step 1: Basic Company Information
export const Step1BasicInfo = ({ formData, handleChange, handleArrayInput }) => (
  <div className="space-y-6">
    <div className="text-center mb-8">
      <Building2 className="mx-auto h-12 w-12 text-blue-600 mb-4" />
      <h2 className="text-2xl font-bold text-gray-900">Company Information</h2>
      <p className="text-gray-600">Tell us about your business</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Company Name *
        </label>
        <input
          type="text"
          name="companyName"
          value={formData.companyName}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Your Company Name"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Website URL *
        </label>
        <input
          type="url"
          name="websiteUrl"
          value={formData.websiteUrl}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="https://yourwebsite.com"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Industry *
        </label>
        <select
          name="industry"
          value={formData.industry}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        >
          <option value="">Select Industry</option>
          <option value="Technology">Technology</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Finance">Finance</option>
          <option value="Education">Education</option>
          <option value="E-commerce">E-commerce</option>
          <option value="Manufacturing">Manufacturing</option>
          <option value="Consulting">Consulting</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Target Audience
        </label>
        <input
          type="text"
          name="targetAudience"
          value={formData.targetAudience}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Small businesses, Enterprises, etc."
        />
      </div>
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Unique Selling Proposition (USP) *
      </label>
      <textarea
        name="usp"
        value={formData.usp}
        onChange={handleChange}
        rows={3}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder="What makes your company unique? What's your competitive advantage?"
        required
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Services (comma-separated)
      </label>
      <input
        type="text"
        value={formData.services.join(', ')}
        onChange={(e) => handleArrayInput('services', e.target.value)}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder="Web Development, Consulting, Design, etc."
      />
    </div>
  </div>
);

// Step 2: Social Media & Materials
export const Step2SocialMedia = ({ formData, handleSocialProfileChange, handleChange }) => (
  <div className="space-y-6">
    <div className="text-center mb-8">
      <Users className="mx-auto h-12 w-12 text-blue-600 mb-4" />
      <h2 className="text-2xl font-bold text-gray-900">Social Media & Materials</h2>
      <p className="text-gray-600">Connect your social profiles and upload materials</p>
    </div>

    <div className="bg-gray-50 p-6 rounded-lg">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Social Media Profiles</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.keys(formData.socialProfiles).map((platform) => (
          <div key={platform}>
            <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
              {platform}
            </label>
            <input
              type="url"
              value={formData.socialProfiles[platform]}
              onChange={(e) => handleSocialProfileChange(platform, e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={`https://${platform}.com/yourprofile`}
            />
          </div>
        ))}
      </div>
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Brochure/Sales Material URL
      </label>
      <input
        type="url"
        name="brochureUrl"
        value={formData.brochureUrl}
        onChange={handleChange}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder="https://link-to-your-brochure.pdf"
      />
      <p className="text-sm text-gray-500 mt-1">
        Upload your brochure to Google Drive, Dropbox, or similar and paste the public link
      </p>
    </div>
  </div>
);

// Step 3: Content Preferences
export const Step3Preferences = ({ formData, handleChange, handleArrayInput, toneOptions }) => (
  <div className="space-y-6">
    <div className="text-center mb-8">
      <FileText className="mx-auto h-12 w-12 text-blue-600 mb-4" />
      <h2 className="text-2xl font-bold text-gray-900">Content Preferences</h2>
      <p className="text-gray-600">How should we create content for you?</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Content Tone
        </label>
        <select
          name="tone"
          value={formData.tone}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {toneOptions.map((tone) => (
            <option key={tone} value={tone}>
              {tone}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Language
        </label>
        <select
          name="language"
          value={formData.language}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="English">English</option>
          <option value="Spanish">Spanish</option>
          <option value="French">French</option>
          <option value="German">German</option>
          <option value="Other">Other</option>
        </select>
      </div>
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Preferred Keywords (comma-separated)
      </label>
      <input
        type="text"
        value={formData.preferredKeywords.join(', ')}
        onChange={(e) => handleArrayInput('preferredKeywords', e.target.value)}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder="SEO, Marketing, Web Development, etc."
      />
      <p className="text-sm text-gray-500 mt-1">
        Keywords you want to focus on in your content
      </p>
    </div>
  </div>
);

// Step 4: FAQ Responses
export const Step4FAQ = ({ formData, handleFAQChange, loading }) => (
  <div className="space-y-6">
    <div className="text-center mb-8">
      <MessageCircle className="mx-auto h-12 w-12 text-blue-600 mb-4" />
      <h2 className="text-2xl font-bold text-gray-900">FAQ Questions</h2>
      <p className="text-gray-600">Answer these questions to help us understand your business better</p>
    </div>

    {loading ? (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-gray-600 mt-4">Generating personalized questions...</p>
      </div>
    ) : (
      <div className="space-y-6">
        {formData.faqResponses.map((faq, index) => (
          <div key={index} className="bg-gray-50 p-6 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Question {index + 1}: {faq.question}
            </label>
            <textarea
              value={faq.answer}
              onChange={(e) => handleFAQChange(index, e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Your answer..."
              required
            />
          </div>
        ))}
      </div>
    )}
  </div>
);
