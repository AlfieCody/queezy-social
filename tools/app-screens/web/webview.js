import React from 'react';
export const WebView = ({ source }) => React.createElement('iframe', { srcDoc: source.html, style: { flex: 1, border: 0, background: '#fff' } });
