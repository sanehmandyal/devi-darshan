import xss from 'xss';

const stripAll = new xss.FilterXSS({ whiteList: {}, stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style'] });

const RAW_KEYS = new Set(['password', 'currentPassword', 'newPassword']);

function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      // Block MongoDB operator / path injection
      if (key.startsWith('$') || key.includes('.')) {
        delete value[key];
      } else {
        if (!RAW_KEYS.has(key)) value[key] = clean(value[key]);
      }
    }
    return value;
  }
  if (typeof value === 'string') {
    // Strip HTML, then restore plain ampersands/quotes so text stays readable
    return stripAll
      .process(value)
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  }
  return value;
}

export function sanitizeInput(req, _res, next) {
  if (req.body) req.body = clean(req.body);
  if (req.params) clean(req.params);
  // req.query is a re-parsed getter in Express 5; controllers read query values via utils/query.js
  next();
}
