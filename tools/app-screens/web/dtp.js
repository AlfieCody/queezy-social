import React from 'react';
export default ({ value, mode }) => React.createElement('div', { style: { background: 'rgba(118,118,128,.12)', borderRadius: 8, padding: '7px 12px', fontFamily: '-apple-system', fontSize: 17 } },
  mode === 'time' ? value.toTimeString().slice(0, 5) : value.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));
