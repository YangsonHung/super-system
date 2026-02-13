import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, TrendingUp, BarChart3, FileText, XCircle, Clock, CheckCircle, XOctagon } from 'lucide-react';
import { tradeAPI } from '../../api';
import type { Order } from '../../types';
import { formatNumber, formatDate, getSideLabel, getSideColor, getOrderTypeLabel, getOrderStatusLabel } from '../../utils';

export default function History() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await tradeAPI.getOrders(50);
        setOrders(data);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleCancel = async (id: number) => {
    if (!confirm('确定要撤销此订单吗？')) return;
    try {
      await tradeAPI.cancelOrder(id);
      setOrders(orders.map((o) => (o.id === id ? { ...o, status: 4 } : o)));
    } catch (error) {
      alert('撤销失败');
    }
  };

  const getStatusIcon = (status: number) => {
    switch (status) {
      case 1: return <Clock size={14} color="var(--color-primary)" />;
      case 2: return <Clock size={14} color="var(--color-primary)" />;
      case 3: return <CheckCircle size={14} color="var(--color-success)" />;
      case 4: return <XCircle size={14} color="var(--color-text-muted)" />;
      case 5: return <XOctagon size={14} color="var(--color-danger)" />;
      default: return null;
    }
  };

  return (
    <div style={styles.container}>
      <nav style={styles.nav} className="glass-card">
        <div style={styles.navLeft}>
          <Link to="/" style={styles.logo}>
            <TrendingUp size={28} color="var(--color-primary)" />
            <span>Super Exchange</span>
          </Link>
        </div>
        <div style={styles.navRight}>
          <Link to="/" style={styles.navLink}><BarChart3 size={18} />行情</Link>
          <Link to="/assets" style={styles.navLink}><Wallet size={18} />资产</Link>
          <Link to="/history" style={styles.navLink}><FileText size={18} />订单</Link>
        </div>
      </nav>

      <main style={styles.main}>
        <h1 style={styles.title}>订单记录</h1>

        {loading ? (
          <div style={styles.loading}>加载中...</div>
        ) : orders.length === 0 ? (
          <div style={styles.empty} className="glass-card">暂无订单记录</div>
        ) : (
          <div style={styles.table} className="glass-card">
            <div style={styles.tableHeader}>
              <span style={styles.th}>时间</span>
              <span style={styles.th}>交易对</span>
              <span style={styles.th}>类型</span>
              <span style={styles.th}>方向</span>
              <span style={styles.th}>价格</span>
              <span style={styles.th}>数量</span>
              <span style={styles.th}>成交</span>
              <span style={styles.th}>状态</span>
              <span style={styles.th}>操作</span>
            </div>
            {orders.map((order) => (
              <div key={order.id} style={styles.tableRow}>
                <span style={styles.td}>{formatDate(order.created_at)}</span>
                <span style={styles.td}>BTC/USDT</span>
                <span style={styles.td}>{getOrderTypeLabel(order.type)}</span>
                <span style={{ ...styles.td, color: getSideColor(order.side), fontWeight: 600 }}>
                  {getSideLabel(order.side)}
                </span>
                <span style={styles.td}>{formatNumber(order.price, 2)}</span>
                <span style={styles.td}>{formatNumber(order.amount, 6)}</span>
                <span style={styles.td}>{formatNumber(order.filled_amount, 6)}</span>
                <span style={styles.tdStatus}>
                  {getStatusIcon(order.status)}
                  {getOrderStatusLabel(order.status)}
                </span>
                <span style={styles.td}>
                  {(order.status === 1 || order.status === 2) && (
                    <button onClick={() => handleCancel(order.id)} style={styles.cancelBtn}>
                      撤销
                    </button>
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: '100vh', backgroundColor: 'var(--color-bg)' },
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 32px', position: 'sticky', top: '16px', margin: '16px 32px', zIndex: 100 },
  navLeft: { display: 'flex', alignItems: 'center' },
  logo: { display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--color-text)', fontSize: '20px', fontWeight: 700, textDecoration: 'none' },
  navRight: { display: 'flex', gap: '8px' },
  navLink: { display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', color: 'var(--color-text-muted)', textDecoration: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 500, transition: 'var(--transition)' },
  main: { padding: '32px', maxWidth: '1200px', margin: '0 auto' },
  title: { color: 'var(--color-text)', fontSize: '32px', fontWeight: 700, marginBottom: '32px' },
  loading: { color: 'var(--color-text-muted)', textAlign: 'center', padding: '60px', fontSize: '16px' },
  empty: { color: 'var(--color-text-muted)', textAlign: 'center', padding: '60px', fontSize: '16px' },
  table: { overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '150px 100px 70px 60px 100px 100px 80px 90px 70px', padding: '16px 24px', backgroundColor: 'rgba(15, 23, 42, 0.6)', borderBottom: '1px solid var(--color-border)' },
  th: { color: 'var(--color-text-muted)', fontSize: '12px', fontWeight: 500 },
  tableRow: { display: 'grid', gridTemplateColumns: '150px 100px 70px 60px 100px 100px 80px 90px 70px', padding: '16px 24px', borderBottom: '1px solid var(--color-border)', alignItems: 'center' },
  td: { color: 'var(--color-text)', fontSize: '13px' },
  tdStatus: { display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-muted)', fontSize: '12px' },
  cancelBtn: { padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--color-danger)', backgroundColor: 'transparent', color: 'var(--color-danger)', fontSize: '12px', cursor: 'pointer' },
};
