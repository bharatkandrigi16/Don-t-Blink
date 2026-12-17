#ifdef __wasm__
extern "C"
void * memset(void * p, int v, unsigned long n) {
  auto * b = (volatile unsigned char * ) p;
  for (unsigned long i = 0; i < n; i++) b[i] = v;
  return p;
}
#endif
using U = unsigned;
using I = int;
struct Player {
  I eye, last, mean, jitter, taps;
};
struct Duel {
  Player p[2];
  I tick, stage, blink, fake, prop, propAt, result, read, seed;
  U rng;
}
d;
U random() {
  d.rng ^= d.rng << 13;
  d.rng ^= d.rng >> 17;
  d.rng ^= d.rng << 5;
  return d.rng;
}
extern "C" {
  void reset(U seed, I stage) {
    d = {};
    d.rng = seed ? seed : 1;
    d.seed = seed;
    d.stage = stage < 0 ? 0 : stage > 3 ? 3 : stage;
    d.p[0].eye = d.p[1].eye = 10000;
    d.blink = 360 + random() % 180;
    d.fake = 100 + random() % 60;
    d.propAt = 190 + random() % 40;
  }
  void step(I action) {
    if (d.result) return;
    ++d.tick;
    auto & p = d.p[0];
    I gap = 10000 - p.eye;
    p.eye -= 23 + d.stage * 7 + gap / 180 + gap * gap / 2500000;
    if (action & 1) {
      I dt = d.tick - p.last;
      if (p.taps && dt >= 2) {
        I delta = dt - p.mean;
        if (delta < 0) delta = -delta;
        p.jitter = (p.jitter * 3 + delta) / 4;
        p.mean = (p.mean * 3 + dt) / 4;
      }
      if (!p.taps) p.mean = dt;
      p.last = d.tick;
      ++p.taps;
      p.eye += 1150;
      if (p.eye > 10000) p.eye = 10000;
    }
    if (d.tick == d.fake - 25) {
      d.read = p.taps > 5 && p.jitter < 3;
      if (d.read) d.fake += p.mean > 20 ? 20 : p.mean;
    }
    if (d.tick == d.propAt) d.prop = 1 + d.stage % 2;
    if (d.prop && (action & 4)) d.prop = 0;
    if (d.prop && d.tick >= d.propAt + 45) {
      p.eye -= 2200;
      d.prop = 0;
    }
    if (d.tick == d.blink) d.p[1].eye = 0;
    if (p.eye <= 0) {
      p.eye = 0;
      d.result = 2;
      return;
    }
    if (action & 2) {
      d.result = d.tick >= d.blink && d.tick <= d.blink + 27 - d.stage * 4 ? 1 : 3;
      return;
    }
    if (d.tick > d.blink + 27 - d.stage * 4) d.result = 4;
  }
  I get(I k) {
    switch (k) {
    case 0:
      return d.tick;
    case 1:
      return d.p[0].eye;
    case 2:
      return d.p[1].eye;
    case 3:
      return d.result;
    case 4:
      return d.tick >= d.fake && d.tick < d.fake + 12;
    case 5:
      return d.prop;
    case 6:
      return d.read;
    case 7:
      return d.stage;
    default:
      return 0;
    }
  }
}
#ifdef NATIVE_TEST
#include <cstdio>

int main() {
  for (int s = 0; s < 4; s++) {
    reset(7319, s);
    for (int t = 1; t < 700 && !get(3); t++) {
      int a = (t % 7 == 0 ? 1 : 0) | (get(5) ? 4 : 0) | (get(2) == 0 ? 2 : 0);
      step(a);
      printf("%d,%d,%d,%d,%d,%d,%d\n", get(0), get(1), get(2), get(3), get(4), get(5), get(6));
    }
    if (get(3) != 1) return 1;
  }
}
#endif

// #ifdef __wasm__
// extern "C" void* memset(void* p,int v,unsigned long n){auto* b=(volatile unsigned char*)p;for(unsigned long i=0;i<n;i++)b[i]=v;return p;}
// #endif
// using U=unsigned; using I=int;
// struct Player { I eye, last, mean, jitter, taps; };
// struct Duel { Player p[2]; I tick,stage,blink,fake,prop,propAt,result,read,seed; U rng; } d;
// U random(){d.rng^=d.rng<<13;d.rng^=d.rng>>17;d.rng^=d.rng<<5;return d.rng;}
// extern "C" {
// void reset(U seed,I stage){d={};d.rng=seed?seed:1;d.seed=seed;d.stage=stage<0?0:stage>3?3:stage;d.p[0].eye=d.p[1].eye=10000;d.blink=360+random()%180;d.fake=100+random()%60;d.propAt=190+random()%40;}
// void step(I action){if(d.result)return; ++d.tick;auto &p=d.p[0];I gap=10000-p.eye;p.eye-= 23+d.stage*7+gap/180+gap*gap/2500000;if(action&1){I dt=d.tick-p.last;if(p.taps&&dt>=2){I delta=dt-p.mean;if(delta<0)delta=-delta;p.jitter=(p.jitter*3+delta)/4;p.mean=(p.mean*3+dt)/4;}if(!p.taps)p.mean=dt;p.last=d.tick;++p.taps;p.eye+=1150;if(p.eye>10000)p.eye=10000;}
// if(d.tick==d.fake-25){d.read=p.taps>5&&p.jitter<3; if(d.read)d.fake+=p.mean>20?20:p.mean;}
// if(d.tick==d.propAt)d.prop=1+d.stage%2;if(d.prop&&(action&4))d.prop=0;if(d.prop&&d.tick>=d.propAt+45){p.eye-=2200;d.prop=0;}
// if(d.tick==d.blink)d.p[1].eye=0;
// if(p.eye<=0){p.eye=0;d.result=2;return;}
// if(action&2){d.result=d.tick>=d.blink&&d.tick<=d.blink+27-d.stage*4?1:3;return;}
// if(d.tick>d.blink+27-d.stage*4)d.result=4;}
// I get(I k){switch(k){case 0:return d.tick;case 1:return d.p[0].eye;case 2:return d.p[1].eye;case 3:return d.result;case 4:return d.tick>=d.fake&&d.tick<d.fake+12;case 5:return d.prop;case 6:return d.read;case 7:return d.stage;default:return 0;}}
// }
// #ifdef NATIVE_TEST
// #include <cstdio>
// int main(){for(int s=0;s<4;s++){reset(7319,s);for(int t=1;t<700&&!get(3);t++){int a=(t%7==0?1:0)|(get(5)?4:0)|(get(2)==0?2:0);step(a);printf("%d,%d,%d,%d,%d,%d,%d\n",get(0),get(1),get(2),get(3),get(4),get(5),get(6));}if(get(3)!=1)return 1;}}
// #endif
