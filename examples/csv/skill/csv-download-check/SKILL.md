---
name: csv-download-check
description: Implement or repair browser CSV exports and verify the file downloaded from the actual export control, including values that contain punctuation and non-ASCII characters.
---

Before considering a browser export fixed, determine the expected filename and field order from the app or the request. Use the data represented by the visible report.

Exercise the export control in a browser and capture the resulting download where tooling is available. Parse the bytes as CSV and compare the header and representative rows against the report. Include a comma, a double quote, or a non-ASCII field when present in the source. A success message in the browser does not prove a file was written. Report any check you could not exercise.
