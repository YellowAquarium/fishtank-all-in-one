import json,os,urllib.request,numpy as np,io
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
os.makedirs('raw',exist_ok=True)
def f(k):
    p='raw/'+k.replace('/','_')
    if os.path.exists(p):return 0
    for _ in range(3):
        try:
            b=urllib.request.urlopen(urllib.request.Request(f'https://tiles.mapterhorn.com/12/{k}.webp',headers={'User-Agent':'Mozilla/5.0 metro-savefile-doctor'}),timeout=40).read();break
        except Exception as e:err=e
    else:return print(k,err) or 0
    a=np.asarray(Image.open(io.BytesIO(b)).convert('RGB'),dtype=np.float32);(a[...,0]*256+a[...,1]+a[...,2]/256-32768).astype('<f4').tofile(p);return len(b)
r=list(ThreadPoolExecutor(8).map(f,json.load(open('need.json'))));print('MB',sum(r)/1e6,'tiles',len(r))
