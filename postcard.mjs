const pattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/;
export function parseInstant(input) {
  if (typeof input !== "string" || !pattern.test(input)) throw Error("Enter a UTC date and time, to the minute.");
  if (input < "1900" || input >= "2101") throw Error("Choose a date from 1900 through 2100.");
  const time = new Date(input);
  if (!Number.isFinite(time.valueOf()) || time.toISOString().slice(0,16)+"Z" !== input) throw Error("Choose a valid calendar date and time.");
  return time;
}
function validZone(zone) {
  if (typeof zone !== "string" || zone.length > 70 || !/^(UTC|[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+)+)$/.test(zone)) throw Error("Enter an IANA zone such as Asia/Kolkata or UTC.");
  try { return new Intl.DateTimeFormat("en",{timeZone:zone}).resolvedOptions().timeZone; }
  catch { throw Error("This device does not recognize the time zone "+zone+"."); }
}
export function validateCard(card) {
  if (!card || typeof card.title !== "string") throw Error("Give your meeting a title.");
  const title = card.title.trim();
  if(!title || title.length>80 || /[\u0000-\u001f\u007f\u2028\u2029]/.test(title)) throw Error("Use a single-line meeting title of 1 to 80 characters.");
  parseInstant(card.instant);
  if(!Array.isArray(card.zones)||!card.zones.length||card.zones.length>8) throw Error("Choose one to eight time zones.");
  const seen = new Set();
  for(const zone of card.zones) {
    const canonical=validZone(zone);
    if(seen.has(canonical)) throw Error("Each time zone can appear once.");
    seen.add(canonical);
  }
  return {title,instant:card.instant,zones:[...card.zones]};
}
export function localTime(instant,zone) {
  const time = parseInstant(instant);
  validZone(zone);
  const parts = new Intl.DateTimeFormat("en-GB",{
    calendar:"gregory",numberingSystem:"latn",timeZone:zone,
    year:"numeric",month:"2-digit",day:"2-digit",
    hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"
  }).formatToParts(time);
  const p=Object.fromEntries(parts.map(v=>[v.type,v.value]));
  // Interpret the projected wall clock as UTC to measure its signed displacement.
  const civil=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);
  const seconds=(civil-time.getTime())/1000;
  const magnitude=Math.abs(seconds);
  const digits=value=>String(value).padStart(2,"0");
  let offset="UTC";
  if (seconds!==0) {
    offset+=(seconds<0?"-":"+")+digits(Math.floor(magnitude/3600))+":"+digits(Math.floor(magnitude/60)%60);
    if (magnitude%60) offset+=":"+digits(magnitude%60);
  }
  const weekday=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][new Date(civil).getUTCDay()];
  return {zone,date:p.year+"-"+p.month+"-"+p.day,weekday,clock:p.hour+":"+p.minute,offset};
}
export function postcardText(input) {
  const card=validateCard(input);
  const lines=card.zones.map(zone=>{
    const t=localTime(card.instant,zone);
    return zone+" — "+t.weekday+" "+t.date+", "+t.clock+" ("+t.offset+")";
  });
  return [card.title,"UTC instant: "+card.instant,"",...lines].join("\n");
}
export function encodeCard(input) {
  const card=validateCard(input);
  const p=new URLSearchParams({v:"1",title:card.title,at:card.instant});
  for(const z of card.zones)p.append("z",z);
  return "#"+p.toString();
}
export function decodeCard(hash) {
  if(typeof hash !== "string" || hash.length>4000) throw Error("This postcard link is too long.");
  const p=new URLSearchParams(hash.replace(/^#/,""));
  if(p.getAll("v").length!==1||p.get("v")!=="1"||p.getAll("title").length!==1||p.getAll("at").length!==1) throw Error("This postcard link has an unsupported or incomplete format.");
  return validateCard({title:p.get("title"),instant:p.get("at"),zones:p.getAll("z")});
}
