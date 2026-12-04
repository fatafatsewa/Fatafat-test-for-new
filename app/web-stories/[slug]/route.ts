import {fixture,renderAmp,posterSvg,logoSvg} from "../../../lib/web-stories.mjs";
export const dynamic="force-dynamic";
export function GET(request:Request,{params}:{params:{slug:string}}){
 const slug=params.slug;
 const headers={"X-Robots-Tag":"noindex, nofollow","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
 if(slug==="poster.svg"||slug==="logo.svg")return new Response(slug==="poster.svg"?posterSvg:logoSvg,{headers:{...headers,"Content-Type":"image/svg+xml; charset=utf-8"}});
 if(slug!=="price-drop-demo"&&slug!=="price-hike-demo")return new Response("Not found",{status:404,headers});
 const result=fixture(slug==="price-hike-demo"?"hike":"drop");
 if(!result.story)return new Response("Fixture validation failed",{status:422,headers});
 const host=process.env.VERCEL_URL;
 const origin=host&&/^[a-z0-9-]+\.vercel\.app$/i.test(host)?"https://"+host:new URL(request.url).origin;
 return new Response(renderAmp(result.story,origin,slug),{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
}
