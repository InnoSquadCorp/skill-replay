# Decoder contract

Export createDecoder({ onEvent, onRetry }). Return push(Uint8Array) and end() methods. They are synchronous. Each callback fires before the push that completes its line or event returns. Preserve byte and line state across pushes, including empty pushes. Each decoder instance is independent.

Parse the UTF-8 Server-Sent Events wire format. Strip one BOM only at stream start. Accept LF, CR and CRLF line endings. CRLF split across pushes is one ending. A CR alone completes a line immediately. An empty line closes an event block. At EOF discard a block still missing its terminating empty line.

Ignore comment lines that start with a colon. Split fields at the first colon and remove at most one following ASCII space. A field without a colon has an empty value. Ignore unrecognized fields. Field names are case-sensitive.

Append a line for every data field. Dispatch only if the block has at least one data field, joining the lines with LF. An explicit empty data field still dispatches. Pass { type, data, lastEventId } to onEvent. type is the last event field or message when empty. Reset the type and data after each blank line, including blocks with no data. Persist the latest id across blocks, clear it on an empty id, and ignore id values containing NUL.

For each retry field consisting solely of ASCII digits, pass its original digit string to onRetry immediately. Ignore other retry values. This inspector exposes the wire value and never reconnects.

Decode incrementally. Do not wait for end() to deliver a completed event.
