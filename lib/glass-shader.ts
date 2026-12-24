/** Draws a NÚU glass, or a cup when hot is 1. a0 to a2 are the layers from the top, lv is how full it is. */
export const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
export const FRAG = `precision highp float;uniform vec2 r;uniform float t,lv,hot,s;uniform vec3 a0,a1,a2;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}
vec2 cell(vec2 p){vec2 g=floor(p),q=fract(p);float d=9.,e=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y);float k=h(g+o);vec2 c=o+vec2(k,h(g+o+9.))-q;float l=dot(c,c);if(l<d){e=d;d=l;id=k;}else if(l<e)e=l;}return vec2(sqrt(e)-sqrt(d),id);}
float hw(float y,float b,float u){float k=clamp((y-b)/(u-b),0.,1.);return mix(mix(.76,.6,k),mix(.4,.74,pow(k,.55)),hot);}
void main(){vec2 p=(2.*gl_FragCoord.xy-r)/r.x;float px=2.4/r.x,b=mix(-.93,-.62,hot),u=mix(.86,.34,hot);
 float w=hw(p.y,b,u),x=p.x/w,e=sqrt(max(0.,1.-x*x)),low=b-.085*e,ls=mix(b,u,lv),lw=hw(ls,b,u);
 vec4 o=vec4(0.);
 float side=smoothstep(px,-px,abs(p.x)-w),body=side*smoothstep(-px,px,p.y-low);
 vec2 tp=vec2(p.x/hw(u,b,u),(p.y-u)/.1);float rim=length(tp),sp=length(vec2(p.x/lw,(p.y-ls)/.1));
 body*=max(step(p.y,u),step(rim,1.));
 if(hot>.5){float d=abs(length((p-vec2(.76,-.08))*vec2(1.,.82))-.2)-.045;float m=smoothstep(px,-px,d)*step(w*.96,p.x);o=mix(o,vec4(vec3(.93,.9,.85)*(.78+.3*smoothstep(-.3,.2,p.y)),1.),m);}
 // liquid
 float front=ls-.1*sqrt(max(0.,1.-(p.x*p.x)/(lw*lw))),liq=body*smoothstep(px,-px,p.y-front);
 float v=(p.y-low)/max(.01,ls-low),q=f(vec2(x*2.6+3.,p.y*2.4-t*.045)),st=f(vec2(x*8.,p.y*1.7+t*.03));
 v+=(q-.48)*(.42+s)+(st-.48)*.2;
 vec3 c=mix(a2,a1,smoothstep(.24,.44,v));c=mix(c,a0,smoothstep(.56,.8,v));
 vec3 g=c;
 if(hot<.5){vec2 k=cell(vec2(x*1.5+.3+.25*q,p.y*1.9+.3*st));float z=smoothstep(.05,.35,v)*smoothstep(.0,.5,(p.y-b)/(ls-b));float fc=smoothstep(.02,.3,k.x);g=mix(g,g*(.8+.32*k.y)+.07,z*.6*fc);g+=z*.07*smoothstep(.16,.02,k.x);}
 g*=.66+.42*e;g+=.16*smoothstep(.1,.0,abs(x+.7))*vec3(1.,.97,.9);g*=.86+.14*smoothstep(-1.,.1,p.y);
 vec3 clay=vec3(.93,.9,.85)*(.62+.42*e+.1*x*-1.);
 if(hot<.5){float air=body*(1.-liq);o=mix(o,vec4(1.,1.,.97,.13+.24*pow(1.-e,3.)),air);o=mix(o,vec4(g,1.),liq);}else o=mix(o,vec4(clay,1.),body);
 // the surface, with ice or foam
 float top=smoothstep(1.+px*4.,1.-px*4.,sp);vec3 tc=mix(a0,vec3(1.,.97,.9),.16);
 vec2 k=cell(vec2(p.x*3.1,(p.y-ls)*17.)+2.);
 if(hot<.5){tc=mix(tc,tc*.6+.3,.5*step(.35,k.y)*smoothstep(.03,.2,k.x));tc+=.13*smoothstep(.14,.02,k.x);}else{float sw=f(vec2(p.x*3.,(p.y-ls)*26.+t*.05));tc=mix(tc,vec3(.98,.92,.82),smoothstep(.45,.62,sw)*.75);top*=smoothstep(1.,.93,rim);}
 o=mix(o,vec4(tc,1.),top*step(.02,lv));
 // rim, base and light on the glass
 float ring=smoothstep(.09,.03,abs(rim-1.));o=mix(o,vec4(1.,1.,.98,1.),ring*mix(.72,.9,hot));
 if(hot<.5){float base=body*smoothstep(.1,.02,p.y-low);o=mix(o,vec4(mix(g*1.2,vec3(1.),.35),.9),base*.6);o=mix(o,vec4(1.),body*.34*smoothstep(.045,.0,abs(x-.8))*smoothstep(-.9,-.3,p.y));}
 if(hot>.5){float a=f(vec2(p.x*3.+sin(p.y*3.+t)*.25,p.y*1.6-t*.35));o=mix(o,vec4(1.,.98,.94,1.),(1.-o.a)*smoothstep(.5,.8,a)*.4*smoothstep(.7,.1,abs(p.x))*smoothstep(.3,.5,p.y)*smoothstep(1.2,.6,p.y));}
 gl_FragColor=vec4(o.rgb*o.a,o.a);}`;
