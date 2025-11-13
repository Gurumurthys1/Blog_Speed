import { useState, useEffect, useRef } from 'react';
import { 
  Save, 
  Eye, 
  Send, 
  Calendar, 
  Image, 
  Type, 
  AlignLeft, 
  Bold, 
  Italic, 
  List, 
  Link2,
  Zap,
  BarChart3,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const BlogEditor = ({ blogId, initialBlog, onSave, onPublish }) => {
  const [blog, setBlog] = useState(initialBlog || {
    title: '',
    content: '',
    excerpt: '',
    metaTitle: '',
    metaDescription: '',
    keywords: [],
    status: 'draft',
    coverImage: '',
    publishingNotes: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seoAnalysis, setSeoAnalysis] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState('content');
  const [scheduledDate, setScheduledDate] = useState('');
  const [generatingCover, setGeneratingCover] = useState(false);
  
  const contentRef = useRef(null);
  const titleRef = useRef(null);

  // Load blog data if blogId is provided
  useEffect(() => {
    if (blogId && !initialBlog) {
      loadBlog();
    }
  }, [blogId]);

  // Auto-save functionality
  useEffect(() => {
    const autoSaveTimer = setTimeout(() => {
      if (blog.title || blog.content) {
        handleAutoSave();
      }
    }, 30000); // Auto-save every 30 seconds

    return () => clearTimeout(autoSaveTimer);
  }, [blog]);

  // SEO analysis on content change
  useEffect(() => {
    if (blog.title && blog.content) {
      analyzeSEO();
    }
  }, [blog.title, blog.content, blog.metaTitle, blog.metaDescription]);

  const loadBlog = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/blogs/${blogId}`);
      setBlog(response.data.data);
    } catch (error) {
      toast.error('Failed to load blog post');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoSave = async () => {
    if (!blog.title && !blog.content) return;
    
    try {
      setSaving(true);
      if (blogId) {
        await axios.put(`/api/blogs/${blogId}`, blog);
      } else {
        const response = await axios.post('/api/blogs', blog);
        setBlog(prev => ({ ...prev, _id: response.data.data._id }));
      }
    } catch (error) {
      console.error('Auto-save failed:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      let response;
      
      if (blogId || blog._id) {
        response = await axios.put(`/api/blogs/${blogId || blog._id}`, blog);
      } else {
        response = await axios.post('/api/blogs', blog);
        setBlog(prev => ({ ...prev, _id: response.data.data._id }));
      }
      
      toast.success('Blog saved successfully');
      if (onSave) onSave(response.data.data);
    } catch (error) {
      toast.error('Failed to save blog');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (scheduled = false) => {
    try {
      setLoading(true);
      
      // Save first if there are changes
      await handleSave();
      
      const publishData = scheduled ? { scheduledFor: scheduledDate } : {};
      
      const response = await axios.post(`/api/blogs/publish/${blogId || blog._id}`, publishData);
      
      setBlog(prev => ({ ...prev, ...response.data.data }));
      toast.success(scheduled ? 'Blog scheduled successfully' : 'Blog published successfully');
      
      if (onPublish) onPublish(response.data.data);
    } catch (error) {
      toast.error('Failed to publish blog');
    } finally {
      setLoading(false);
    }
  };

  const generateCoverImage = async () => {
    try {
      setGeneratingCover(true);
      const response = await axios.post(`/api/blogs/generate-cover/${blogId || blog._id}`, {
        style: 'professional',
        includeText: true
      });
      
      setBlog(prev => ({ 
        ...prev, 
        coverImage: response.data.data.coverImage 
      }));
      
      toast.success('Cover image generated successfully');
    } catch (error) {
      toast.error('Failed to generate cover image');
    } finally {
      setGeneratingCover(false);
    }
  };

  const analyzeSEO = async () => {
    try {
      if (!blogId && !blog._id) return;
      
      const response = await axios.get(`/api/blogs/preview/${blogId || blog._id}`);
      setSeoAnalysis(response.data.data.seoAnalysis);
    } catch (error) {
      console.error('SEO analysis failed:', error);
    }
  };

  const insertFormatting = (tag) => {
    const textarea = contentRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    
    let formattedText;
    switch (tag) {
      case 'bold':
        formattedText = `<strong>${selectedText}</strong>`;
        break;
      case 'italic':
        formattedText = `<em>${selectedText}</em>`;
        break;
      case 'h2':
        formattedText = `<h2>${selectedText}</h2>`;
        break;
      case 'h3':
        formattedText = `<h3>${selectedText}</h3>`;
        break;
      case 'ul':
        formattedText = `<ul><li>${selectedText}</li></ul>`;
        break;
      case 'link':
        const url = prompt('Enter URL:');
        formattedText = url ? `<a href="${url}">${selectedText}</a>` : selectedText;
        break;
      default:
        formattedText = selectedText;
    }
    
    const newContent = 
      textarea.value.substring(0, start) + 
      formattedText + 
      textarea.value.substring(end);
    
    setBlog(prev => ({ ...prev, content: newContent }));
  };

  const getSEOScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <input
              ref={titleRef}
              type="text"
              value={blog.title}
              onChange={(e) => setBlog(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter blog title..."
              className="text-2xl font-bold border-none outline-none bg-transparent placeholder-gray-400 flex-1"
            />
            {saving && (
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="w-4 h-4 mr-1" />
                Saving...
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </button>
            
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Draft
            </button>
            
            <button
              onClick={() => handlePublish(false)}
              disabled={loading || !blog.title || !blog.content}
              className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              <Send className="w-4 h-4 mr-2" />
              Publish Now
            </button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Main Editor */}
        <div className="flex-1 p-6">
          {/* Tab Navigation */}
          <div className="mb-6">
            <nav className="flex space-x-8">
              {['content', 'seo', 'settings'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>

          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              {/* Formatting Toolbar */}
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center space-x-2 mb-4">
                  <button
                    onClick={() => insertFormatting('bold')}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
                  >
                    <Bold className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => insertFormatting('italic')}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
                  >
                    <Italic className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => insertFormatting('h2')}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
                  >
                    <Type className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => insertFormatting('ul')}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => insertFormatting('link')}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
                  >
                    <Link2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Content Editor */}
                <textarea
                  ref={contentRef}
                  value={blog.content}
                  onChange={(e) => setBlog(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Start writing your blog content..."
                  className="w-full h-96 p-4 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Cover Image */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium">Cover Image</h3>
                  <button
                    onClick={generateCoverImage}
                    disabled={generatingCover || !blog.title}
                    className="flex items-center px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    {generatingCover ? 'Generating...' : 'Generate AI Cover'}
                  </button>
                </div>
                
                {blog.coverImage ? (
                  <div className="relative">
                    <img
                      src={blog.coverImage}
                      alt="Cover"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => setBlog(prev => ({ ...prev, coverImage: '' }))}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No cover image selected</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SEO Tab */}
          {activeTab === 'seo' && (
            <div className="space-y-6">
              {/* SEO Score */}
              {seoAnalysis && (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium">SEO Analysis</h3>
                    <div className="flex items-center">
                      <BarChart3 className="w-5 h-5 mr-2 text-gray-400" />
                      <span className={`text-2xl font-bold ${getSEOScoreColor(seoAnalysis.seoScore)}`}>
                        {seoAnalysis.seoScore}/100
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Word Count</p>
                      <p className="text-lg font-medium">{seoAnalysis.wordCount}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Reading Time</p>
                      <p className="text-lg font-medium">{seoAnalysis.readingTime} min</p>
                    </div>
                  </div>
                  
                  {seoAnalysis.recommendations.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Recommendations</h4>
                      <ul className="space-y-1">
                        {seoAnalysis.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start text-sm text-gray-600">
                            <AlertCircle className="w-4 h-4 mr-2 mt-0.5 text-yellow-500" />
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* SEO Fields */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-medium mb-4">SEO Settings</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meta Title
                    </label>
                    <input
                      type="text"
                      value={blog.metaTitle}
                      onChange={(e) => setBlog(prev => ({ ...prev, metaTitle: e.target.value }))}
                      placeholder="SEO-optimized title (50-60 characters)"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      maxLength={60}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {blog.metaTitle.length}/60 characters
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meta Description
                    </label>
                    <textarea
                      value={blog.metaDescription}
                      onChange={(e) => setBlog(prev => ({ ...prev, metaDescription: e.target.value }))}
                      placeholder="Compelling description for search results (150-160 characters)"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      rows={3}
                      maxLength={160}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {blog.metaDescription.length}/160 characters
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={blog.keywords.join(', ')}
                      onChange={(e) => setBlog(prev => ({ 
                        ...prev, 
                        keywords: e.target.value.split(',').map(k => k.trim()).filter(Boolean)
                      }))}
                      placeholder="keyword1, keyword2, keyword3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Publishing Settings */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-medium mb-4">Publishing Settings</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Excerpt
                    </label>
                    <textarea
                      value={blog.excerpt}
                      onChange={(e) => setBlog(prev => ({ ...prev, excerpt: e.target.value }))}
                      placeholder="Brief summary of the blog post..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      rows={3}
                      maxLength={300}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {blog.excerpt.length}/300 characters
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Schedule Publication
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="datetime-local"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                      <button
                        onClick={() => handlePublish(true)}
                        disabled={!scheduledDate || loading}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        Schedule
                      </button>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Publishing Notes
                    </label>
                    <textarea
                      value={blog.publishingNotes}
                      onChange={(e) => setBlog(prev => ({ ...prev, publishingNotes: e.target.value }))}
                      placeholder="Internal notes about this post..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      rows={3}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Preview Panel */}
        {showPreview && (
          <div className="w-1/2 border-l border-gray-200 bg-white">
            <div className="p-6">
              <h3 className="text-lg font-medium mb-4">Preview</h3>
              <div className="prose max-w-none">
                <h1>{blog.title}</h1>
                {blog.coverImage && (
                  <img src={blog.coverImage} alt="Cover" className="w-full rounded-lg" />
                )}
                <div dangerouslySetInnerHTML={{ __html: blog.content }} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogEditor;
