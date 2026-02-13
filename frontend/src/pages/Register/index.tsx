import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wallet, Mail, User, Lock, ArrowRight } from 'lucide-react';
import { authAPI } from '../../api';
import { useAuthStore } from '../../stores/auth';

export default function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [formData, setFormData] = useState({ email: '', username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await authAPI.register(formData);
      setAuth(data.user, data.token);
      navigate('/');
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { error?: string } } };
      setError(axiosError.response?.data?.error || '注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.backgroundPattern} />
      <div style={styles.card} className="glass-card">
        <div style={styles.logo}>
          <Wallet size={40} color="var(--color-primary)" />
          <span style={styles.logoText}>Super Exchange</span>
        </div>

        <h1 style={styles.title}>创建账户</h1>
        <p style={styles.subtitle}>开始您的加密货币交易之旅</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.error}>{error}</div>}

          <div style={styles.field}>
            <label htmlFor="email" style={styles.label}>
              <Mail size={16} style={{ marginRight: 8 }} />
              邮箱地址
            </label>
            <input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              style={styles.input}
              placeholder="name@example.com"
              required
            />
          </div>

          <div style={styles.field}>
            <label htmlFor="username" style={styles.label}>
              <User size={16} style={{ marginRight: 8 }} />
              用户名
            </label>
            <input
              id="username"
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              style={styles.input}
              placeholder="输入用户名"
              minLength={3}
              maxLength={50}
              required
            />
          </div>

          <div style={styles.field}>
            <label htmlFor="password" style={styles.label}>
              <Lock size={16} style={{ marginRight: 8 }} />
              密码
            </label>
            <input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              style={styles.input}
              placeholder="••••••••"
              minLength={6}
              required
            />
          </div>

          <button
            type="submit"
            style={styles.button}
            disabled={loading}
          >
            {loading ? '注册中...' : '注册'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p style={styles.link}>
          已有账号？<Link to="/login">立即登录</Link>
        </p>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--color-bg)',
    position: 'relative',
    overflow: 'hidden',
    padding: '20px',
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `
      radial-gradient(circle at 20% 80%, rgba(245, 158, 11, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)
    `,
    pointerEvents: 'none',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    padding: '40px',
    position: 'relative',
    zIndex: 1,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '32px',
  },
  logoText: {
    color: 'var(--color-text)',
    fontSize: '24px',
    fontWeight: 700,
    letterSpacing: '-0.5px',
  },
  title: {
    textAlign: 'center',
    color: 'var(--color-text)',
    marginBottom: '8px',
    fontSize: '28px',
    fontWeight: 600,
  },
  subtitle: {
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    marginBottom: '32px',
    fontSize: '14px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    color: 'var(--color-text-muted)',
    fontSize: '14px',
    fontWeight: 500,
  },
  input: {
    padding: '14px 16px',
    borderRadius: '12px',
    border: '1px solid var(--color-border)',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    color: 'var(--color-text)',
    fontSize: '15px',
    outline: 'none',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '16px',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: 'var(--color-primary)',
    color: '#0F172A',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '8px',
  },
  error: {
    padding: '14px',
    borderRadius: '12px',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    color: 'var(--color-danger)',
    fontSize: '14px',
    textAlign: 'center',
  },
  link: {
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    marginTop: '24px',
    fontSize: '14px',
  },
};
