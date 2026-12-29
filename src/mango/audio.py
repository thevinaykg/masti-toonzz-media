import json,wave,numpy as np
SR=44100;tl=json.load(open('timeline.json'));DUR=16
rng=np.random.default_rng(3);N=SR*DUR;out=np.zeros(N)
def add(t,x,g=1.0):
    i=int(t*SR);
    if i<0 or i>=N:return
    x=x[:N-i];out[i:i+len(x)]+=x*g
def env(n,dec):return np.exp(-np.arange(n)/SR*dec)
def lp(x,k):
    c=np.cumsum(np.insert(x,0,0));return (c[k:]-c[:-k])/k
# music: pluck arpeggio
notes=[261.63,329.63,392.0,523.25,392.0,329.63]
chords=[[261.63,329.63,392.0],[220.0,261.63,329.63],[174.61,220.0,261.63],[196.0,246.94,293.66]]
bpm=104;beat=60/bpm
t=0;i=0
while t<DUR:
    f=chords[int(t/(beat*4))%4];nf=f[i%3]*(2 if (i//3)%2 else 1)
    n=int(0.5*SR);tt=np.arange(n)/SR
    x=(np.sin(2*np.pi*nf*tt)+.3*np.sin(4*np.pi*nf*tt))*env(n,6)
    add(t,x,0.10);t+=beat/2;i+=1
for k in range(4*4):
    f=chords[k%4];t=k*beat*4
    n=int(beat*4*SR);tt=np.arange(n)/SR
    x=sum(np.sin(2*np.pi*q*tt) for q in f)*np.minimum(1,tt*4)*np.minimum(1,(beat*4-tt)*4)
    add(t,x,0.035)
    add(t,np.sin(2*np.pi*f[0]/2*tt)*env(n,1.5),0.10)
# strikes
for s in tl['strikes']:
    n=int(.18*SR);tt=np.arange(n)/SR
    th=np.sin(2*np.pi*(150-90*tt/.18)*tt)*env(n,28)
    ns=lp(rng.standard_normal(n+20),6)[:n]*env(n,35)
    add(s,th*.9+ns*1.4,0.55)
    n2=int(.05*SR);add(s-0.03,lp(rng.standard_normal(n2+8),3)[:n2]*np.hanning(n2),0.25)
# riser
n=int(2.4*SR);tt=np.arange(n)/SR
ph=2*np.pi*np.cumsum(200+1400*(tt/2.4)**2)/SR
add(7.5,np.sin(ph)*(tt/2.4)**2,0.12)
# pop boom
n=int(1.2*SR);tt=np.arange(n)/SR
add(tl['T_POP'],np.sin(2*np.pi*(90-60*np.minimum(1,tt/.5))*tt)*env(n,4)+lp(rng.standard_normal(n+30),4)[:n]*env(n,6),0.9)
# landing clicks
for t in tl['tl']:
    f=rng.choice([1046.5,1318.5,1568,1760,2093])*rng.uniform(.98,1.02);n=int(.06*SR);tt=np.arange(n)/SR
    add(t,np.sin(2*np.pi*f*tt)*env(n,90)*.5+lp(rng.standard_normal(n+6),2)[:n]*env(n,120)*.8,rng.uniform(.04,.10))
# final ding
for k,f in enumerate([523.25,659.25,783.99,1046.5]):
    n=int(1.6*SR);tt=np.arange(n)/SR;add(12.0+k*.07,np.sin(2*np.pi*f*tt)*env(n,2.5),0.12)
out*=np.minimum(1,(DUR-np.arange(N)/SR)/0.6)
out=out/np.max(np.abs(out))*0.89
st=np.stack([out,out],1)
w=wave.open('audio.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((st*32767).astype('<i2').tobytes());w.close()
print('audio ok')
