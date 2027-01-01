import numpy as np, wave, json
I=json.load(open('info.json'));SR=48000;DUR=I['DUR'];N=int(DUR*SR);TW=I['TW'];rng=np.random.default_rng(3)
buf=np.zeros(N)
def add(x,t,g=1):
    i=int(t*SR)
    if i<0 or i>=N:return
    x=x[:N-i]*g;buf[i:i+len(x)]+=x
def tt(d):return np.arange(int(d*SR))/SR
def smooth(n,k):return np.convolve(n,np.ones(k)/k,'same')
def chop(k):
    t=tt(.25);n=rng.standard_normal(len(t));crack=(n-smooth(n,12))*np.exp(-t/.010)
    thud=np.sin(2*np.pi*(95+k*2)*t)*np.exp(-t/.05);swish=smooth(n,40)*np.exp(-t/.05)*2
    return crack*.5+thud*.8+swish*.3
def mar(f,d=.5):
    t=tt(d);return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*4*t)*np.exp(-t/.05))*np.exp(-t/.18)*np.minimum(1,t/.003)
def tick(f,d=.06):
    t=tt(d);return np.sin(2*np.pi*f*t)*np.exp(-t/.012)
def whoosh(d,rev=False):
    t=tt(d);n=rng.standard_normal(len(t));y=smooth(n,30)*np.sin(np.pi*t/d)**2
    if rev:y=smooth(n,30)*(t/d)**2
    return y*3
def boom():
    t=tt(.8);return np.sin(2*np.pi*(70*np.exp(-t*3)+38)*t)*np.exp(-t/.25)
def ding(f):
    t=tt(1.0);return sum(a*np.sin(2*np.pi*f*r*t) for r,a in [(1,1),(2.76,.4),(5.4,.2)])*np.exp(-t/.35)*np.minimum(1,t/.002)
# teaser riser + snap
t=tt(.5);add(np.sin(2*np.pi*(300+1400*t)*t)*t/.5*.5,0,.25)
add(whoosh(.35),.4,.6);add(boom(),.5,.9);add(chop(0),.52,.5)
for q in I['st']:
    k=q['k'];tb=q['t']+.4*q['d']
    add(whoosh(max(.12,.4*q['d'])),q['t'],.3);add(chop(k),tb,.8)
    for j in range(3):add(tick(1400+k*60+j*300),tb+.05+j*.035,.18)
for m in I['ms']:
    add(ding(660*2**((m['k']%5)/5)),m['t'],.35);add(boom(),m['t'],.6 if m['k']==26 else .4)
    add(mar(523*(1+m['k']%3*.25),.6),m['t']+.08,.3)
pent=[0,2,4,7,9,12,14,16]
for i in range(int(3.2/.13)):
    n=pent[(i*3)%8];add(mar(392*2**(n/12),.45),TW+i*.13,.35);add(tick(900+n*40),TW+i*.13+.065,.1)
for i in range(int(3.4/.11)):
    n=pent[(i*5)%8]+5;add(mar(392*2**(n/12),.4),TW+3.2+i*.11,.3);add(tick(1100+n*40),TW+3.2+i*.11+.055,.1)
add(whoosh(.8),TW-.1,.8);add(whoosh(1.5),TW+6.8,.9)
add(mar(784,1.2),TW+8.2,.5);add(mar(1046,1.2),TW+8.35,.4)
t=tt(DUR);buf+=(np.sin(2*np.pi*98*t)+.5*np.sin(2*np.pi*147*t))*.05*np.minimum(1,t/2)*np.minimum(1,(DUR-t)/1.5)
buf=buf/np.abs(buf).max()*.9
buf[-SR//5:]*=np.linspace(1,0,SR//5)
w=wave.open('a.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((buf*32767).astype('<i2').tobytes());w.close()
