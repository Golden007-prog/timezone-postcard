import {decodeCard,encodeCard,localTime,postcardText,validateCard} from "./postcard.mjs";
const $=id=>document.getElementById(id);
let catalog=[],examples=[],zones=[],validated=null;
const cityName=z=>catalog.find(c=>c.zone===z)?.name||z;
const message=t=>{$("message").textContent=t;};
function setCard(card) {
  const v=validateCard(card);
  $("title").value=v.title;$("instant").value=v.instant.slice(0,-1);zones=v.zones;render();
}
function render() {
  validated=null;$("manual").hidden=true;message("");
  $("selected").replaceChildren();$("stops").replaceChildren();
  for(const [i,z] of zones.entries()){
    const item=document.createElement("li"),remove=document.createElement("button");
    remove.type="button";remove.textContent=cityName(z)+" ×";remove.setAttribute("aria-label","Remove "+z);
    remove.onclick=()=>{zones.splice(i,1);render();$("city").focus();};
    item.append(remove);$("selected").append(item);
  }
  try {
    validated=validateCard({title:$("title").value,instant:$("instant").value+"Z",zones});
    $("card-title").textContent=validated.title;$("card-instant").textContent="UTC · "+validated.instant.replace("T"," ").replace("Z","");
    for(const z of zones){
      const t=localTime(validated.instant,z),row=document.createElement("div");row.className="stop";
      const city=document.createElement("strong"),clock=document.createElement("time"),date=document.createElement("small"),offset=document.createElement("small");
      city.textContent=cityName(z);clock.textContent=t.clock;clock.dateTime=validated.instant;
      date.textContent=t.weekday+" "+t.date;offset.textContent=t.offset;
      city.title=z;row.append(city,clock,date,offset);$("stops").append(row);
    }
  }catch(error){$("card-title").textContent="Your postcard";$("card-instant").textContent="";message(error.message);}
  $("copy").disabled=$("share").disabled=!validated;
}
function add() {
  const raw=$("city").value.trim(),match=catalog.find(c=>c.name.toLowerCase()===raw.toLowerCase()||c.zone.toLowerCase()===raw.toLowerCase());
  const candidate=[...zones,match?match.zone:raw];
  try{validateCard({title:"Destination check",instant:"2024-01-01T00:00Z",zones:candidate});zones=candidate;$("city").value="";render();}
  catch(error){message(error.message);}
}
async function copy(text,done){
  try{await navigator.clipboard.writeText(text);$("manual").hidden=true;message(done);}
  catch{$("manual").hidden=false;$("manual-text").value=text;$("manual-text").focus();$("manual-text").select();message("The text is selected below. Use your device’s copy command.");}
}
$("add").onclick=add;$("city").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();add();}};
$("title").oninput=$("instant").oninput=render;
$("copy").onclick=()=>{if(validated)copy(postcardText(validated),"Postcard copied.");};
$("share").onclick=()=>{if(validated){const link=new URL(location.href);link.hash=encodeCard(validated);copy(link.href,"Share link copied.");}};
$("examples").onchange=()=>{const example=examples.find(e=>e.id===$("examples").value);if(example)setCard(example);};
async function getData(path){const r=await fetch(path);if(!r.ok)throw Error();return r.json();}
const results=await Promise.allSettled([getData("./cities.json"),getData("./fixtures.json")]);
if(results[0].status==="fulfilled")catalog=results[0].value;
if(results[1].status==="fulfilled")examples=results[1].value;
for(const c of catalog){const option=new Option(c.zone,c.name);$("cities").append(option);}
for(const f of examples)$("examples").add(new Option(f.title,f.id));
const defaultCard=()=>({title:"Across the table",instant:new Date(Math.ceil((Date.now()+3600000)/1800000)*1800000).toISOString().slice(0,16)+"Z",zones:["America/New_York","Europe/London","Asia/Kolkata"]});
function openCard(){
  try{setCard(location.hash?decodeCard(location.hash):defaultCard());}
  catch(error){setCard(defaultCard());message(error.message+" Showing a fresh postcard.");}
}
openCard();window.addEventListener("hashchange",openCard);
