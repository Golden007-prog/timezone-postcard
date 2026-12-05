# Timezone Postcard

Give everyone at a meeting a readable local date, clock time and UTC offset. Compose a postcard in your browser, then copy its text into a message or send a link that recreates the same card.

[Compose a postcard](https://golden007-prog.github.io/timezone-postcard/) · [Add a city or example](CONTRIBUTING.md)

[![One book club meeting shown in Los Angeles, London, Kolkata and Tokyo, including the next-day date in Japan.](docs/preview.png)](https://golden007-prog.github.io/timezone-postcard/)

## Try the clock change

Select **Autumn clock change · first 01:30**, then select **Autumn clock change · second 01:30**. Both display 01:30 in New York on 3 November 2024. The first shows UTC−04:00 and the second UTC−05:00. Berlin moves one hour forward between those two instants.

The other examples include a four-city book club crossing midnight in Tokyo and a sketch exchange with Kathmandu’s 45-minute offset. Edit any sample into your own meeting.

## Compose and share

1. Enter a meeting title and the **UTC** date and time. The input always uses UTC, regardless of your device’s local zone.
2. Add up to eight destinations by city name or a recognized IANA zone such as `Pacific/Auckland`. Remove a destination using its chip.
3. **Copy postcard** exports text. **Copy share link** encodes the title, UTC instant and zone IDs after the URL’s `#`. Anyone with that link can read these details. The page does not create a hosted event. A recipient running a different version of the time zone database may see updated local times.

A fixed instant maps to one local reading in every zone. The tool always includes the offset, so two occurrences of a repeated wall-clock time remain distinguishable. Dates between 1900 and 2100 are supported at minute precision. Adjust the UTC instant if the intended meeting changes; future rule changes may alter its local display.

## Run locally

From the repository root, serve the files with Python 3 and open [localhost:8000](http://localhost:8000). The app uses local static files and the runtime’s built-in time zone data. A local checkout runs without an internet connection. To share a link with other people, use the public demo or your own reachable host.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Run the suite using Node.js 20+ with full ICU data. No package installation is required.

```sh
node --test
```

## Use the module

```js
import { postcardText, encodeCard, decodeCard } from "./postcard.mjs";

const event = {
  title: "Open studio",
  instant: "2024-06-17T18:30Z",
  zones: ["Asia/Kathmandu", "America/St_Johns"]
};
console.log(postcardText(event));
console.log(decodeCard(encodeCard(event)));
```

## Prior work and data

timeanddate’s Meeting Planner compares possible times across cities. Timezone Postcard focuses on the follow-up: an already chosen instant that travels as readable text or a self-contained link. IANA maintains the time zone rules provided by the browser or Node through `Intl.DateTimeFormat`. Zone support and historical precision depend on the installed runtime. [Meeting Planner](https://www.timeanddate.com/worldclock/meeting.html) · [IANA Time Zone Database](https://www.iana.org/time-zones)

[MIT license](LICENSE)
