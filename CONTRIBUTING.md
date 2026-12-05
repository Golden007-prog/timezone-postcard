# Contribute a destination or a clock example

## Cities

Add an entry to [cities.json](cities.json) with a readable English `name` and an IANA `zone`. Check the spelling against the [IANA zone database](https://www.iana.org/time-zones). Choose a city and zone identifier that each appear once in the catalog. The tool also accepts recognized zone IDs typed directly into the destination field.

## Reproducible examples

Add a small historical case to [fixtures.json](fixtures.json). Include a unique hyphenated `id`, a concise `title`, an `instant` such as `2024-11-03T05:30Z`, an ordered `zones` array, and one expected triple per zone. A triple contains the local ISO date, 24-hour clock to the minute and UTC offset such as `["2024-11-03","01:30","UTC-04:00"]`. Zero offset is `UTC`. Include the chosen zones in the city catalog.

Check the instant independently before submitting. Historical cases are especially helpful around half-hour changes, repeated local dates or transitions that cross midnight. Run `node --test` on Node 20+ with full ICU data, then load the sample from the browser. In the pull request, explain the date or offset a reader might otherwise get wrong.
