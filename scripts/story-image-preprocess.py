#!/usr/bin/env python3
"""Conservative offline image analysis and whitespace-only trimming.
Requires Pillow. Never overwrites catalog originals or removes backgrounds.
Only process trusted, authorized local image files, not arbitrary remote URLs."""
import argparse
import hashlib
import json
from pathlib import Path
import tempfile
from PIL import Image, ImageChops, ImageOps, ImageDraw

Image.MAX_IMAGE_PIXELS = 24_000_000
def analyze(source, output_dir):
    source=Path(source); out=Path(output_dir)
    if source.stat().st_size>20_000_000: raise ValueError("Image file too large")
    with Image.open(source) as raw:
        if raw.width*raw.height>24_000_000 or raw.width<1 or raw.height<1: raise ValueError("Invalid image dimensions")
        if getattr(raw,"n_frames",1)!=1: raise ValueError("Animated image requires separate review")
        im=ImageOps.exif_transpose(raw).convert("RGBA")
    w,h=im.size
    if w*h>24_000_000: raise ValueError("Image too large")
    alpha=im.getchannel("A")
    transparent=alpha.getextrema()[0]<255
    rgb=Image.new("RGB",im.size,"white");rgb.paste(im,mask=alpha)
    # Exact white margins only; never infer segmentation or remove near-white product pixels.
    diff=ImageChops.difference(rgb,Image.new("RGB",rgb.size,"white"))
    bbox=diff.getbbox()
    if transparent: bbox=alpha.getbbox()
    crop=(0,0,w,h); reason="original composition"
    if bbox and min(w,h)>=600:
        x0,y0,x1,y1=bbox
        # Preserve a substantial margin; skip uncertain tiny objects or near-full images.
        if (x1-x0)*(y1-y0)>=0.10*w*h:
            pad=max(8,round(0.04*max(w,h)))
            candidate=(max(0,x0-pad),max(0,y0-pad),min(w,x1+pad),min(h,y1+pad))
            area=(candidate[2]-candidate[0])*(candidate[3]-candidate[1])
            if area<=0.85*w*h:
                crop=candidate;reason="conservative whitespace trim"
    derivative=im.crop(crop)
    derivative.thumbnail((1600,1600),Image.Resampling.LANCZOS)
    fingerprint=hashlib.sha256(source.read_bytes()+b"story-visual-v1").hexdigest()
    out.mkdir(parents=True,exist_ok=True)
    target=out/(fingerprint+".webp")
    if target.resolve()==source.resolve():raise ValueError("Original must not be overwritten")
    if not target.exists():
        with tempfile.NamedTemporaryFile(dir=out,suffix=".webp",delete=False) as f: tmp=Path(f.name)
        try:
            derivative.save(tmp,format="WEBP",lossless=True,method=4)
            tmp.replace(target)
        finally:
            tmp.unlink(missing_ok=True)
    return {"original_width":w,"original_height":h,"image_width":derivative.width,"image_height":derivative.height,"image_transparency_verified":transparent,"bounding_box":bbox,"crop":crop,"reason":reason,"derivative":target.name,"source_hash":fingerprint,"needs_image_review":min(w,h)<600 or not bbox,"background_removal_performed":False}
def selftest():
    with tempfile.TemporaryDirectory() as d:
        p=Path(d); im=Image.new("RGB",(1000,1000),"white");ImageDraw.Draw(im).rectangle((280,150,720,850),fill="#123456"); src=p/"phone.png";im.save(src)
        old=src.read_bytes();m=analyze(src,p/"out");assert m["reason"]=="conservative whitespace trim";assert m["image_width"]<1000;assert src.read_bytes()==old
        assert analyze(src,p/"out")["derivative"]==m["derivative"]
        blank=p/"blank.png";Image.new("RGB",(700,700),"white").save(blank);assert analyze(blank,p/"out")["needs_image_review"]
        full=p/"full.png";Image.new("RGB",(700,700),"#123456").save(full);assert analyze(full,p/"out")["reason"]=="original composition"
        small=p/"small.png";Image.new("RGB",(200,200),"#123456").save(small);assert analyze(small,p/"out")["needs_image_review"]
    print("Image analysis: whitespace trim, original preservation, cache key, blank and small image tests passed.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--self-test",action="store_true");p.add_argument("--source");p.add_argument("--output-dir");a=p.parse_args()
    if a.self_test:selftest()
    elif a.source and a.output_dir:print(json.dumps(analyze(a.source,a.output_dir),indent=2))
    else:p.error("Supply --source and --output-dir or --self-test")
