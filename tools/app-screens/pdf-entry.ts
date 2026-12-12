import { buildQuoteHtml } from '@/utils/pdf';
import fs from 'fs';
const it = (id: string, desc: string, qty: number, labour: number, material: number, notes?: string) => ({ id, desc, qty, unit: 'each', labour, material, notes, photo_urls: [] });
const rooms = [
  { id: 'r1', name: 'Kitchen', items: [it('1','Extra sockets & switches', 3, 4500, 1200), it('2','Downlights & light fittings', 8, 2500, 1400), it('3','Cooker & oven circuit', 1, 12000, 6500)] },
  { id: 'r2', name: 'Bathroom', items: [it('4','Extractor fan install', 1, 9000, 5500)] },
  { id: 'r3', name: 'Consumer unit', items: [it('5','Consumer unit (fuse board) upgrade', 1, 28000, 19500, '18th Edition, RCBO board'), it('6','EICR & electrical testing', 1, 15000, 0)] },
];
const business: any = { business_name: 'Carter Electrical', trade_type: 'electrical', phone: '07700 900123', email: 'jamie@carterelectrical.co.uk', address: 'Unit 4, Norwich Rd, Wymondham, NR18 0AB', vat_registered: true, vat_no: 'GB 123 4567 89', validity_days: 30, default_terms: '50% deposit to book. Balance on completion. Price valid for 30 days.', show_logo: false, itemised: true, materials_markup: 20 };
const client: any = { name: 'Sarah Mitchell', email: 'sarah@example.com', phone: '07700 900100', address: '14 Elm Road, Wymondham, NR18 0AB' };
fs.writeFileSync('pdf.html', buildQuoteHtml({ business, client, jobAddress: '14 Elm Road, Wymondham, NR18 0AB', rooms, markup: 20, vatRate: 20, subtotal: 153060, vat: 30612, total: 183672, reference: 'Q-A91042', date: new Date() }));
console.log('ok');
