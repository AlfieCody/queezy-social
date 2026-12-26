// What the customer gets: the real emailed PDF and the real accept page, from the server's
// own code. Copy into the app's server/src/ and run from server/ (see README.md).
import fs from 'fs';
import { generateQuotePdf } from './lib/pdf';
import { renderQuote } from './modules/quotes/public.routes';

const out = process.argv[2] ?? '.';
const it = (desc: string, qty: number, labour: number, material: number, notes?: string) => ({ desc, qty, labour, material, notes });
const rooms = [
  { name: 'Kitchen', items: [it('Extra sockets & switches', 3, 4500, 1200), it('Downlights & light fittings', 8, 2500, 1400), it('Cooker & oven circuit', 1, 12000, 6500)] },
  { name: 'Bathroom', items: [it('Extractor fan install', 1, 9000, 5500)] },
  { name: 'Consumer unit', items: [it('Consumer unit (fuse board) upgrade', 1, 28000, 19500, '18th Edition, RCBO board'), it('EICR & electrical testing', 1, 15000, 0)] },
];
const markup = 20;
const subtotal = rooms.flatMap((r) => r.items).reduce((a, i) => a + i.qty * (i.labour + Math.round(i.material * (1 + markup / 100))), 0);
const vat = Math.round(subtotal * 0.2);
const address = 'Unit 4, Norwich Rd, Wymondham, NR18 0AB';
const quote: any = { id: 'clx7h2k8a91042', publicToken: 'demo', rooms, vatRate: 20, vat, subtotal, total: subtotal + vat, createdAt: new Date('2027-01-12T09:41:00Z'), validUntil: new Date('2027-02-11T00:00:00Z'), terms: '50% deposit to book. Balance on completion.', markup, status: 'sent', jobAddress: '14 Elm Road, Wymondham, NR18 0AB' };
const business: any = { businessName: 'Carter Electrical', materialsMarkup: markup, validityDays: 30, phone: '07700 900123', email: 'hello@carterelectrical.example', address, addressLine1: 'Unit 4, Norwich Rd', city: 'Wymondham', postcode: 'NR18 0AB', vatRegistered: true, vatEnabled: true, vatNo: 'GB 123 4567 89', defaultVatRate: 20, defaultTerms: '50% deposit to book. Balance on completion.', showLogo: false };
const client: any = { name: 'Sarah Mitchell', email: 'sarah@example.com', phone: '07700 900100', address: '14 Elm Road, Wymondham, NR18 0AB' };

// The accept page shows a shorter job (Tom Barker's kitchen, as on the app's home screen),
// so the Accept button is in view.
const kitchen = [{ name: 'Kitchen', items: [it('Replace consumer unit', 1, 28000, 19500), it('Install LED downlights', 8, 2500, 1400), it('Add double socket', 3, 4500, 1200)] }];
const tom: any = { ...quote, id: 'clx7h2k8a81038', rooms: kitchen, subtotal: 102660, vat: 20532, total: 123192, createdAt: new Date('2027-01-11T13:41:00Z'), validUntil: new Date('2027-02-10T00:00:00Z'), jobAddress: '3 Mill Lane, Dereham' };

async function main() {
  fs.writeFileSync(`${out}/quote.pdf`, await generateQuotePdf(quote, business, client));
  fs.writeFileSync(`${out}/accept.html`, renderQuote(tom, business, { ...client, name: 'Tom Barker' }, { showActions: true }));
  process.exit(0);
}
main();
