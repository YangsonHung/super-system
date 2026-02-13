import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { TrendingUp, Wallet, BarChart3, FileText, RefreshCw, ArrowUp, ArrowDown } from 'lucide-react';
import { marketAPI, tradeAPI, assetAPI } from '../../api';
import type { Ticker, KLine, UserBalance } from '../../types';
import { formatPrice, formatPercent, getSideLabel } from '../../utils';

export default function Trade() {
  const { symbol } = useParams<{ symbol: string }>();
  const [ticker, setTicker] = useState<Ticker | null>(null);
  const [klines, setKlines] = useState<KLine[]>([]);
  const [balances, setBalances] = useState<UserBalance[]>([]);
  const [orderSide, setOrderSide] = useState<1 | 2>(1);
  const [orderType, setOrderType] = useState<1 | 2>(1);
  const [price, setPrice] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!symbol) return;
      try {
        const [tickerRes, klineRes, balanceRes] = await Promise.all([
          marketAPI.getTicker(symbol),
          marketAPI.getKLines(symbol, '1m', 50),
          assetAPI.getBalances(),
        ]);
        setTicker(tickerRes.data);
        setKlines(klineRes.data);
        setBalances(balanceRes.data);
        setPrice(tickerRes.data.price.toString());
      } catch (err) {
        console.error('Failed to fetch data:', err);
      }
    };
    fetchData();
  }, [symbol]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol) return;
    setError('');
    setLoading(true);

    try {
      await tradeAPI.createOrder({
        symbol,
        side: orderSide,
        type: orderType,
        price: parseFloat(price),
        amount: parseFloat(amount),
      });
      alert('下单成功');
      setAmount('');
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { error?: string } } };
      setError(axiosError.response?.data?.error || '下单失败');
    } finally {
      setLoading(false);
    }
  };

  const getBalance = (currency: string) => {
    const balance = balances.find((b) => b.currency === currency);
    return balance?.available || 0;
  };

  if (!symbol) return null;
  const [base, quote] = symbol.split('/');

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
        <div style={styles.header}>
          <div>
            <h2 style={styles.symbol}>{symbol}</h2>
            {ticker && (
              <div style={styles.priceRow}>
                <span style={styles.price}>{formatPrice(ticker.price)}</span>
                <span style={{
                  ...styles.change,
                  color: ticker.change_24h >= 0 ? 'var(--color-buy)' : 'var(--color-sell)',
                }}>
                  {formatPercent(ticker.change_24h)}
                </span>
              </div>
            )}
          </div>
          <div style={styles.stats}>
            <div style={styles.stat}>
              <span style={styles.statLabel}>24h最高</span>
              <span style={styles.statValue}>{ticker ? formatPrice(ticker.high_24h) : '-'}</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statLabel}>24h最低</span>
              <span style={styles.statValue}>{ticker ? formatPrice(ticker.low_24h) : '-'}</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statLabel}>24h成交量</span>
              <span style={styles.statValue}>{ticker ? ticker.volume_24h.toLocaleString() : '-'}</span>
            </div>
          </div>
        </div>

        <div style={styles.content}>
          <div style={styles.chartSection} className="glass-card">
            <h3 style={styles.sectionTitle}>
              <BarChart3 size={18} />
              K线图
            </h3>
            <div style={styles.klineContainer}>
              {klines.slice(-30).map((k, i) => (
                <div
                  key={i}
                  style={{
                    ...styles.klineBar,
                    height: `${Math.max(Math.abs(k.close - k.open) * 20 + 10, 10)}px`,
                    backgroundColor: k.close >= k.open ? 'var(--color-buy)' : 'var(--color-sell)',
                  }}
                  title={`开盘: ${k.open.toFixed(2)}, 收盘: ${k.close.toFixed(2)}`}
                />
              ))}
            </div>
          </div>

          <div style={styles.orderSection} className="glass-card">
            <h3 style={styles.sectionTitle}>
              <RefreshCw size={18} />
              下单
            </h3>
            <div style={styles.balanceInfo}>
              可用 {quote}: <span style={styles.balanceValue}>{getBalance(quote)}</span>
            </div>

            <div style={styles.sideTabs}>
              <button
                type="button"
                style={{
                  ...styles.sideTab,
                  ...(orderSide === 1 ? styles.buyActive : {}),
                }}
                onClick={() => setOrderSide(1)}
              >
                <ArrowUp size={16} /> 买入
              </button>
              <button
                type="button"
                style={{
                  ...styles.sideTab,
                  ...(orderSide === 2 ? styles.sellActive : {}),
                }}
                onClick={() => setOrderSide(2)}
              >
                <ArrowDown size={16} /> 卖出
              </button>
            </div>

            <div style={styles.typeTabs}>
              <button
                type="button"
                style={{
                  ...styles.typeTab,
                  ...(orderType === 1 ? styles.typeActive : {}),
                }}
                onClick={() => setOrderType(1)}
              >
                限价
              </button>
              <button
                type="button"
                style={{
                  ...styles.typeTab,
                  ...(orderType === 2 ? styles.typeActive : {}),
                }}
                onClick={() => setOrderType(2)}
              >
                市价
              </button>
            </div>

            <form onSubmit={handleSubmitOrder} style={styles.form}>
              {error && <div style={styles.error}>{error}</div>}

              {orderType === 1 && (
                <div style={styles.field}>
                  <label style={styles.label}>价格 ({quote})</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    style={styles.input}
                    step="0.01"
                    required
                  />
                </div>
              )}

              <div style={styles.field}>
                <label style={styles.label}>数量 ({base})</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  style={styles.input}
                  step="0.0001"
                  required
                />
              </div>

              <button
                type="submit"
                style={{
                  ...styles.submitBtn,
                  backgroundColor: orderSide === 1 ? 'var(--color-buy)' : 'var(--color-sell)',
                }}
                disabled={loading}
              >
                {loading ? '提交中...' : `${getSideLabel(orderSide)} ${base}`}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'var(--color-bg)',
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
  navLeft: { display: 'flex', alignItems: 'center' },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: 'var(--color-text)',
    fontSize: '20px',
    fontWeight: 700,
    textDecoration: 'none',
  },
  navRight: { display: 'flex', gap: '8px' },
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
  main: { padding: '32px', maxWidth: '1200px', margin: '0 auto' },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '32px',
    flexWrap: 'wrap',
    gap: '24px',
  },
  symbol: { color: 'var(--color-text)', fontSize: '32px', fontWeight: 700, marginBottom: '8px' },
  priceRow: { display: 'flex', alignItems: 'baseline', gap: '16px' },
  price: { color: 'var(--color-text)', fontSize: '40px', fontWeight: 700 },
  change: { fontSize: '20px', fontWeight: 600 },
  stats: { display: 'flex', gap: '32px' },
  stat: { display: 'flex', flexDirection: 'column', gap: '4px' },
  statLabel: { color: 'var(--color-text-muted)', fontSize: '12px' },
  statValue: { color: 'var(--color-text)', fontSize: '15px', fontWeight: 500 },
  content: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px' },
  chartSection: { padding: '24px', minHeight: '450px' },
  orderSection: { padding: '24px' },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'var(--color-text)',
    fontSize: '16px',
    fontWeight: 600,
    marginBottom: '20px',
  },
  klineContainer: { display: 'flex', alignItems: 'flex-end', gap: '3px', height: '340px', paddingTop: '20px' },
  klineBar: { width: '10px', borderRadius: '2px', cursor: 'pointer', minHeight: '4px' },
  balanceInfo: { color: 'var(--color-text-muted)', fontSize: '13px', marginBottom: '16px' },
  balanceValue: { color: 'var(--color-text)', fontWeight: 600 },
  sideTabs: { display: 'flex', gap: '8px', marginBottom: '12px' },
  sideTab: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '14px',
    border: 'none',
    borderRadius: '10px',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    color: 'var(--color-text-muted)',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  buyActive: { backgroundColor: 'var(--color-buy)', color: '#fff' },
  sellActive: { backgroundColor: 'var(--color-sell)', color: '#fff' },
  typeTabs: { display: 'flex', gap: '8px', marginBottom: '20px' },
  typeTab: {
    flex: 1,
    padding: '10px',
    border: '1px solid var(--color-border)',
    borderRadius: '8px',
    backgroundColor: 'transparent',
    color: 'var(--color-text-muted)',
    fontSize: '13px',
    cursor: 'pointer',
  },
  typeActive: { borderColor: 'var(--color-primary)', color: 'var(--color-text)', backgroundColor: 'rgba(245, 158, 11, 0.1)' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { color: 'var(--color-text-muted)', fontSize: '13px' },
  input: {
    padding: '14px',
    borderRadius: '10px',
    border: '1px solid var(--color-border)',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    color: 'var(--color-text)',
    fontSize: '15px',
    outline: 'none',
  },
  submitBtn: {
    padding: '16px',
    borderRadius: '10px',
    border: 'none',
    color: '#fff',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '8px',
  },
  error: {
    padding: '12px',
    borderRadius: '10px',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    color: 'var(--color-danger)',
    fontSize: '13px',
  },
};
