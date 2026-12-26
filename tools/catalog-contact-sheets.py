from pathlib import Path
from PIL import Image,ImageDraw
import json,sys
ROOT=Path(__file__).resolve().parents[1]
ids=[e['id'] for e in json.load(open(sys.argv[1]))]
out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp')
for i in range(0,len(ids),20):
 batch=ids[i:i+20];canvas=Image.new('RGB',(960,len(batch)*98),'#202020');draw=ImageDraw.Draw(canvas)
 for row,id in enumerate(batch):
  atlas=Image.open(ROOT/'previews'/f'{id}-loop.webp').convert('RGB');w,h=atlas.width//4,atlas.height//4
  y=row*98
  for col,j in enumerate([0,5,10,15]):
   x=j%4*w;yy=j//4*h
   frame=atlas.crop((x,yy,x+w,yy+h));frame.thumbnail((120,90));canvas.paste(frame,(col*120,y))
  poster=Image.open(ROOT/'previews'/f'{id}-anatomy.webp').convert('RGB');poster.thumbnail((120,90));canvas.paste(poster,(480,y))
  draw.text((610,y+30),id,fill='white')
 canvas.save(out/f'gym-catalog-sheet-{i//20+1}.png')
