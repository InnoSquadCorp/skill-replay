export const packets = [
  Uint8Array.of(239),
  Uint8Array.of(187),
  Uint8Array.from([191, ...new TextEncoder().encode(': connection\r\nid: replay-7\r\nevent: delta\r\ndata: Draft saved '), 226]),
  Uint8Array.of(156),
  Uint8Array.from([147, 13, 10, 13]),
  new TextEncoder().encode('\nevent: delta\rdata: Awaiting human approval\r\r'),
  new TextEncoder().encode('id\r\nevent: status\r\ndata: Approval pending\r\n\r\n'),
  new TextEncoder().encode('id: invalid\0resume\nretry: 1500\n'),
  new TextEncoder().encode('event: checkpoint\ndata\n\n'),
  new TextEncoder().encode('event: delta\ndata: The external action never fired\n'),
];
