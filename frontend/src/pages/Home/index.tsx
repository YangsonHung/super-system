import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Wallet, BarChart3, FileText, ChevronRight } from 'lucide-react';
import { marketAPI } from '../../api';
import type { Ticker } from '../../types';
import { formatPrice, formatPercent } from '../../utils';

export default function Home() {
  const [tickers, setTickers] = useState<Ticker[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickers = async () => {
      try {
        const { data } = await marketAPI.getTickers();
        setTickers(data);
      } catch (error) {
        console.error('Failed to fetch tickers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTickers();
    const interval = setInterval(fetchTickers, 5000);
    return () => clearInterval(interval);
  }, []);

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
        <div style={styles.hero}>
          <h1 style={styles.heroTitle}>市场行情</h1>
          <p style={styles.heroSubtitle}>实时追踪加密货币价格走势</p>
        </div>

        {loading ? (
          <div style={styles.loading}>加载中...</div>
        ) : (
          <div style={styles.grid}>
            {tickers.map((ticker) => (
              <Link
                key={ticker.symbol}
                to={`/trade/${ticker.symbol}`}
                style={styles.card}
                className="glass-card"
              >
                <div style={styles.cardHeader}>
                  <div style={styles.cardLeft}>
                    <span style={styles.symbol}>{ticker.symbol.split('/')[0]}</span>
                    <span style={styles.quote}>{ticker.symbol.split('/')[1]}</span>
                  </div>
                  <div style={{
                    ...styles.change,
                    color: ticker.change_24h >= 0 ? 'var(--color-buy)' : 'var(--color-sell)',
                    backgroundColor: ticker.change_24h >= 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                  }}>
                    {ticker.change_24h >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {formatPercent(ticker.change_24h)}
                  </div>
                </div>
                <div style={styles.price}>{formatPrice(ticker.price)}</div>
                <div style={styles.cardFooter}>
                  <span style={styles.volume}>24h: {ticker.volume_24h.toLocaleString()}</span>
                  <ChevronRight size={18} color="var(--color-text-muted)" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'var(--color-bg)',
    position: 'relative',
  },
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
  navLeft: {
    display: 'flex',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: 'var(--color-text)',
    fontSize: '20px',
    fontWeight: 700,
    textDecoration: 'none',
  },
  navRight: {
    display: 'flex',
    gap: '8px',
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '10px 16px',
    color: 'var(--color-text-muted)',
    textDecoration: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'var(--transition)',
  },
  main: {
    padding: '32px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  hero: {
    marginBottom: '40px',
  },
  heroTitle: {
    color: 'var(--color-text)',
    fontSize: '36px',
    fontWeight: 700,
    marginBottom: '8px',
  },
  heroSubtitle: {
    color: 'var(--color-text-muted)',
    fontSize: '16px',
  },
  loading: {
    color: 'var(--color-text-muted)',
    textAlign: 'center',
    padding: '60px',
    fontSize: '16px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '20px',
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    padding: '24px',
    textDecoration: 'none',
    cursor: 'pointer',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
  },
  cardLeft: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '8px',
  },
  symbol: {
    color: 'var(--color-text)',
    fontSize: '20px',
    fontWeight: 600,
  },
  quote: {
    color: 'var(--color-text-muted)',
    fontSize: '14px',
  },
  change: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '6px 10px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 600,
  },
  price: {
    color: 'var(--color-text)',
    fontSize: '28px',
    fontWeight: 700,
    marginBottom: '12px',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  volume: {
    color: 'var(--color-text-muted)',
    fontSize: '13px',
  },
};
