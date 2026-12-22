from PIL import Image,ImageFilter
import glob,os,sys
# python3 tools/upscale_screens.py <kit folder>   run after screens.mjs: doubles the UI size and copies stills and logo
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/')
for f in glob.glob(D+'ui/*.png'):
    im=Image.open(f).convert('RGB')
    if im.width==720: im.resize((1440,3224),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2,90,2)).save(f)
K=os.path.join(sys.argv[1],'')
for n in ['bedroom','cafe','office']: Image.open(K+f'4_human_stills/adaeze_{n}.jpg').convert('RGB').save(D+f'photo/{n}.jpg',quality=94)
Image.open(K+'3_brand/lazervault_logo.png').crop((29,33,1251,1220)).save(D+'brand/logo.png')
