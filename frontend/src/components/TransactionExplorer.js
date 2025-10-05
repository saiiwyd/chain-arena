import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ExternalLink, 
  Copy, 
  CheckCircle, 
  XCircle,
  Clock,
  Gas,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';

const TransactionExplorer = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedHash, setCopiedHash] = useState('');

  // Mock transaction data
  const mockTransactions = [
    {
      hash: '0x1234567890abcdef1234567890abcdef12345678',
      type: 'Mint',
      from: '0xabcdef1234567890abcdef1234567890abcdef12',
      to: '0x1234567890abcdef1234567890abcdef1234567890',
      value: '0.05',
      gasUsed: '45000',
      gasPrice: '21000000000',
      timestamp: 1699123456,
      blockNumber: 12345678,
      status: 'Success',
      method: 'mintAsset',
      nftId: '45',
      assetType: 'CHARACTER'
    },
    {
      hash: '0x2345678901bcdef1234567890abcdef123456789',
      type: 'Battle',
      from: '0xbcdef1234567890abcdef1234567890abcdef123',
      to: '0x234567890abcdef1234567890abcdef1234567890',
      value: '0',
      gasUsed: '78000',
      gasPrice: '21000000000',
      timestamp: 1699123456,
      blockNumber: 12345679,
      status: 'Success',
      method: 'initiateBattle',
      battleId: '23',
      winner: '0xbcdef1234567890abcdef1234567890abcdef123'
    },
    {
      hash: '0x3456789012cdef1234567890abcdef1234567890',
      type: 'Trade',
      from: '0xcdef1234567890abcdef1234567890abcdef1234',
      to: '0x3456789012cdef1234567890abcdef1234567890',
      value: '0.12',
      gasUsed: '92000',
      gasPrice: '21000000000',
      timestamp: 1699123456,
      blockNumber: 12345680,
      status: 'Success',
      method: 'buyItem',
      nftId: '12',
      price: '0.12'
    },
    {
      hash: '0x4567890123def1234567890abcdef1234567890',
      type: 'Stake',
      from: '0xdef1234567890abcdef1234567890abcdef12345',
      to: '0x4567890123def1234567890abcdef1234567890',
      value: '0',
      gasUsed: '65000',
      gasPrice: '21000000000',
      timestamp: 1699123456,
      blockNumber: 12345681,
      status: 'Success',
      method: 'stakeNFT',
      nftId: '67',
      poolId: '1'
    },
    {
      hash: '0x5678901234ef1234567890abcdef1234567890',
      type: 'Achievement',
      from: '0xef1234567890abcdef1234567890abcdef123456',
      to: '0x5678901234ef1234567890abcdef1234567890',
      value: '0',
      gasUsed: '35000',
      gasPrice: '21000000000',
      timestamp: 1699123456,
      blockNumber: 12345682,
      status: 'Success',
      method: 'unlockAchievement',
      achievementId: '3',
      achievementName: 'Battle Master'
    }
  ];

  useEffect(() => {
    setTransactions(mockTransactions);
  }, []);

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  const formatGasPrice = (gasPrice) => {
    return `${(parseInt(gasPrice) / 1e9).toFixed(2)} Gwei`;
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(''), 2000);
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'Mint':
        return <ArrowUpRight className="text-green-400" size={16} />;
      case 'Battle':
        return <XCircle className="text-red-400" size={16} />;
      case 'Trade':
        return <ArrowDownLeft className="text-blue-400" size={16} />;
      case 'Stake':
        return <Clock className="text-yellow-400" size={16} />;
      case 'Achievement':
        return <CheckCircle className="text-purple-400" size={16} />;
      default:
        return <ArrowUpRight className="text-gray-400" size={16} />;
    }
  };

  const getStatusColor = (status) => {
    return status === 'Success' ? 'text-green-400' : 'text-red-400';
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tx.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tx.to.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || tx.type.toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Transaction Explorer</h1>
          <p className="text-gray-400">Search and explore all blockchain transactions</p>
        </div>

        {/* Search and Filter */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by transaction hash, from, or to address..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="mint">Mint</option>
                <option value="battle">Battle</option>
                <option value="trade">Trade</option>
                <option value="stake">Stake</option>
                <option value="achievement">Achievement</option>
              </select>
              <button className="flex items-center space-x-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                <Filter size={20} />
                <span>Filter</span>
              </button>
            </div>
          </div>
        </div>

        {/* Transaction List */}
        <div className="bg-gray-800 rounded-lg border border-gray-700">
          <div className="p-6 border-b border-gray-700">
            <h2 className="text-xl font-bold text-white">
              Transactions ({filteredTransactions.length})
            </h2>
          </div>
          
          <div className="divide-y divide-gray-700">
            {filteredTransactions.map((tx, index) => (
              <div key={index} className="p-6 hover:bg-gray-750 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Transaction Header */}
                    <div className="flex items-center space-x-3 mb-3">
                      {getTransactionIcon(tx.type)}
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-sm text-white">{formatAddress(tx.hash)}</span>
                        <button
                          onClick={() => copyToClipboard(tx.hash)}
                          className="text-gray-400 hover:text-white transition-colors"
                        >
                          {copiedHash === tx.hash ? <CheckCircle size={16} /> : <Copy size={16} />}
                        </button>
                        <a
                          href={`https://etherscan.io/tx/${tx.hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300"
                        >
                          <ExternalLink size={16} />
                        </a>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(tx.status)} bg-gray-700`}>
                        {tx.status}
                      </span>
                    </div>

                    {/* Transaction Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                      <div>
                        <p className="text-gray-400 text-sm">From</p>
                        <p className="font-mono text-white text-sm">{formatAddress(tx.from)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">To</p>
                        <p className="font-mono text-white text-sm">{formatAddress(tx.to)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Value</p>
                        <p className="text-white text-sm">{tx.value} ETH</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Gas Used</p>
                        <p className="text-white text-sm">{parseInt(tx.gasUsed).toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Method and Parameters */}
                    <div className="bg-gray-700 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400 text-sm">Method</span>
                        <span className="text-white font-mono text-sm">{tx.method}</span>
                      </div>
                      
                      {/* Method-specific parameters */}
                      {tx.type === 'Mint' && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">NFT ID:</span>
                            <span className="text-white">{tx.nftId}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Asset Type:</span>
                            <span className="text-white">{tx.assetType}</span>
                          </div>
                        </div>
                      )}
                      
                      {tx.type === 'Battle' && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Battle ID:</span>
                            <span className="text-white">{tx.battleId}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Winner:</span>
                            <span className="text-white font-mono">{formatAddress(tx.winner)}</span>
                          </div>
                        </div>
                      )}
                      
                      {tx.type === 'Trade' && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">NFT ID:</span>
                            <span className="text-white">{tx.nftId}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Price:</span>
                            <span className="text-white">{tx.price} ETH</span>
                          </div>
                        </div>
                      )}
                      
                      {tx.type === 'Stake' && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">NFT ID:</span>
                            <span className="text-white">{tx.nftId}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Pool ID:</span>
                            <span className="text-white">{tx.poolId}</span>
                          </div>
                        </div>
                      )}
                      
                      {tx.type === 'Achievement' && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Achievement ID:</span>
                            <span className="text-white">{tx.achievementId}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Name:</span>
                            <span className="text-white">{tx.achievementName}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Transaction Meta */}
                  <div className="ml-6 text-right">
                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="text-gray-400">Block</p>
                        <p className="text-white">{tx.blockNumber.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Gas Price</p>
                        <p className="text-white">{formatGasPrice(tx.gasPrice)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Time</p>
                        <p className="text-white">{formatTimestamp(tx.timestamp)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionExplorer;
