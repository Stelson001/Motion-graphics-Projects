# composite the crypto home into the phone she holds; fingers stay in front
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np,os,sys
# python3 tools/composite_held_phone.py <kit folder>
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/')
im=Image.open(sys.argv[1]+'/4_human_stills/adaeze_holding_phone_blank_screen.jpg').convert('RGB')
k=1.288; q=[(716,876),(893,874),(883.5,1284),(694,1276)]; q=[(a*k,b*k) for a,b in q]
S=3; x0,y0,x1,y1=880,1110,1170,1670
W,H=(x1-x0)*S,(y1-y0)*S; dst=[((a-x0)*S,(b-y0)*S) for a,b in q]
ui=Image.open(D+'ui/crypto.png').convert('RGB'); m=Image.new('L',ui.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,ui.width-1,ui.height-1),190,fill=255)
src=[(0,0),(ui.width,0),(ui.width,ui.height),(0,ui.height)]
A=[];B=[]
for (X,Y),(u,v) in zip(dst,src): A+= [[X,Y,1,0,0,0,-u*X,-u*Y],[0,0,0,X,Y,1,-v*X,-v*Y]]; B+=[u,v]
c=np.linalg.solve(np.array(A,float),np.array(B,float))
ui=ui.filter(ImageFilter.GaussianBlur(1.2))
wu=ui.transform((W,H),Image.PERSPECTIVE,c,Image.BICUBIC); wm=m.transform((W,H),Image.PERSPECTIVE,c,Image.BICUBIC)
crop=im.crop((x0,y0,x1,y1)); a=np.asarray(crop).astype(int); skin=((a[...,0]-a[...,2])>14)
sk=Image.fromarray((skin*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.9))
mask=ImageChops.multiply(wm.resize(crop.size,Image.LANCZOS),ImageChops.invert(sk))
u=np.asarray(wu.resize(crop.size,Image.LANCZOS)).astype(float); g=np.linspace(0,1,crop.width)[None,:,None]
u=np.clip(u*.97+10+14*np.clip(1-abs(g-.25)*3,0,1),0,255).astype('uint8')
out=crop.copy(); out.paste(Image.fromarray(u),(0,0),mask); im.paste(out,(x0,y0)); im.save(D+'photo/hold.jpg',quality=95)
