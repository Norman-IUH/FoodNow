const { isIP } = require('node:net');

module.exports = ({ config }) => {
  if (process.env.EAS_BUILD_PROFILE !== 'preview') return config;

  const endpoint = URL.canParse(process.env.EXPO_PUBLIC_API_URL ?? '')
    ? new URL(process.env.EXPO_PUBLIC_API_URL)
    : null;
  const hostname = endpoint?.hostname.replace(/\.$/, '') ?? '';
  if (endpoint?.protocol !== 'https:' || !/^\/api\/?$/.test(endpoint.pathname) ||
      endpoint.username || endpoint.password || endpoint.search || endpoint.hash ||
      !hostname.includes('.') || isIP(hostname) ||
      /(^|\.)(localhost|local|internal|home\.arpa|trycloudflare\.com|loca\.lt|ngrok-free\.(app|dev))$/.test(hostname)) {
    throw new Error('Đặt EXPO_PUBLIC_API_URL trong EAS Preview thành tên miền HTTPS cố định có hậu tố /api.');
  }
  return config;
};
