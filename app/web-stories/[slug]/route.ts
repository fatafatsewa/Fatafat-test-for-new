import {fixture,renderAmp,posterSvg,logoSvg,squareFixtures} from "../../../lib/web-stories.mjs";
export const dynamic="force-dynamic";
export function GET(request:Request,{params}:{params:{slug:string}}){
 const slug=params.slug;
 const headers={"X-Robots-Tag":"noindex, nofollow","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
 const images:Record<string,string>={"poster.svg":posterSvg,"logo.svg":logoSvg,"phone-square.svg":squareFixtures.phone,"laptop-square.svg":squareFixtures.laptop,"camera-square.svg":squareFixtures.camera};
 if(Object.prototype.hasOwnProperty.call(images,slug))return new Response(images[slug],{headers:{...headers,"Content-Type":"image/svg+xml; charset=utf-8"}});
 const variants:Record<string,{direction:string;category:string}>={"price-drop-demo":{direction:"drop",category:"smartphone"},"price-hike-demo":{direction:"hike",category:"smartphone"},"laptop-price-drop-demo":{direction:"drop",category:"laptop"},"camera-price-drop-demo":{direction:"drop",category:"camera"}};
 if(!Object.prototype.hasOwnProperty.call(variants,slug))return new Response("Not found",{status:404,headers});
 const config=variants[slug];
 const result=fixture(config.direction,config.category);
 if(!result.story)return new Response("Fixture validation failed",{status:422,headers});
 const host=process.env.VERCEL_URL;
 const origin=host&&/^[a-z0-9-]+\.vercel\.app$/i.test(host)?"https://"+host:new URL(request.url).origin;
 return new Response(renderAmp(result.story,origin,slug),{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
}
