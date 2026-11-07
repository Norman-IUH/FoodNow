const assert = require('node:assert/strict');
const { test } = require('node:test');
const appConfig = require('../app.config.js');

test('APK Preview yêu cầu tên miền HTTPS cố định', () => {
  process.env.EAS_BUILD_PROFILE = 'preview';
  for (const url of [
    'http://api.example.com/api', 'https://localhost/api',
    'https://192.168.1.94/api', 'https://[::1]/api',
    'https://foodnow.local/api', 'https://demo.trycloudflare.com/api',
    'https://user:pass@api.example.com/api', 'https://api.example.com/',
  ]) {
    process.env.EXPO_PUBLIC_API_URL = url;
    assert.throws(() => appConfig({ config: {} }), /HTTPS cố định/);
  }

  process.env.EXPO_PUBLIC_API_URL = 'https://api.example.com/api';
  const config = { name: 'FoodNow' };
  assert.equal(appConfig({ config }), config);

  delete process.env.EAS_BUILD_PROFILE;
  process.env.EXPO_PUBLIC_API_URL = 'http://192.168.1.94:3001/api';
  assert.equal(appConfig({ config }), config);
});
