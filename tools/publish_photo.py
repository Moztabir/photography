"""Create a watermarked web copy. Never use the original as output. Requires Pillow."""
import argparse
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFont
from xml.sax.saxutils import escape

def publish(source, target, owner="Moztabir Islam", font_path="DejaVuSans.ttf", max_edge=1400):
    source, target = Path(source), Path(target)
    if source.resolve() == target.resolve():
        raise ValueError("Output must be different from original")
    if target.suffix.lower() != ".webp":
        raise ValueError("Output must have a .webp extension")
    with Image.open(source) as original:
        im = ImageOps.exif_transpose(original).convert("RGB")
        # Preserve the appearance of tagged images by converting to sRGB.
        if original.info.get("icc_profile"):
            try:
                from PIL import ImageCms
                from io import BytesIO
                im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(BytesIO(original.info["icc_profile"])), ImageCms.createProfile("sRGB"), outputMode="RGB")
            except (OSError, ValueError, ImageCms.PyCMSError):
                pass
        im.thumbnail((max_edge,max_edge), Image.Resampling.LANCZOS)
    w,h=im.size
    overlay=Image.new("RGBA",im.size)
    draw=ImageDraw.Draw(overlay)
    font=ImageFont.truetype(font_path,max(13,round(max(w,h)*.017)))
    text="© "+owner
    box=draw.textbbox((0,0),text,font=font,stroke_width=1)
    margin=max(13,round(min(w,h)*.032))
    th=box[3]-box[1]; tw=box[2]-box[0]
    size=max(30,round(max(w,h)*.039)); gap=max(7,size//5)
    x=w-margin-tw-size-gap; y=h-margin-max(th,size)
    # Approved open-frame MI monogram, drawn in the same proportions as the SVG.
    def point(a,b): return (round(x+a/180*size),round(y+b/180*size))
    for path in [[(37,23),(143,23)],[(90,23),(90,157)],[(37,157),(143,157)],[(37,130),(37,50),(90,103),(143,50),(143,130)]]:
        pts=[point(*q) for q in path]
        draw.line(pts,fill=(0,0,0,180),width=max(3,round(size*.055)))
        draw.line(pts,fill=(255,255,255,220),width=max(1,round(size*.026)))
    draw.text((x+size+gap,y+(size-th)//2-box[1]),text,font=font,fill=(255,255,255,205),stroke_width=1,stroke_fill=(0,0,0,185))
    im=Image.alpha_composite(im.convert("RGBA"),overlay).convert("RGB")
    rights=escape("© "+owner+". All rights reserved.")
    xmp=(f'<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" xmpRights:Marked="True"><dc:creator><rdf:Seq><rdf:li>{escape(owner)}</rdf:li></rdf:Seq></dc:creator><dc:rights><rdf:Alt><rdf:li xml:lang="x-default">{rights}</rdf:li></rdf:Alt></dc:rights></rdf:Description></rdf:RDF></x:xmpmeta>').encode()
    target.parent.mkdir(parents=True,exist_ok=True)
    im.save(target,"WEBP",quality=88,method=6,xmp=xmp)
    return im.size

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("source"); p.add_argument("target"); p.add_argument("--owner",default="Moztabir Islam"); p.add_argument("--font",default="DejaVuSans.ttf"); p.add_argument("--max-edge",type=int,default=1400)
    a=p.parse_args(); print(publish(a.source,a.target,a.owner,a.font,a.max_edge))
