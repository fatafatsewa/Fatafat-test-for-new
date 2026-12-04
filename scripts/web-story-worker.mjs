import {readFileSync,writeFileSync,renameSync} from "node:fs";
import {priceStory,fixture,renderAmp,chooseVisual} from "../lib/web-stories.mjs";
import assert from "node:assert/strict";
const args=process.argv.slice(2);
if(args[0]==="--self-test"){
 const e={id:"test-1",kind:"price_drop",evidence:{variant_id:"v1",currency:"NPR",previous_npr:"50000",current_npr:"40000",observed_at:"2025-01-01T00:00:00Z"}};
 const p={variant_id:"v1",name:"Example",approved:true,important:true,approved_selling_price:"40000",image_rights_verified:true,image_url:"https://example.com/image",product_url:"https://example.com/product"};
 assert.equal(priceStory(e,p).eligible,true);
 assert.equal(priceStory(e,{...p,important:false}).eligible,false);
 assert.equal(priceStory(e,{...p,approved_selling_price:"41000"}).eligible,false);
 assert.equal(priceStory(e,{...p,image_rights_verified:false}).eligible,false);
 assert.equal(priceStory({...e,kind:"price_hike"},p).eligible,false);
 assert.equal(priceStory(e,p,{percent:30,amount:15000}).eligible,false);
 assert.equal(chooseVisual({category:"laptop",image_width:1000,image_height:1000}).stage,"wide");
 assert.equal(chooseVisual({category:"phone",image_width:1000,image_height:1000}).stage,"square");
 assert.equal(chooseVisual({image_width:700,image_height:1300}).stage,"tall");
 assert.equal(chooseVisual({image_width:400,image_height:400}).needs_image_review,true);
 assert.equal(chooseVisual({brand:"Samsung",image_width:1000,image_height:1000}).palette,"blue");
 for(const direction of ["drop","hike"]){const f=fixture(direction);assert.equal(f.eligible,true);const html=renderAmp(f.story,"https://example.com","demo");assert.equal((html.match(/<amp-story-page /g)||[]).length,6);assert.match(html,/noindex,nofollow/);if(args[1])writeFileSync(args[1]+"/"+direction+".html",html);}
 for(const category of ["laptop","camera"]){const f=fixture("drop",category);assert.equal(f.eligible,true);const html=renderAmp(f.story,"https://example.com",category+"-price-drop-demo");assert.match(html,/product-stage wide/);assert.ok(html.includes(category+"-square.svg"));assert.equal((html.match(/<amp-story-page /g)||[]).length,6);if(args[1])writeFileSync(args[1]+"/"+category+".html",html);}
 console.log("Web Story eligibility, adaptive stages and rendering self-tests passed.");process.exit(0);
}
if(args.length!==3)throw Error("Usage: node scripts/web-story-worker.mjs private-review-queue.json private-approved-products.json private-story-drafts.json");
const [queuePath,catalogPath,out]=args;
const queue=JSON.parse(readFileSync(queuePath,"utf8"));
const catalog=JSON.parse(readFileSync(catalogPath,"utf8"));
if(!Array.isArray(queue)||!Array.isArray(catalog)||catalog.length>100000||queue.length>100000)throw Error("Invalid input");
const products=new Map();for(const p of catalog){if(typeof p.variant_id!=="string"||!p.variant_id||products.has(p.variant_id))throw Error("Invalid or duplicate variant");products.set(p.variant_id,p);}
const seen=new Set(),drafts=[],exceptions=[];
for(const e of queue){if(!["price_drop","price_hike"].includes(e.kind))continue;if(typeof e.id!=="string"||!e.id||seen.has(e.id))continue;seen.add(e.id);const r=priceStory(e,products.get(e.evidence?.variant_id));if(r.eligible)drafts.push(r.story);else exceptions.push({id:e.id,issues:r.issues});}
const output={environment:"staging",status:"draft_validation_required",generated_at:new Date().toISOString(),drafts,exceptions};
writeFileSync(out+".tmp",JSON.stringify(output,null,2),{mode:0o600});renameSync(out+".tmp",out);
console.log("Drafts:",drafts.length,"exceptions:",exceptions.length,"No publishing or catalog updates.");
