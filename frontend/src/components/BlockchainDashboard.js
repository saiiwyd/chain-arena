import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { 
  Activity, 
  TrendingUp, 
  Users, 
  Coins, 
  Zap, 
  Shield, 
  BarChart3,
  Clock,
  ExternalLink,
  RefreshCw
} from 'lucide-react';

const BlockchainDashboard = ({ provider, contracts }) => {
  const [stats, setStats] = useState({
    totalTransactions: 0,
    totalGasUsed: 0,
    activePlayers: 0,
    totalNFTs: 0,
    marketplaceVolume: 0,
    averageGasPrice: 0
  });
  
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [liveEvents, setLiveEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mock data for demonstration - in real implementation, you'd fetch from blockchain
  const mockStats = {
    totalTransactions: 1247,
    totalGasUsed: 156.7,
    activePlayers: 23,
    totalNFTs: 89,
    marketplaceVolume: 2.4,
    averageGasPrice: 0.000021
  };

  const mockTransactions = [
    {
      hash: '0x1234...5678',
      type: 'Mint',
      from: '0xabc...def',
      to: '0x123...456',
      value: '0.05 ETH',
      gasUsed: '45,000',
      timestamp: '2 minutes ago',
      status: 'Success'
    },
    {
      hash: '0x2345...6789',
      type: 'Battle',
      from: '0xdef...ghi',
      to: '0x456...789',
      value: '0 ETH',
      gasUsed: '78,000',
      timestamp: '5 minutes ago',
      status: 'Success'
    },
    {
      hash: '0x3456...7890',
      type: 'Trade',
      from: '0xghi...jkl',
      to: '0x789...012',
      value: '0.12 ETH',
      gasUsed: '92,000',
      timestamp: '8 minutes ago',
      status: 'Success'
    }
  ];

  const mockEvents = [
    { type: 'AssetMinted', data: 'Token #45 minted by 0xabc...def', timestamp: '1 min ago' },
    { type: 'BattleResolved', data: 'Battle #23 won by 0xdef...ghi', timestamp: '3 mins ago' },
    { type: 'ItemSold', data: 'NFT #12 sold for 0.08 ETH', timestamp: '6 mins ago' },
    { type: 'AchievementUnlocked', data: 'Battle Master unlocked!', timestamp: '9 mins ago' }
  ];

  useEffect(() => {
    // Simulate loading and data fetching
    const loadData = async () => {
      setIsLoading(true);
      
      // Simulate API calls
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setStats(mockStats);
      setRecentTransactions(mockTransactions);
      setLiveEvents(mockEvents);
      setIsLoading(false);
    };

    loadData();
    
    // Set up real-time updates
    const interval = setInterval(() => {
      // In real implementation, you'd listen to blockchain events here
      setLiveEvents(prev => [
        {
          type: 'LiveUpdate',
          data: `New transaction detected: ${Math.random().toString(36).substr(2, 8)}`,
          timestamp: 'Just now'
        },
        ...prev.slice(0, 9) // Keep only last 10 events
      ]);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
    </div>
  );

  const TransactionRow = ({ tx }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-700 last:border-b-0">
      <div className="flex items-center space-x-4">
        <div className={`w-2 h-2 rounded-full ${tx.status === 'Success' ? 'bg-green-500' : 'bg-red-500'}`} />
        <div>
          <p className="text-white font-mono text-sm">{tx.hash}</p>
          <p className="text-gray-400 text-xs">{tx.type} • {tx.timestamp}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-white text-sm">{tx.value}</p>
        <p className="text-gray-400 text-xs">{tx.gasUsed} gas</p>
      </div>
    </div>
  );

  const EventItem = ({ event }) => (
    <div className="flex items-start space-x-3 py-2">
      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
      <div className="flex-1">
        <p className="text-white text-sm">{event.data}</p>
        <p className="text-gray-400 text-xs">{event.timestamp}</p>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-700 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-700 rounded"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-96 bg-gray-700 rounded"></div>
              <div className="h-96 bg-gray-700 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Blockchain Analytics</h1>
            <p className="text-gray-400 mt-2">Real-time blockchain data and transaction monitoring</p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <RefreshCw size={20} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Transactions"
            value={stats.totalTransactions.toLocaleString()}
            icon={Activity}
            color="bg-blue-600"
            subtitle="All time"
          />
          <StatCard
            title="Gas Used"
            value={`${stats.totalGasUsed} ETH`}
            icon={Zap}
            color="bg-yellow-600"
            subtitle="Total cost"
          />
          <StatCard
            title="Active Players"
            value={stats.activePlayers}
            icon={Users}
            color="bg-green-600"
            subtitle="Currently online"
          />
          <StatCard
            title="Marketplace Volume"
            value={`${stats.marketplaceVolume} ETH`}
            icon={Coins}
            color="bg-purple-600"
            subtitle="Trading volume"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Transactions */}
          <div className="bg-gray-800 rounded-lg border border-gray-700">
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Recent Transactions</h2>
                <a 
                  href="#" 
                  className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 text-sm"
                >
                  <span>View All</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
            <div className="p-6">
              {recentTransactions.map((tx, index) => (
                <TransactionRow key={index} tx={tx} />
              ))}
            </div>
          </div>

          {/* Live Events */}
          <div className="bg-gray-800 rounded-lg border border-gray-700">
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Live Events</h2>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm">Live</span>
                </div>
              </div>
            </div>
            <div className="p-6 max-h-96 overflow-y-auto">
              {liveEvents.map((event, index) => (
                <EventItem key={index} event={event} />
              ))}
            </div>
          </div>
        </div>

        {/* Additional Analytics */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Network Health */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Shield className="text-green-400" size={24} />
              <h3 className="text-lg font-bold text-white">Network Health</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Block Time</span>
                <span className="text-white">12.3s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Gas Price</span>
                <span className="text-white">21 Gwei</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Network Status</span>
                <span className="text-green-400">Healthy</span>
              </div>
            </div>
          </div>

          {/* Game Statistics */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <BarChart3 className="text-blue-400" size={24} />
              <h3 className="text-lg font-bold text-white">Game Stats</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Total NFTs</span>
                <span className="text-white">{stats.totalNFTs}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Battles Fought</span>
                <span className="text-white">156</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Achievements</span>
                <span className="text-white">23</span>
              </div>
            </div>
          </div>

          {/* Economic Metrics */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <TrendingUp className="text-purple-400" size={24} />
              <h3 className="text-lg font-bold text-white">Economic Metrics</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Avg NFT Price</span>
                <span className="text-white">0.15 ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Platform Fees</span>
                <span className="text-white">0.06 ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Staking Rewards</span>
                <span className="text-white">0.03 ETH</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlockchainDashboard;
