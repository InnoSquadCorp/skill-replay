function encodeField(field) {
  return '"' + field.replaceAll('"', '""') + '"';
}

export function downloadOrders(orders) {
  const fields = [['Order', 'Customer', 'Amount'], ...orders];
  const csv = fields.map(row => row.map(encodeField).join(',')).join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'orders.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
