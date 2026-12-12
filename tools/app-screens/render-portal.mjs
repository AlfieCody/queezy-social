import { renderQuote } from './portal.mjs';
import fs from 'fs';
const it = (desc, qty, labour, material, notes) => ({ desc, qty, labour, material, notes });
const rooms = [
  { name: 'Kitchen', items: [it('Extra sockets & switches', 3, 4500, 1200), it('Downlights & light fittings', 8, 2500, 1400), it('Cooker & oven circuit', 1, 12000, 6500)] },
  { name: 'Bathroom', items: [it('Extractor fan install', 1, 9000, 5500)] },
  { name: 'Consumer unit', items: [it('Consumer unit (fuse board) upgrade', 1, 28000, 19500, '18th Edition, RCBO board'), it('EICR & electrical testing', 1, 15000, 0)] },
];
const markup = 20;
const sub = rooms.flatMap(r => r.items).reduce((a, i) => a + i.qty * (i.labour + Math.round(i.material * (1 + markup / 100))), 0);
const quote = { id: 'clx7h2k8a91042', rooms, vatRate: 20, vat: Math.round(sub * 0.2), subtotal: sub, total: sub + Math.round(sub * 0.2), createdAt: new Date().toISOString(), status: 'sent', jobAddress: '14 Elm Road, Wymondham, NR18 0AB' };
const business = { businessName: 'Carter Electrical', materialsMarkup: markup, validityDays: 30, phone: '07700 900123', email: 'jamie@carterelectrical.co.uk', address: 'Unit 4, Norwich Rd, Wymondham, NR18 0AB', defaultTerms: '50% deposit to book. Balance on completion.', showLogo: false };
const client = { name: 'Sarah Mitchell', email: 'sarah@example.com', address: '14 Elm Road, Wymondham, NR18 0AB' };
fs.writeFileSync('portal.html', renderQuote(quote, business, client, { showActions: true }));
console.log('ok', sub);
