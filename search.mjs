const METRO={TYO:"NRT,HND",OSA:"KIX,ITM",SEL:"ICN,GMP",BJS:"PEK,PKX",SHA:"PVG,SHA",LON:"LHR,LGW,STN",PAR:"CDG,ORY",ROM:"FCO,CIA",MIL:"MXP,LIN",MOW:"SVO,DME,VKO",NYC:"JFK,EWR,LGA",CHI:"ORD,MDW",YTO:"YYZ,YTZ"};
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{"content-type":"application/json"}});
async function serp(params){
  const u=new URL("https://serpapi.com/search.json");
  Object.entries({...params,currency:"VND",hl:"vi",gl:"vn",api_key:process.env.SERPAPI_KEY}).forEach(([k,v])=>u.searchParams.set(k,v));
  const r=await fetch(u),d=await r.json();
  if(d.error&&!/returned any results|hasn't returned/i.test(d.error))throw new Error(d.error);
  return d;
}
async function flights(from,to,date,adults){
  const d=await serp({engine:"google_flights",type:2,departure_id:from,arrival_id:to,outbound_date:date,adults,sort_by:2});
  return [...(d.best_flights||[]),...(d.other_flights||[])].filter(x=>x.price).map(x=>({
    price:x.price,stops:x.flights.length-1,airline:x.flights[0].airline,number:x.flights[0].flight_number,
    depart:x.flights[0].departure_airport.time,arrive:x.flights.at(-1).arrival_airport.time
  })).sort((a,b)=>a.price-b.price);
}
async function hotels(q,checkIn,checkOut,adults,homestay){
  const d=await serp({engine:"google_hotels",q,check_in_date:checkIn,check_out_date:checkOut,adults,sort_by:3,...(homestay?{vacation_rentals:"true"}:{})});
  return (d.properties||[]).map(h=>({name:h.name,price:h.total_rate?.extracted_lowest,rating:h.overall_rating,link:h.link}))
    .filter(h=>h.price).sort((a,b)=>a.price-b.price).slice(0,15);
}
export default async req=>{
  if(!process.env.SERPAPI_KEY)return json({error:"Chưa có biến SERPAPI_KEY trên Netlify."},500);
  const p=new URL(req.url).searchParams;
  const from=p.get("from")||"",to=p.get("to")||"",city=(p.get("city")||"").slice(0,60),a=p.get("a")||"",b=p.get("b")||"",out=p.get("out")||"",adults=+p.get("p");
  const day=/^\d{4}-\d{2}-\d{2}$/;
  if(!/^[A-Z]{3}$/.test(from)||from===to||!/^[A-Z]{3}$/.test(to)||!city||!day.test(a)||!day.test(out)||(b&&!day.test(b))||!(adults>=1&&adults<=9))return json({error:"Thông tin tìm kiếm không hợp lệ."},400);
  const code=METRO[to]||to;
  const jobs=[flights(from,code,a,adults),b?flights(code,from,b,adults):Promise.resolve([]),hotels(city,a,out,adults,p.get("home")==="1")];
  const [go,back,stay]=(await Promise.allSettled(jobs)).map(r=>r.status==="fulfilled"?{list:r.value}:{list:[],error:r.reason.message});
  return json({go,back,stay});
};
