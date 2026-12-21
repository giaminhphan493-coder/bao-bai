(()=>{
const BASE="https://giaminhphan493-coder.github.io/bao-bai/music/";
const TET_DATES={2026:"2026-02-17",2027:"2027-02-06",2028:"2028-01-26"};
const GIO_TO={2026:"2026-04-26",2027:"2027-04-16"};
function holidayKey(){const d=new Date(Date.now()+7*3600e3),y=d.getUTCFullYear(),now=Date.UTC(y,d.getUTCMonth(),d.getUTCDate()),md=(d.getUTCMonth()+1)*100+d.getUTCDate();const dd=t=>t?(now-Date.parse(t+"T00:00:00Z"))/864e5:null;const a=dd(TET_DATES[y]);if(a!==null&&a>=-20&&a<=7)return"tet";const b=dd(GIO_TO[y]);if(b!==null&&b>=-3&&b<=1)return"gt";if(md===1222)return"dqn";if(md>=1220&&md<=1226)return"xmas";if(md>=1228||md<=102)return"nd";if(md>=304&&md<=309)return"pn83";if(md>=1017&&md<=1021)return"pn2010";if(md>=425&&md<=501)return"gpmn";if(md>=504&&md<=509)return"dbp";if(md>=828&&md<=903)return"qk";if(md>=904&&md<=906)return"kg";if(md>=528&&md<=602)return"tn";if(md>=1117&&md<=1121)return"gv";if(md>=724&&md<=730)return"tbls";return null}
const FILE={dqn:"22-12.mp3",tet:"tet.mp3",gt:"gio-to.mp3",xmas:"giang-sinh.mp3",nd:"1-1.mp3",pn83:"8-3.mp3",pn2010:"20-10.mp3",dbp:"7-5.mp3",kg:"khai-giang.mp3",tn:"1-6.mp3",gv:"20-11.mp3",tbls:"27-7.mp3"};
const MUSIC={};
for(const k in FILE)MUSIC[k]=[{f:FILE[k],v:.35,loop:true}];
MUSIC.gpmn=[{f:"30-4-ban-tin.mp3",v:.9,loop:false},{f:"30-4-nhu-co-bac.mp3",v:.35,loop:true,seq:true}];
MUSIC.qk=[{f:"2-9-tuyen-ngon.mp3",v:1,loop:false},{f:"2-9-nhac-nen.mp3",v:.25,loop:true}];
function waitTap(fn){const h=()=>{removeEventListener("pointerdown",h);fn()};addEventListener("pointerdown",h)}
function playMusic(list){const auds=[];
 const start=a=>{const p=a.play();if(p&&p.catch)p.catch(()=>waitTap(()=>a.play().catch(()=>{})))};
 list.forEach((t,k)=>{const a=new Audio(BASE+t.f);a.volume=t.v;a.loop=!!t.loop;a.preload="auto";a.addEventListener("error",()=>{});auds.push(a);
  if(t.seq){auds[k-1].addEventListener("ended",()=>start(a))}else start(a)})}
setTimeout(()=>{const k=holidayKey();if(k&&MUSIC[k])playMusic(MUSIC[k])},5000);
})();
