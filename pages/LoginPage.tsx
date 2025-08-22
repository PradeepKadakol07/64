import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Users, GitBranch, Shield, Zap, Globe } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('alice@example.com');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const success = await login(email, password);
      if (!success) {
        setError('Invalid credentials. Try alice@example.com, bob@example.com, carol@example.com, or david@example.com');
      }
    } catch (err) {
      setError('An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  const demoUsers = [
    { email: 'alice@example.com', role: 'Admin' },
    { email: 'bob@example.com', role: 'Editor' },
    { email: 'carol@example.com', role: 'Editor' },
    { email: 'david@example.com', role: 'Viewer' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <nav className="px-6 py-4">
        <div className="flex items-center">
          <FileText className="h-8 w-8 text-blue-600 mr-2" />
          <span className="text-xl font-bold text-gray-900">CollabDocs</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-80px)]">
          {/* Left side - Features */}
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                The Future of 
                <span className="text-blue-600"> Collaborative</span>
                <br />Document Editing
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Real-time collaboration meets powerful version control. Experience seamless teamwork with advanced branching, merging, and conflict resolution.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 p-2 bg-blue-100 rounded-lg">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Real-time Collaboration</h3>
                  <p className="text-gray-600 text-sm">Multiple users editing simultaneously with live cursors and presence indicators</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 p-2 bg-green-100 rounded-lg">
                  <GitBranch className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Advanced Version Control</h3>
                  <p className="text-gray-600 text-sm">Git-like branching, merging, and rollback capabilities</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 p-2 bg-purple-100 rounded-lg">
                  <Shield className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Conflict Resolution</h3>
                  <p className="text-gray-600 text-sm">Intelligent conflict detection and resolution algorithms</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 p-2 bg-orange-100 rounded-lg">
                  <Zap className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Lightning Fast</h3>
                  <p className="text-gray-600 text-sm">Optimized for performance with instant synchronization</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
              <div className="flex items-center space-x-2 mb-3">
                <Globe className="h-5 w-5 text-blue-600" />
                <span className="font-semibold text-blue-900">Enterprise Ready</span>
              </div>
              <p className="text-blue-800">
                Built for teams of all sizes with enterprise-grade security, user management, and workflow integration. From small startups to Fortune 500 companies.
              </p>
            </div>
          </div>

          {/* Right side - Login form */}
          <div className="w-full max-w-md mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome Back</h2>
                <p className="text-gray-600">Sign in to your collaborative workspace</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Enter your password"
                    required
                  />
                </div>

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 focus:ring-4 focus:ring-blue-500 focus:ring-opacity-30 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
              </form>

              <div className="mt-8">
                <div className="text-sm text-gray-500 text-center mb-4">Demo Accounts (Password: password)</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {demoUsers.map((user) => (
                    <button
                      key={user.email}
                      onClick={() => setEmail(user.email)}
                      className="p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left"
                    >
                      <div className="font-medium text-gray-900">{user.email.split('@')[0]}</div>
                      <div className="text-gray-500">{user.role}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-center mt-6">
              <p className="text-sm text-gray-500">
                New to CollabDocs?{' '}
                <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">
                  Request a demo
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}