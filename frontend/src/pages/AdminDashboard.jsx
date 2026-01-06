import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const BASE_URL = 'http://localhost:5000';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [themes, setThemes] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('themes');
  const [showForm, setShowForm] = useState(false);
  const [editingTheme, setEditingTheme] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    previewUrl: '',
    downloadUrl: '',
    themeUsername: '',
    themePassword: '',
    category: 'WordPress',
    tags: '',
    isFree: false
  });

  useEffect(() => {
    const admin = localStorage.getItem('admin');
    if (!admin) {
      navigate('/admin');
      return;
    }
    fetchThemes();
    fetchOrders();
  }, [navigate]);

  const fetchThemes = async () => {
    try {
      const res = await axios.get(`${API_URL}/themes`);
      setThemes(res.data);
    } catch (err) {
      console.error('Error fetching themes:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/payment/orders`);
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('price', formData.price || 0);
    submitData.append('previewUrl', formData.previewUrl);
    submitData.append('downloadUrl', formData.downloadUrl);
    submitData.append('themeUsername', formData.themeUsername);
    submitData.append('themePassword', formData.themePassword);
    submitData.append('category', formData.category);
    submitData.append('tags', JSON.stringify(formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)));
    submitData.append('isFree', formData.isFree);

    if (imageFile) {
      submitData.append('image', imageFile);
    }

    try {
      if (editingTheme) {
        await axios.patch(`${API_URL}/themes/${editingTheme._id}`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await axios.post(`${API_URL}/themes`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      fetchThemes();
      resetForm();
    } catch (err) {
      console.error('Error saving theme:', err);
      alert('Error saving theme');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (theme) => {
    setEditingTheme(theme);
    setFormData({
      name: theme.name,
      description: theme.description,
      price: theme.price.toString(),
      previewUrl: theme.previewUrl,
      downloadUrl: theme.downloadUrl,
      themeUsername: theme.themeUsername || '',
      themePassword: theme.themePassword || '',
      category: theme.category || 'WordPress',
      tags: theme.tags?.join(', ') || '',
      isFree: theme.isFree
    });
    setImagePreview(theme.image ? `${BASE_URL}${theme.image}` : '');
    setImageFile(null);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this theme?')) return;

    try {
      await axios.delete(`${API_URL}/themes/${id}`);
      fetchThemes();
    } catch (err) {
      console.error('Error deleting theme:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      previewUrl: '',
      downloadUrl: '',
      themeUsername: '',
      themePassword: '',
      category: 'WordPress',
      tags: '',
      isFree: false
    });
    setEditingTheme(null);
    setShowForm(false);
    setImageFile(null);
    setImagePreview('');
  };

  const handleLogout = () => {
    localStorage.removeItem('admin');
    navigate('/admin');
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) return imagePath;
    return `${BASE_URL}${imagePath}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'failed':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  // Calculate total revenue
  const totalRevenue = orders
    .filter(order => order.paymentStatus === 'completed')
    .reduce((sum, order) => sum + order.totalAmount, 0);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <div className="flex gap-4">
            <a
              href="/"
              className="text-gray-600 hover:text-primary transition"
            >
              View Site
            </a>
            <button
              onClick={handleLogout}
              className="text-red-500 hover:text-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow">
            <h3 className="text-gray-500 text-sm">Total Themes</h3>
            <p className="text-3xl font-bold text-gray-800">{themes.length}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow">
            <h3 className="text-gray-500 text-sm">Total Orders</h3>
            <p className="text-3xl font-bold text-blue-500">{orders.length}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow">
            <h3 className="text-gray-500 text-sm">Completed Orders</h3>
            <p className="text-3xl font-bold text-green-500">
              {orders.filter(o => o.paymentStatus === 'completed').length}
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow">
            <h3 className="text-gray-500 text-sm">Total Revenue</h3>
            <p className="text-3xl font-bold text-primary">£{totalRevenue.toFixed(2)}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('themes')}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              activeTab === 'themes'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Themes
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              activeTab === 'orders'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Orders History
          </button>
        </div>

        {/* Themes Tab */}
        {activeTab === 'themes' && (
          <>
            {/* Add Theme Button */}
            <button
              onClick={() => setShowForm(true)}
              className="mb-6 bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-secondary transition flex items-center gap-2"
            >
              <span className="text-xl">+</span> Add New Theme
            </button>

            {/* Theme Form Modal */}
            {showForm && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <div className="p-6 border-b flex justify-between items-center">
                    <h2 className="text-xl font-bold">
                      {editingTheme ? 'Edit Theme' : 'Add New Theme'}
                    </h2>
                    <button
                      onClick={resetForm}
                      className="text-gray-500 hover:text-gray-700 text-2xl"
                    >
                      &times;
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                      <label className="block text-gray-700 font-medium mb-1">
                        Theme Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-gray-700 font-medium mb-1">
                        Description *
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="3"
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-700 font-medium mb-1">
                          Price (£)
                        </label>
                        <input
                          type="number"
                          name="price"
                          value={formData.price}
                          onChange={handleChange}
                          step="0.01"
                          min="0"
                          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div className="flex items-center pt-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            name="isFree"
                            checked={formData.isFree}
                            onChange={handleChange}
                            className="w-5 h-5 text-primary"
                          />
                          <span className="text-gray-700">Free Theme</span>
                        </label>
                      </div>
                    </div>

                    {/* Image Upload */}
                    <div>
                      <label className="block text-gray-700 font-medium mb-1">
                        Theme Image * (Upload karo)
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary transition cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                          id="image-upload"
                          required={!editingTheme}
                        />
                        <label htmlFor="image-upload" className="cursor-pointer">
                          {imagePreview ? (
                            <div className="relative">
                              <img
                                src={imagePreview}
                                alt="Preview"
                                className="max-h-48 mx-auto rounded-lg"
                              />
                              <p className="text-sm text-gray-500 mt-2">Click to change image</p>
                            </div>
                          ) : (
                            <div className="py-8">
                              <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <p className="mt-2 text-gray-600">Click to upload image</p>
                              <p className="text-sm text-gray-400">PNG, JPG, GIF up to 5MB</p>
                            </div>
                          )}
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-medium mb-1">
                        Preview URL * (Website ka live link)
                      </label>
                      <input
                        type="url"
                        name="previewUrl"
                        value={formData.previewUrl}
                        onChange={handleChange}
                        placeholder="https://demo.example.com"
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-gray-700 font-medium mb-1">
                        Download URL *
                      </label>
                      <input
                        type="url"
                        name="downloadUrl"
                        value={formData.downloadUrl}
                        onChange={handleChange}
                        placeholder="https://example.com/download/theme.zip"
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        required
                      />
                    </div>

                    {/* Theme Login Credentials */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-medium text-gray-700 mb-3">Theme Login Credentials (Optional)</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-700 text-sm mb-1">
                            Username
                          </label>
                          <input
                            type="text"
                            name="themeUsername"
                            value={formData.themeUsername}
                            onChange={handleChange}
                            placeholder="admin"
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 text-sm mb-1">
                            Password
                          </label>
                          <input
                            type="text"
                            name="themePassword"
                            value={formData.themePassword}
                            onChange={handleChange}
                            placeholder="password123"
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-medium mb-1">
                        Category
                      </label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="WordPress">WordPress</option>
                        <option value="Starter">Starter</option>
                        <option value="E-commerce">E-commerce</option>
                        <option value="Blog">Blog</option>
                        <option value="Portfolio">Portfolio</option>
                        <option value="Business">Business</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-medium mb-1">
                        Tags (comma separated)
                      </label>
                      <input
                        type="text"
                        name="tags"
                        value={formData.tags}
                        onChange={handleChange}
                        placeholder="responsive, modern, dark"
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-primary text-white py-3 rounded-lg font-semibold hover:bg-secondary transition disabled:opacity-50"
                      >
                        {loading ? 'Saving...' : editingTheme ? 'Update Theme' : 'Add Theme'}
                      </button>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Themes List */}
            <div className="bg-white rounded-xl shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Theme
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Credentials
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Downloads
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {themes.map((theme) => (
                    <tr key={theme._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <img
                            src={getImageUrl(theme.image)}
                            alt={theme.name}
                            className="w-16 h-12 object-cover rounded"
                          />
                          <div>
                            <p className="font-medium text-gray-800">{theme.name}</p>
                            <p className="text-sm text-gray-500">{theme.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {theme.isFree ? (
                          <span className="text-green-500 font-medium">Free</span>
                        ) : (
                          <span className="font-medium">£{theme.price}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {theme.themeUsername || theme.themePassword ? (
                          <div className="text-sm">
                            <p className="text-gray-600">
                              <span className="text-gray-500">User:</span> {theme.themeUsername || '-'}
                            </p>
                            <p className="text-gray-600">
                              <span className="text-gray-500">Pass:</span> {theme.themePassword || '-'}
                            </p>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">No credentials</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {theme.downloads}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => window.open(theme.previewUrl, '_blank')}
                            className="text-blue-500 hover:text-blue-700 px-2 py-1"
                          >
                            Preview
                          </button>
                          <button
                            onClick={() => window.open(`${theme.previewUrl.replace(/\/$/, '')}/wp-admin`, '_blank')}
                            className="text-orange-500 hover:text-orange-700 px-2 py-1"
                          >
                            WP-Admin
                          </button>
                          <button
                            onClick={() => handleEdit(theme)}
                            className="text-primary hover:text-secondary px-2 py-1"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(theme._id)}
                            className="text-red-500 hover:text-red-700 px-2 py-1"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {themes.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  No themes added yet. Click "Add New Theme" to get started.
                </div>
              )}
            </div>
          </>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="px-6 py-4 border-b">
              <h2 className="text-lg font-semibold text-gray-800">Orders History</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Order ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Items & Credentials
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {orders.map((order) => (
                    <tr key={order._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-gray-600">
                          #{order._id.slice(-8).toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-800">{order.customerName}</p>
                          <p className="text-sm text-gray-500">{order.customerEmail}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          {order.items.map((item, index) => (
                            <div key={index} className="bg-gray-50 p-3 rounded">
                              <p className="text-sm font-medium text-gray-800">{item.name}</p>

                              {/* Links */}
                              {item.previewUrl && (
                                <div className="flex gap-2 mt-2">
                                  <a
                                    href={item.previewUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded hover:bg-purple-200 transition"
                                  >
                                    View Website
                                  </a>
                                  <a
                                    href={`${item.previewUrl.replace(/\/$/, '')}/wp-admin`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded hover:bg-orange-200 transition"
                                  >
                                    WP-Admin
                                  </a>
                                </div>
                              )}

                              {/* Credentials */}
                              {(item.themeUsername || item.themePassword) && (
                                <div className="text-xs text-gray-500 mt-2">
                                  <span className="bg-blue-100 text-blue-700 px-1 rounded">User:</span> {item.themeUsername || '-'}
                                  <span className="ml-2 bg-green-100 text-green-700 px-1 rounded">Pass:</span> {item.themePassword || '-'}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-gray-800">
                          £{order.totalAmount.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.paymentStatus)}`}>
                          {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {orders.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  No orders yet. Orders will appear here when customers make purchases.
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
