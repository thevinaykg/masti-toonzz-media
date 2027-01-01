import numpy as np, wave, json
SR=48000;DUR=24.0;N=int(DUR*SR);rng=np.random.default_rng(3)
T0,T1=.5,13.2;raw=[.62*np.exp(-k/8)+.17 for k in range(27)];sc=(T1-T0)/sum(raw)
st=[];t=T0
for d in raw: st.append((t,d*sc));t+=d*sc
buf=np.zeros(N)
def add(x,t,g=1):
    i=int(t*SR)
    if i<0 or i>=N:return
    x=x[:N-i]*g;buf[i:i+len(x)]+=x
def tt(d):return np.arange(int(d*SR))/SR
def hp(x,a=.97):
    y=np.zeros_like(x);p=0;q=0
    for i in range(len(x)):
        y[i]=a*(p+x[i]-q);p=y[i];q=x[i]
    return y
def chop(k):
    t=tt(.22);n=rng.standard_normal(len(t))
    crack=hp(n,.8)*np.exp(-t/.012)
    thud=np.sin(2*np.pi*(90+6*k/27*10)*t)*np.exp(-t/.05)
    return crack*.6+thud*.9
def mar(f,d=.5):
    t=tt(d);return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*4*t)*np.exp(-t/.05))*np.exp(-t/.18)*np.minimum(1,t/.003)
def tick(f):
    t=tt(.06);return np.sin(2*np.pi*f*t)*np.exp(-t/.012)
for k,(t,d) in enumerate(st):
    add(chop(k),t+d*.5,.8)
    # cube separation ticks
    for j in range(3): add(tick(1400+k*60+j*300),t+d*.6+j*.03,.18)
# ripple marimba, pentatonic
pent=[0,2,4,7,9,12,14,16]
for i in range(int((20.3-13.8)/.14)):
    t=13.8+i*.14;n=pent[(i*3)%8]+ (i//8)*0
    add(mar(392*2**(n/12),.45),t,.35)
    add(tick(900+n*40),t+.07,.1)
# sweep up at wave start, close whoosh
def whoosh(d,up=True):
    t=tt(d);n=rng.standard_normal(len(t));y=np.convolve(n,np.ones(24)/24,'same')*np.sin(np.pi*t/d)**2;return y
add(whoosh(.8),13.3,.9);add(whoosh(1.4),20.5,.9)
add(mar(784,1.2),22.0,.5);add(mar(1046,1.2),22.15,.4)
# simple bass pulse pad
t=tt(DUR);pad=(np.sin(2*np.pi*98*t)+.5*np.sin(2*np.pi*147*t))*.05*np.minimum(1,t/2)*np.minimum(1,(DUR-t)/1.5);buf+=pad
buf=buf/np.abs(buf).max()*.9
# fade
buf[:int(.005*SR)]*=np.linspace(0,1,int(.005*SR));buf[-SR//5:]*=np.linspace(1,0,SR//5)
w=wave.open('a.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((buf*32767).astype('<i2').tobytes());w.close()
