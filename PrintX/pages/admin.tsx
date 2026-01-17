import React, { useState, useEffect } from 'react';
import Head from 'next/head';

interface Order {
  orderId: string;
  files: Array<{
    name: string;
    options: {
      format: string;
      color: string;
      paperGSM: string;
      binding?: string;
    };
    driveId: string;
    webViewLink?: string;
    thumbnailUrl?: string | null;
  }>;
  total: number;
  vpa: string;
  paymentScreenshotDriveId: string;
  paymentScreenshotPath?: string;
  createdAt: string;
  status: 'Pending' | 'Fulfilled';
}

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'Pending' | 'Fulfilled'>('all');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the admin API endpoint
      const apiUrl = '/api/admin/orders';
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch orders: ${response.status}`);
      }
      
      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: 'Pending' | 'Fulfilled') => {
    try {
      setUpdating(orderId);
      const response = await fetch('/api/order', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ orderId, status }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update order: ${response.status}`);
      }

      // Refresh orders after update
      await fetchOrders();
    } catch (err) {
      console.error('Error updating order:', err);
      alert(err instanceof Error ? err.message : 'Failed to update order');
    } finally {
      setUpdating(null);
    }
  };

  const filteredOrders = orders.filter(order => 
    filter === 'all' ? true : order.status === filter
  );

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Head>
        <title>PrintX Admin — Order Management</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div className="border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs tracking-[0.4em] text-white/60 uppercase mb-2">
                PrintX
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                Operations Dashboard
              </h1>
              <p className="text-sm text-white/70 mt-3 max-w-2xl">
                Monitor incoming orders, verify payments, and mark jobs as fulfilled with the same bold aesthetic as the customer experience.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                onClick={fetchOrders}
                disabled={loading}
                className="px-5 py-3 border border-white/20 text-white uppercase tracking-wide text-xs font-semibold hover:border-white/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-white/20"
              >
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-5 py-3 rounded-none border text-xs font-semibold tracking-wider uppercase transition-all ${
                    filter === 'all'
                      ? 'bg-white text-black border-white'
                      : 'border-white/20 text-white/70 hover:border-white/40 hover:text-white'
                  }`}
                >
                  All ({orders.length})
                </button>
                <button
                  onClick={() => setFilter('Pending')}
                  className={`px-5 py-3 rounded-none border text-xs font-semibold tracking-wider uppercase transition-all ${
                    filter === 'Pending'
                      ? 'bg-yellow-400 text-black border-yellow-400'
                      : 'border-white/20 text-white/70 hover:border-white/40 hover:text-white'
                  }`}
                >
                  Pending ({orders.filter(o => o.status === 'Pending').length})
                </button>
                <button
                  onClick={() => setFilter('Fulfilled')}
                  className={`px-5 py-3 rounded-none border text-xs font-semibold tracking-wider uppercase transition-all ${
                    filter === 'Fulfilled'
                      ? 'bg-green-400 text-black border-green-400'
                      : 'border-white/20 text-white/70 hover:border-white/40 hover:text-white'
                  }`}
                >
                  Fulfilled ({orders.filter(o => o.status === 'Fulfilled').length})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/40 rounded-lg p-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-red-300 font-semibold uppercase tracking-wide">
                Error
              </span>
              <span className="text-white/80">{error}</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-16 border border-white/10 rounded-lg bg-white/5 backdrop-blur">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-white"></div>
            <p className="mt-4 text-white/70 text-sm tracking-wide uppercase">
              Loading orders...
            </p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-16 bg-[#0a0a0a] rounded-lg border border-white/10">
            <p className="text-white/80 text-lg font-semibold tracking-wide uppercase">
              No orders found
            </p>
            {filter !== 'all' && (
              <button
                onClick={() => setFilter('all')}
                className="mt-6 inline-block px-6 py-3 border border-white/20 text-sm uppercase tracking-wide text-white/70 hover:border-white/40 hover:text-white transition-all"
              >
                Show all orders
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {filteredOrders.map((order) => (
              <div
                key={order.orderId}
                className="bg-[#0a0a0a] rounded-xl border border-white/10 shadow-[0_0_40px_rgba(255,255,255,0.05)] overflow-hidden"
              >
                <div className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-6">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs tracking-[0.3em] uppercase text-white/60">
                          Order
                        </span>
                        <h2 className="text-2xl font-semibold text-white tracking-tight">
                          {order.orderId}
                        </h2>
                        <span
                          className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wide ${
                            order.status === 'Pending'
                              ? 'bg-yellow-400/20 text-yellow-200 border border-yellow-400/40'
                              : 'bg-green-400/20 text-green-200 border border-green-400/40'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs uppercase tracking-wide text-white/50">
                        Created: {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-left md:text-right space-y-2">
                      <p className="text-3xl font-semibold text-white">
                        {formatCurrency(order.total)}
                      </p>
                      <p className="text-xs uppercase tracking-wide text-white/60">
                        VPA: <span className="text-white/80">{order.vpa}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mb-8">
                    <h3 className="text-xs uppercase tracking-[0.28em] text-white/60 mb-4">
                      Files ({order.files.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {order.files.map((file, index) => (
                        <div
                          key={index}
                          className="bg-white/5 border border-white/10 rounded-lg p-4 backdrop-blur"
                        >
                          <p className="text-sm font-semibold text-white truncate">
                            {file.name}
                          </p>
                          <div className="mt-3 space-y-2 text-xs text-white/70">
                            <div className="flex justify-between gap-4">
                              <span className="uppercase tracking-wide">Format</span>
                              <span className="font-medium text-white">
                                {file.options.format}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="uppercase tracking-wide">Color</span>
                              <span className="font-medium text-white">
                                {file.options.color}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="uppercase tracking-wide">Paper</span>
                              <span className="font-medium text-white">
                                {file.options.paperGSM}gsm
                              </span>
                            </div>
                            {file.options.binding && (
                              <div className="flex justify-between gap-4">
                                <span className="uppercase tracking-wide">Binding</span>
                                <span className="font-medium text-white">
                                  {file.options.binding}
                                </span>
                              </div>
                            )}
                          </div>
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-block text-xs uppercase tracking-wide text-white/70 hover:text-white transition-colors"
                            >
                              View in Drive →
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-6 border-t border-white/10">
                    <div className="text-sm text-white/60">
                      {order.paymentScreenshotDriveId && (
                        <span>Payment Screenshot: {order.paymentScreenshotDriveId}</span>
                      )}
                    </div>
                    <div className="flex gap-3">
                      {order.status === 'Pending' ? (
                        <button
                          onClick={() => updateOrderStatus(order.orderId, 'Fulfilled')}
                          disabled={updating === order.orderId}
                          className="px-6 py-3 bg-white text-black border border-white text-xs font-semibold uppercase tracking-wide hover:bg-white/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {updating === order.orderId ? 'Updating...' : 'Mark as Fulfilled'}
                        </button>
                      ) : (
                        <button
                          onClick={() => updateOrderStatus(order.orderId, 'Pending')}
                          disabled={updating === order.orderId}
                          className="px-6 py-3 border border-white text-xs font-semibold uppercase tracking-wide text-white hover:bg-white hover:text-black transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {updating === order.orderId ? 'Updating...' : 'Mark as Pending'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

