import { downloadOrders } from './export.mjs';

const orders = [
  ['ORD-104', 'Paper, Inc.', '48.50'],
  ['ORD-105', 'Studio "North"', '23.00'],
  ['ORD-106', 'Lumière', '104.20'],
];

const body = document.querySelector('tbody');
for (const [id, customer, amount] of orders) {
  const row = body.insertRow();
  for (const value of [id, customer, '$' + amount]) row.insertCell().textContent = value;
}

document.querySelector('[data-testid="export-csv"]').addEventListener('click', () => {
  downloadOrders(orders);
  document.querySelector('[role="status"]').textContent = 'Report exported';
});
