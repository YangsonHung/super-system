export const formatNumber = (num: number, precision: number = 2): string => {
  return num.toFixed(precision);
};

export const formatPrice = (price: number, precision: number = 2): string => {
  if (price >= 1000) {
    return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return price.toFixed(precision);
};

export const formatPercent = (num: number): string => {
  const sign = num >= 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
};

export const formatTime = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleString();
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleString();
};

export const getSideLabel = (side: number): string => {
  return side === 1 ? '买入' : '卖出';
};

export const getSideColor = (side: number): string => {
  return side === 1 ? '#0ecb81' : '#f6465d';
};

export const getOrderStatusLabel = (status: number): string => {
  const labels: Record<number, string> = {
    1: '待成交',
    2: '部分成交',
    3: '已完成',
    4: '已取消',
    5: '已拒绝',
  };
  return labels[status] || '未知';
};

export const getOrderTypeLabel = (type: number): string => {
  return type === 1 ? '限价' : '市价';
};
