import numpy as np
from scipy import signal
from scipy.io.wavfile import write
R=48000;T=24
rng=np.random.default_rng(42)
stems=np.zeros((4,R*T,2))
pi=np.pi
def tline(l):return np.arange(int(R*l))/R
def smooth(x):return np.clip(x,0,1)
def put(at,x,g,pan=0,bus=0):
 i=round(R*at);n=min(len(x),T*R-i)
 if n<1:return
 stems[bus,i:i+n]+=x[:n,None]*g*np.array([np.sqrt(1-pan),np.sqrt(1+pan)])
def hz(n):return 440*2**((n-69)/12)
def bp(n,l,h):
 return signal.sosfilt(signal.butter(2,[l,h],fs=R,btype='band',output='sos'),rng.normal(size=n))
def note(s,n,l,g,kind='lead',pan=0):
 f=hz(n);tail={'pad':.25,'bell':.38,'bass':.032,'arp':.085}.get(kind,.085)
 t=tline(l+tail);a=t*f*2*pi
 if kind=='lead':
  a+=.115*np.sin(t*35)*smooth((t-.05)/.12)+.035*f*np.minimum(t,.02)
  x=sum(np.sin(a*i)/i**1.25 for i in [1,2,3,5,7,9,11])*.65 + .22*np.sin(a*.501)+.28*np.sin(a*1.004)
  x*=smooth(t/.009)*(.68+.32*np.exp(-12*t))*smooth((l+tail-t)/tail)**2
 elif kind=='bell':
  x=(np.sin(a+.55*np.sin(3*a)*np.exp(-15*t))+.37*np.sin(2.004*a)+.11*np.sin(4.01*a))*smooth(t/.002)*np.exp(-5*t)
 elif kind=='bass':
  x=np.tanh(1.45*np.sin(a)+.33*np.sin(2*a)+.23*np.sin(3*a)+.12*np.sin(4*a)+.13*np.sin(6*a)*np.exp(-8*t))
  x*=smooth(t/.004)*(.8+.2*np.exp(-18*t))
 elif kind=='arp':
  x=sum(np.sin(a*i)/i for i in (1,3,5,7))*.83*np.exp(-10*t)*smooth(t/.002)
 elif kind=='pad':
  x=sum(np.sin(a*i+np.sin(2*pi*t*4.2)*.08)/i**1.15 for i in range(1,9))*smooth(t/.095)*(.86+.14*np.sin(t*10))
 put(s,x*smooth((l+tail-t)/tail),g,pan,1 if kind=='bass' else 0)
def kick(s,v=1):
 t=tline(.4);a=2*pi*(48*t+105*.033*(1-np.exp(-t/.033))+43*.006*(1-np.exp(-t/.006)))
 x=np.tanh(1.7*np.sin(a))*np.exp(-12*t)+.64*bp(len(t),2200,6400)*np.exp(-135*t)
 put(s,x,v*.62,0,2)
def snare(s,v=1):
 t=tline(.24);x=bp(len(t),720,9700)*np.exp(-17*t)+np.sin(2*pi*(178*t+1.6*(1-np.exp(-43*t))))*.8*np.exp(-23*t)
 put(s,x,v*.53,0,2)
 for d in [.011,.024]:put(s+d,bp(len(t),1100,3800)*np.exp(-25*t),.35*v,d*23-.4,2)
def hat(s,l,v,p):
 t=tline(l);put(s,bp(len(t),6500,15300)*np.exp(-5*t/l)*smooth(t/.002),v,p,2)
def crash(s,v):
 t=tline(1.36);put(s,bp(len(t),4650,14500)*np.exp(-3.9*t)*smooth(t/.01),v,.3,2)
def sweep(s,l,v,dir=1):
 t=tline(l);z=t/l;q=np.sin(z*pi)**2;u=2*pi*l*(90*z+550*(z**3)/3)
 x=(bp(len(t),350,9500)*(.38+z*.55)+.23*np.sin(u))*q
 put(s,x*(1-z),v,-dir*.86,3);put(s,x*z,v,dir*.86,3)
def boom(s,v):
 t=tline(1.3);a=2*pi*(36*t+3.1*(1-np.exp(-26*t)))
 put(s,(np.sin(a)*.95+np.sin(a*2.01)*.3)*np.exp(-4.3*t)*smooth(t/.003),v,0,3)
 put(s,bp(len(t),90,1250)*np.exp(-6*t),v*.8,0,3)
def spark(s,n,p):
 for j,d in enumerate([0,.045,.095]):note(s+d,n+[0,7,12][j],.075,.064,'bell',p)
