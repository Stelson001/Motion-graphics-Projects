import sys,glob,os
from PIL import Image,ImageDraw,ImageFont
d,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3])
fs=sorted(glob.glob(d+'/f_*.jpg'),key=lambda p:float(os.path.basename(p)[2:-4]))
ims=[Image.open(f) for f in fs]; w,h=ims[0].size
rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(cols*(w+6),rows*(h+6)),'#333')
fnt=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf',max(12,w//14))
for i,(im,f) in enumerate(zip(ims,fs)):
  x,y=(i%cols)*(w+6),(i//cols)*(h+6); S.paste(im,(x,y)); ImageDraw.Draw(S).text((x+6,y+4),os.path.basename(f)[2:-4]+'s',fill='red',font=fnt)
S.save(out)
