import { useState, useEffect } from 'react';
import { getSettings, getInstagramStatus, updateSettings } from '../services/api';
import toast from 'react-hot-toast';
import { FiCheck, FiX, FiInfo } from 'react-icons/fi';

export default function SettingsPage() {
  const [igStatus, setIgStatus] = useState(null);
  const [cloudName, setCloudName] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [settings, status] = await Promise.all([getSettings(), getInstagramStatus()]);
        setIgStatus(status);
        setCloudName(settings.cloudinary?.cloudName || '');
      } catch {
        toast.error('Failed to load settings');
      }
    })();
  }, []);

  const saveCloudinary = async () => {
    setSaving(true);
    try {
      await updateSettings({
        cloudinary: { cloudName, apiKey, apiSecret },
      });
      toast.success('Cloudinary settings saved');
    } catch {
      toast.error('Failed to save settings');
    }
    setSaving(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h2 className="text-2xl font-bold">Settings</h2>

      {/* Instagram Connection */}
      <div className="bg-[#1a1a1a] rounded-xl p-6 border border-gray-800">
        <h3 className="text-lg font-semibold mb-4">Instagram Connection</h3>

        {igStatus ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {igStatus.connected ? (
                <>
                  <FiCheck className="text-green-400" />
                  <span className="text-green-400 font-medium">Connected</span>
                  <span className="text-gray-500 text-sm">(ID: {igStatus.igUserId})</span>
                </>
              ) : (
                <>
                  <FiX className="text-red-400" />
                  <span className="text-red-400 font-medium">Not connected</span>
                </>
              )}
            </div>

            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
              <div className="flex items-start gap-2 mb-3">
                <FiInfo className="text-purple-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-300">
                  Instagram credentials are configured via the <code className="bg-gray-700 px-1.5 py-0.5 rounded text-purple-300">.env</code> file.
                  Set these two values and restart the server:
                </p>
              </div>

              <div className="bg-gray-900 rounded-lg p-3 font-mono text-sm space-y-1 mt-2">
                <p className="text-gray-500"># Your Instagram Graph API long-lived token</p>
                <p><span className="text-purple-400">IG_ACCESS_TOKEN</span>=<span className="text-green-400">your_token_here</span></p>
                <p className="text-gray-500 mt-2"># Your Instagram Business Account ID</p>
                <p><span className="text-purple-400">IG_USER_ID</span>=<span className="text-green-400">your_ig_user_id</span></p>
              </div>

              <div className="mt-4 text-xs text-gray-400 space-y-2">
                <p className="font-semibold text-gray-300">How to get these values:</p>
                <ol className="list-decimal list-inside space-y-1.5">
                  <li>Go to <span className="text-purple-300">developers.facebook.com/tools/explorer</span></li>
                  <li>Select your app from the dropdown</li>
                  <li>Click <strong>Generate Access Token</strong> with permissions: <code className="bg-gray-700 px-1 rounded">instagram_basic</code>, <code className="bg-gray-700 px-1 rounded">instagram_content_publish</code>, <code className="bg-gray-700 px-1 rounded">pages_show_list</code>, <code className="bg-gray-700 px-1 rounded">pages_read_engagement</code></li>
                  <li>
                    Exchange for a long-lived token (60 days): make a GET request to:<br />
                    <code className="bg-gray-700 px-1 rounded text-xs break-all">
                      https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=YOUR_APP_ID&client_secret=YOUR_APP_SECRET&fb_exchange_token=YOUR_SHORT_TOKEN
                    </code>
                  </li>
                  <li>
                    Get your Instagram User ID: make a GET request to:<br />
                    <code className="bg-gray-700 px-1 rounded text-xs break-all">
                      https://graph.facebook.com/v21.0/me/accounts?access_token=YOUR_TOKEN
                    </code>
                    <br />then use the page ID:
                    <code className="bg-gray-700 px-1 rounded text-xs break-all">
                      https://graph.facebook.com/v21.0/PAGE_ID?fields=instagram_business_account&access_token=YOUR_TOKEN
                    </code>
                  </li>
                  <li>Copy the token and ID into your <code className="bg-gray-700 px-1 rounded">.env</code> file and restart the server</li>
                </ol>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-gray-500">Loading...</p>
        )}
      </div>

      {/* Cloudinary Config */}
      <div className="bg-[#1a1a1a] rounded-xl p-6 border border-gray-800">
        <h3 className="text-lg font-semibold mb-4">Cloudinary Configuration</h3>
        <p className="text-xs text-gray-500 mb-4">
          These can also be set via the .env file. Settings here override .env values.
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Cloud Name</label>
            <input
              type="text"
              value={cloudName}
              onChange={(e) => setCloudName(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
              placeholder="your-cloud-name"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">API Key</label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
              placeholder="Enter API key"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">API Secret</label>
            <input
              type="password"
              value={apiSecret}
              onChange={(e) => setApiSecret(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
              placeholder="Enter API secret"
            />
          </div>
          <button
            onClick={saveCloudinary}
            disabled={saving}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg font-medium transition-colors"
          >
            {saving ? 'Saving...' : 'Save Cloudinary Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}