# D minor, rising fourths answered by the bell countermelody
chords=[(38,[62,65,69,76]),(38,[62,65,69,74]),(34,[58,62,65,72]),(36,[60,64,67,74]),(41,[60,65,69,72]),(36,[60,64,67,72]),(34,[58,62,65,69]),(31,[58,62,67,70]),(34,[58,62,65,69]),(33,[57,61,64,70]),(38,[62,65,69,76]),(38,[62,65,69,74])]
heads=[
[(0,62,1),(1,69,1),(2,74,2),(4,77,1),(5,76,1),(6,74,1),(7,69,1)],
[(0,74,2.6),(3,69,1),(4,74,1.8),(6,77,1.7)],
[(0,81,2.5),(3,77,1),(4,74,1.5),(6,72,1),(7,74,1)],
[(0,76,2.4),(3,72,1),(4,67,1),(5,69,1),(6,72,1),(7,76,1)],
[(0,77,2.6),(3,76,1),(4,77,1),(5,81,1),(6,84,1.8)],
[(0,79,1.3),(4,76,.8),(5,72,.9),(6,67,1),(7,72,1)],
[(0,74,2.5),(3,77,1),(4,81,1),(5,82,1),(6,81,1),(7,77,1)],
[(0,67,1.5),(2,74,1),(3,70,1),(4,67,1.5),(6,74,1),(7,77,1)],
[(0,77,2.4),(3,74,1),(4,70,1),(5,74,1),(6,77,1),(7,81,1)],
[(0,76,1.7),(2,73,1),(3,76,1),(4,81,1),(5,85,1),(6,88,1)],
[(0,86,2.5),(3,81,1),(4,77,1.7),(6,76,1),(7,69,1)],
[(0,74,5.2)]]
for k,(root,ch) in enumerate(chords):
 s=k*2
 for j,m in enumerate(ch):
  for sign in (-1,1):
   note(s,m+sign*.057,1.63 if k!=5 else .41,.029,'pad',sign*.71)
 for j,n,l in heads[k]:
  note(s+j/4,n,l*.233,.135 if k!=7 else .11,'lead',-.055)
  note(s+j/4+.007,n,.14,.06,'bell',.17)
  if k in [4,8,10,11]:note(s+j/4,n-12,l*.22,.071,'lead',.15)
 if k==11:
  note(s,root,1.21,.31,'bass');kick(s);crash(s,.112);boom(s,.36)
  for j,m in enumerate(ch+[81,86]):note(s+j*.0625,m,.62,.107,'bell',j*.18-.55)
  continue
 if k==0:
  boom(0,.52);sweep(1.18,.92,.34);spark(.53,74,-.36)
  for j in range(4):snare(1.5+j*.125,.22+j*.13)
  continue
 for j in range(16):
  if k==5 and j in range(3,8):continue
  if k==9 and j>13:continue
  if j%2==0 or k in (3,6,9):
   nn=ch[[0,2,1,2,3,1,2,1][(j if k in (3,6,9) else j//2)%8]]
   note(s+j/8,nn+12,.098,.047 if j%4 else .035,'arp',.56*(-1)**(j//2))
  if j%2==0 or j in (7,15):hat(s+j/8,.145 if j%4==2 else .057,.11 if j%4==2 else .064,.35*(-1)**(j//2))
 for j in [0,2,3,4,6,7]:
  if k==5 and j in (2,3):continue
  if k==9 and j==7:continue
  note(s+j/4,root+(12 if j in (3,7) else 0),.31 if j in (0,4) else .178,.24 if j%2==0 else .19,'bass')
 for j in ([0,3,4,7] if k in (7,8) else [0,2,4,6]):
  if k==5 and j==2:continue
  kick(s+j/4,.93 if j%4==0 else .73)
 for j in ([4] if k==7 else [2,6]):
  if k==5 and j==2:continue
  snare(s+j/4,.8)
 if k in [1,4,7,10]:crash(s,.115)
 if k in [3,6,9]:
  for j in range(4):snare(s+1.5+j/8,.26+j*.155)
for s in (2,8,14,20):
 sweep(s-.32,.49,.5,1 if s!=8 else -1);boom(s,.38)
for s in [3.9,5.8,9.65,11.86,15.2,17.74,20.42]:sweep(s,.325,.28)
for s,n,p in [(4.16,74,.38),(4.38,77,.53),(4.56,81,.66),(8.44,77,-.5),(15.58,69,.41),(20.7,74,-.46),(21.03,77,-.29),(21.36,81,-.12)]:spark(s,n,p)
# Short comic flutter at the pug's signature move
t=tline(.475);z=t/.475;phase=2*pi*(120*t-74*t*t+0.07*np.sin(2*pi*22*t))
put(10.49,(np.tanh(3*np.sin(phase))+.38*bp(len(t),150,1100))*np.sin(pi*z)**.5*(.74+.26*np.sin(2*pi*26*t)),.255,.16,3)
for j in range(8):
 t=tline(.24);put(19+j*.112,t*0+bp(len(t),1400,11000)*np.exp(-17*t),.024+j*.009,j/5-.7,3)
sweep(18.9,1.15,.42)
# Small stereo room and dotted echo, side-chain the harmonic bed to the kick.
bed=stems[0];shift=round(.375*R)
bed[shift:]+=bed[:-shift,::-1]*.135
for i in range(2):
 t=tline(.84);ir=bp(len(t),480,8000)*np.exp(-6*t)*smooth((t-.018)/.02)
 ir/=np.linalg.norm(ir)
 bed[:,i]+=signal.fftconvolve(bed[:,i]+stems[2,:,i]*.33,ir)[:len(bed)]*.189
t=tline(T);bed*= (1-.21*np.exp(-np.mod(t,.5)*14))[:,None]
mix=stems.sum(0)
mix=signal.sosfilt(signal.butter(2,31,fs=R,btype='high',output='sos'),mix,axis=0)
mix=np.tanh(mix*1.22)*.88*smooth((T-t)/.52)[:,None]
write('theme.wav',R,(mix*32767).astype('<i2'))
