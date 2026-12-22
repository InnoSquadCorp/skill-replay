# SSE replay A/B

Both agents receive the same offline app, decoder scaffold, prompts and local tools. The treatment adds a skill with a reusable implementation of the stated SSE contract. A separate verifier compares events and retries by the packet index that produced them. The app's fixtures are synthetic recorded bytes. Their browser output comes from the actual generated decoder files.

The test groups cover UTF-8 and the BOM, LF/CRLF/CR timing, comments and first-colon handling, empty and multiline data, event type reset, Last-Event-ID persistence and clearing, invalid ID bytes, retry syntax, EOF and partition changes. All expected event values are specified by the shared contract. The browser replay compares both captured app outputs and displays the independent test results.
