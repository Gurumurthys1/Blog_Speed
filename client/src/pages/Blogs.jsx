import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  Plus, 
  Edit3, 
  Eye, 
  Calendar, 
  BarChart3, 
  Search, 
  Filter,
  MoreVertical,
  Zap,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText, 
  LogOut, 
  ArrowLeft 
} from 'lucide-react';
import BlogEditor from '../components/BlogEditor';

const Blogs = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showEditor, setShowEditor] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [showTopicGenerator, setShowTopicGenerator] = useState(false);

  useEffect(() => {
    loadBlogs();
  }, []);

  const loadBlogs = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/blogs');
      setBlogs(response.data.data);
    } catch (error) {
      toast.error('Failed to load blogs');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleNewBlog = () => {
    setSelectedBlog(null);
    setShowEditor(true);
  };

  const handleEditBlog = (blog) => {
    setSelectedBlog(blog);
    setShowEditor(true);
  };

  const handleGenerateFromTopic = async (topicBrief) => {
    try {
      setLoading(true);
      const response = await axios.post('/api/blogs/generate', {
        topicBrief,
        options: {
          saveDraft: true,
          includeImages: true
        }
      });
      
      toast.success('Blog generated successfully!');
      setSelectedBlog(response.data.data);
      setShowEditor(true);
      setShowTopicGenerator(false);
      loadBlogs();
    } catch (error) {
      toast.error('Failed to generate blog');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBlog = async (blogId) => {
    if (!confirm('Are you sure you want to delete this blog?')) return;
    
    try {
      await axios.delete(`/api/blogs/${blogId}`);
      toast.success('Blog deleted successfully');
      loadBlogs();
    } catch (error) {
      toast.error('Failed to delete blog');
    }
  };

  const filteredBlogs = blogs.filter(blog => {
    const matchesSearch = blog.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || blog.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'published':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'scheduled':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'draft':
        return <Edit3 className="w-4 h-4 text-gray-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (showEditor) {
    return (
      <BlogEditor
        blogId={selectedBlog?._id}
        initialBlog={selectedBlog}
        onSave={(blog) => {
          loadBlogs();
          setSelectedBlog(blog);
        }}
        onPublish={() => {
          loadBlogs();
          setShowEditor(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-primary-600 p-2 rounded-lg">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">Blogspeed</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Your Blogs</h1>
          <div className="flex gap-3">
            <button
              onClick={() => setShowTopicGenerator(true)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              <Zap className="w-4 h-4" />
              Generate from Topic
            </button>
            <button
              onClick={handleNewBlog}
              className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Plus className="w-5 h-5" />
              New Blog
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search blogs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {blogs.length === 0 ? 'No blogs yet' : 'No blogs match your search'}
            </h3>
            <p className="text-gray-600 mb-6">
              {blogs.length === 0 
                ? 'Create your first AI-powered blog post to get started'
                : 'Try adjusting your search or filters'
              }
            </p>
            {blogs.length === 0 && (
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowTopicGenerator(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  <Zap className="w-4 h-4" />
                  Generate from Topic
                </button>
                <button
                  onClick={handleNewBlog}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  <Plus className="w-4 h-4" />
                  Write Manually
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredBlogs.map((blog) => (
              <div key={blog._id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-900 hover:text-primary-600 cursor-pointer"
                          onClick={() => handleEditBlog(blog)}>
                        {blog.title}
                      </h3>
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(blog.status)}`}>
                        {getStatusIcon(blog.status)}
                        {blog.status.charAt(0).toUpperCase() + blog.status.slice(1)}
                      </span>
                      {blog.aiGenerated && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                          <Zap className="w-3 h-3" />
                          AI Generated
                        </span>
                      )}
                    </div>
                    
                    {blog.excerpt && (
                      <p className="text-gray-600 mb-3 line-clamp-2">{blog.excerpt}</p>
                    )}
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Updated {new Date(blog.updatedAt).toLocaleDateString()}</span>
                      {blog.generationMetadata?.wordCount && (
                        <span>{blog.generationMetadata.wordCount} words</span>
                      )}
                      {blog.generationMetadata?.readingTime && (
                        <span>{blog.generationMetadata.readingTime} min read</span>
                      )}
                      {blog.views > 0 && (
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {blog.views} views
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleEditBlog(blog)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => window.open(`/blog/preview/${blog._id}`, '_blank')}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <div className="relative group">
                      <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                        <button
                          onClick={() => navigator.clipboard.writeText(`${window.location.origin}/blog/${blog.slug}`)}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 first:rounded-t-lg"
                        >
                          Copy Link
                        </button>
                        <button
                          onClick={() => handleDeleteBlog(blog._id)}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 last:rounded-b-lg"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Topic Generator Modal */}
      {showTopicGenerator && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
            <h2 className="text-xl font-bold mb-4">Generate Blog from Topic</h2>
            <p className="text-gray-600 mb-4">
              This will redirect you to the Topic Generator to select a topic and automatically generate a blog post.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowTopicGenerator(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowTopicGenerator(false);
                  navigate('/topic-generator?returnTo=blogs');
                }}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Go to Topic Generator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Blogs;
