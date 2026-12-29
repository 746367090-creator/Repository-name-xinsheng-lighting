import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
import {clientIp} from "@/lib/inquiry-guard";

// Lightweight in-memory throttle so /api/search-queries cannot be used to flood
// the search log table. Serverless instances do not share this map, which is
// sufficient for abuse reduction without adding external dependencies.
const recentHits = new Map<string, number[]>();
function isFlooding(ip:string){
  const now=Date.now();
  const hits=(recentHits.get(ip)||[]).filter(t=>now-t<60_000);
  if(hits.length>=10)return true;
  hits.push(now);
  recentHits.set(ip,hits);
  if(recentHits.size>2000){
    for(const[key,times]of recentHits)if(times.every(t=>now-t>60_000))recentHits.delete(key);
  }
  return false;
}

export async function POST(request:Request){
  try{
    if(isFlooding(clientIp(request)))return NextResponse.json({ok:false},{status:429});
    const body=await request.json();
    const query=String(body?.query||"").trim().replace(/\s+/g," ").slice(0,120);
    if(query.length<2)return NextResponse.json({ok:false},{status:400});
    const resultCount=Number.isFinite(Number(body?.result_count))?Math.max(0,Math.trunc(Number(body.result_count))):null;
    const client=createClient();
    if(!client)return NextResponse.json({ok:false},{status:503});
    const {error}=await client.from("search_queries").insert({query,result_count:resultCount});
    if(error)return NextResponse.json({ok:false},{status:502});
    return NextResponse.json({ok:true});
  }catch{
    return NextResponse.json({ok:false},{status:400});
  }
}
