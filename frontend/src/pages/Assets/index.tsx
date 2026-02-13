import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, TrendingUp, BarChart3, FileText, Coins } from 'lucide-react';
import { assetAPI } from '../../api';
import type { UserBalance } from '../../types';
import { formatNumber } from '../../utils';

export default function Assets() {
  const [balances, setBalances] = useState<UserBalance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBalances = async () => {
      try {
        const { data } = await assetAPI.getBalances();
        setBalances(data);
      } catch (error) {
        console.error('Failed to fetch balances:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBalances();
  }, []);

  const totalUSDT = balances.reduce((sum, b) => {
    if (b.currency === 'USDT') return sum + b.available;
    return sum;
  }, 0);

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
        <h1 style={styles.title}>我的资产</h1>

        <div style={styles.totalCard} className="glass-card">
          <div style={styles.totalHeader}>
            <Coins size={24} color="var(--color-primary)" />
            <span style={styles.totalLabel}>总资产 (USDT)</span>
          </div>
          <span style={styles.totalValue}>{formatNumber(totalUSDT, 2)}</span>
        </div>

        {loading ? (
          <div style={styles.loading}>加载中...</div>
        ) : (
          <div style={styles.table} className="glass-card">
            <div style={styles.tableHeader}>
              <span style={styles.th}>币种</span>
              <span style={styles.th}>可用</span>
              <span style={styles.th}>冻结</span>
              <span style={styles.th}>总计</span>
            </div>
            {balances.map((balance) => (
              <div key={balance.id} style={styles.tableRow}>
                <span style={styles.tdCurrency}>{balance.currency}</span>
                <span style={styles.td}>{formatNumber(balance.available, 8)}</span>
                <span style={styles.td}>{formatNumber(balance.frozen, 8)}</span>
                <span style={styles.td}>
                  {formatNumber(balance.available + balance.frozen, 8)}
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
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 32px',
    position: 'sticky',
    top: '16px',
    margin: '16px 32px',
    zIndex: 100,
  },
  navLeft: { display: 'flex', alignItems: 'center' },
  logo: { display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--color-text)', fontSize: '20px', fontWeight: 700, textDecoration: 'none' },
  navRight: { display: 'flex', gap: '8px' },
  navLink: { display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', color: 'var(--color-text-muted)', textDecoration: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 500, transition: 'var(--transition)' },
  main: { padding: '32px', maxWidth: '800px', margin: '0 auto' },
  title: { color: 'var(--color-text)', fontSize: '32px', fontWeight: 700, marginBottom: '32px' },
  totalCard: { padding: '28px', marginBottom: '24px' },
  totalHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' },
  totalLabel: { color: 'var(--color-text-muted)', fontSize: '14px', fontWeight: 500 },
  totalValue: { color: 'var(--color-text)', fontSize: '40px', fontWeight: 700 },
  loading: { color: 'var(--color-text-muted)', textAlign: 'center', padding: '60px', fontSize: '16px' },
  table: { overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', padding: '16px 24px', backgroundColor: 'rgba(15, 23, 42, 0.6)', borderBottom: '1px solid var(--color-border)' },
  th: { color: 'var(--color-text-muted)', fontSize: '13px', fontWeight: 500 },
  tableRow: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', padding: '18px 24px', borderBottom: '1px solid var(--color-border)' },
  td: { color: 'var(--color-text)', fontSize: '14px', fontWeight: 500 },
  tdCurrency: { color: 'var(--color-text)', fontSize: '14px', fontWeight: 600 },
};
