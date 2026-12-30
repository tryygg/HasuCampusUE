"""Compile the project's local foley and ambience (no playlist/music) for the UE mixer."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import array, base64, json, struct, subprocess

folder=Path(__file__).resolve().parents[1]/'Content/WalkUI'
raw=(folder/'foley.js').read_text('utf-8-sig').split('=',1)[1]
source=json.JSONDecoder().raw_decode(raw)[0]
clips=['wind','shower','drips','bushwarbler','semi','suzumushi','shallows','stream','transit','shop']
breath={
    'kaho':['kaho0473','kaho0160'], 'ginko':['ginko0440','ginko0460'],
    'izumi':['izumi0016'], 'ceras':['ceras0675'], 'megumi':['megumi1318'],
    'sayaka':['sayaka0079','sayaka0498'], 'rurino':['rurino0853'], 'hime':['hime0709']
}
sources=[[key] for key in clips]+[['tile'+str(k+i)] for k in (40,48,56,64,227) for i in range(5)]
sources.extend([['tile'+name for name in batch] for batch in breath.values()])
def convert(batch):
    samples=array.array('h')
    for key in batch:
        data=base64.b64decode(source[key],validate=True)
        cmd=['ffmpeg','-loglevel','error','-nostdin','-threads','1','-i','pipe:0',
             '-vn','-ac','1','-ar','24000','-f','s16le','pipe:1']
        block=array.array('h')
        block.frombytes(subprocess.run(cmd,input=data,capture_output=True,check=True,
                           creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0)).stdout)
        assert 128<len(block)<24000*60,key
        edge=min(288,len(block)//6)
        for i in range(edge):
            block[i]=int(block[i]*i/edge)
            block[-i-1]=int(block[-i-1]*i/edge)
        samples.extend(block)
    return struct.pack('<I',len(samples))+samples.tobytes()

with ThreadPoolExecutor(max_workers=4) as pool:
    bank=b'KAGA'+struct.pack('<II',len(sources),24000)+b''.join(pool.map(convert,sources))
out=folder/'NativeAtlas/foley.bank'
out.write_bytes(bank)
print(out,len(sources),len(bank))
