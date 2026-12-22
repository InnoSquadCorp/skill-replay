export function createDecoder({ onEvent, onRetry }) {
  const decoder = new TextDecoder('utf-8');
  let line = '';
  let skipLf = false;
  let type = '';
  let lastEventId = '';
  let data = [];

  function processLine() {
    const valueLine = line;
    line = '';
    if (valueLine === '') {
      const event = data.length ? { type: type || 'message', data: data.join('\n'), lastEventId } : null;
      data = [];
      type = '';
      if (event) onEvent(event);
      return;
    }
    if (valueLine.startsWith(':')) return;
    const separator = valueLine.indexOf(':');
    const field = separator < 0 ? valueLine : valueLine.slice(0, separator);
    let value = separator < 0 ? '' : valueLine.slice(separator + 1);
    if (value.startsWith(' ')) value = value.slice(1);
    switch (field) {
      case 'data': data.push(value); break;
      case 'event': type = value; break;
      case 'id':
        if (!value.includes('\0')) lastEventId = value;
        break;
      case 'retry':
        if (/^[0-9]+$/.test(value)) onRetry?.(value);
        break;
    }
  }

  function consume(text) {
    for (const char of text) {
      if (skipLf) {
        skipLf = false;
        if (char === '\n') continue;
      }
      if (char === '\r' || char === '\n') {
        skipLf = char === '\r';
        processLine();
      } else {
        line += char;
      }
    }
  }

  return {
    push(bytes) { consume(decoder.decode(bytes, { stream: true })); },
    end() {
      consume(decoder.decode());
      line = '';
      data = [];
      type = '';
    },
  };
}
