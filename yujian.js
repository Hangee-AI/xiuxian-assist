(()=>{var V0=0,Td=1,G0=2;var Ff=1,Ju=2,Pi=3,Ni=0,en=1,jt=2,os=0,Hn=1,ce=2,Ad=3,Rd=4,W0=5,Cs=100,X0=101,q0=102,Y0=103,K0=104,$0=200,Z0=201,J0=202,j0=203,Sc=204,Tc=205,Q0=206,tm=207,em=208,nm=209,im=210,sm=211,rm=212,om=213,am=214,Ac=0,Rc=1,Cc=2,Er=3,Pc=4,Ic=5,Dc=6,Lc=7,ju=0,lm=1,cm=2,as=0,um=1,hm=2,dm=3,Qu=4,fm=5,pm=6,mm=7;var Of=300,Sr=301,Tr=302,Uc=303,Nc=304,Za=306,pi=1e3,di=1001,zc=1002,Pn=1003,gm=1004;var Bo=1005;var Bn=1006,Vl=1007;var Di=1008;var zi=1009,kf=1010,Bf=1011,go=1012,th=1013,Is=1014,fi=1015,wo=1016,eh=1017,nh=1018,Ar=1020,Hf=35902,Vf=1021,Gf=1022,Qn=1023,Wf=1024,Xf=1025,Mr=1026,Rr=1027,ih=1028,sh=1029,qf=1030,rh=1031;var oh=1033,ya=33776,xa=33777,va=33778,_a=33779,Fc=35840,Oc=35841,kc=35842,Bc=35843,Hc=36196,Vc=37492,Gc=37496,Wc=37808,Xc=37809,qc=37810,Yc=37811,Kc=37812,$c=37813,Zc=37814,Jc=37815,jc=37816,Qc=37817,tu=37818,eu=37819,nu=37820,iu=37821,Ma=36492,su=36494,ru=36495,Yf=36283,ou=36284,au=36285,lu=36286;var ba=2300,cu=2301,Gl=2302,Cd=2400,Pd=2401,Id=2402;var ym=3200,xm=3201;var ah=0,vm=1,ss="",Ue="srgb",Ur="srgb-linear",Ja="linear",ge="srgb";var er=7680;var Dd=519,_m=512,Mm=513,bm=514,Kf=515,wm=516,Em=517,Sm=518,Tm=519,uu=35044,xn=35048;var Ld="300 es",Li=2e3,wa=2001,cs=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let i=this._listeners[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},an=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Wl=Math.PI/180,hu=180/Math.PI;function ls(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(an[n&255]+an[n>>8&255]+an[n>>16&255]+an[n>>24&255]+"-"+an[t&255]+an[t>>8&255]+"-"+an[t>>16&15|64]+an[t>>24&255]+"-"+an[e&63|128]+an[e>>8&255]+"-"+an[e>>16&255]+an[e>>24&255]+an[i&255]+an[i>>8&255]+an[i>>16&255]+an[i>>24&255]).toLowerCase()}function cn(n,t,e){return Math.max(t,Math.min(e,n))}function Am(n,t){return(n%t+t)%t}function Xl(n,t,e){return(1-e)*n+e*t}function hi(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function ye(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var bt=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(cn(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Yt=class n{constructor(t,e,i,s,r,o,a,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c)}set(t,e,i,s,r,o,a,l,c){let d=this.elements;return d[0]=t,d[1]=s,d[2]=a,d[3]=e,d[4]=r,d[5]=l,d[6]=i,d[7]=o,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],d=i[4],h=i[7],u=i[2],p=i[5],g=i[8],y=s[0],m=s[3],f=s[6],_=s[1],v=s[4],x=s[7],S=s[2],w=s[5],E=s[8];return r[0]=o*y+a*_+l*S,r[3]=o*m+a*v+l*w,r[6]=o*f+a*x+l*E,r[1]=c*y+d*_+h*S,r[4]=c*m+d*v+h*w,r[7]=c*f+d*x+h*E,r[2]=u*y+p*_+g*S,r[5]=u*m+p*v+g*w,r[8]=u*f+p*x+g*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],d=t[8];return e*o*d-e*a*c-i*r*d+i*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],d=t[8],h=d*o-a*c,u=a*l-d*r,p=c*r-o*l,g=e*h+i*u+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/g;return t[0]=h*y,t[1]=(s*c-d*i)*y,t[2]=(a*i-s*o)*y,t[3]=u*y,t[4]=(d*e-s*l)*y,t[5]=(s*r-a*e)*y,t[6]=p*y,t[7]=(i*l-c*e)*y,t[8]=(o*e-i*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(ql.makeScale(t,e)),this}rotate(t){return this.premultiply(ql.makeRotation(-t)),this}translate(t,e){return this.premultiply(ql.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},ql=new Yt;function $f(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function Ea(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Rm(){let n=Ea("canvas");return n.style.display="block",n}var Ud={};function uo(n){n in Ud||(Ud[n]=!0,console.warn(n))}function Cm(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}function Pm(n){let t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Im(n){let t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var oe={enabled:!0,workingColorSpace:Ur,spaces:{},convert:function(n,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ge&&(n.r=Ui(n.r),n.g=Ui(n.g),n.b=Ui(n.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(n.applyMatrix3(this.spaces[t].toXYZ),n.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ge&&(n.r=br(n.r),n.g=br(n.g),n.b=br(n.b))),n},fromWorkingColorSpace:function(n,t){return this.convert(n,this.workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===ss?Ja:this.spaces[n].transfer},getLuminanceCoefficients:function(n,t=this.workingColorSpace){return n.fromArray(this.spaces[t].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,t,e){return n.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function Ui(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function br(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Nd=[.64,.33,.3,.6,.15,.06],zd=[.2126,.7152,.0722],Fd=[.3127,.329],Od=new Yt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),kd=new Yt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);oe.define({[Ur]:{primaries:Nd,whitePoint:Fd,transfer:Ja,toXYZ:Od,fromXYZ:kd,luminanceCoefficients:zd,workingColorSpaceConfig:{unpackColorSpace:Ue},outputColorSpaceConfig:{drawingBufferColorSpace:Ue}},[Ue]:{primaries:Nd,whitePoint:Fd,transfer:ge,toXYZ:Od,fromXYZ:kd,luminanceCoefficients:zd,outputColorSpaceConfig:{drawingBufferColorSpace:Ue}}});var nr,du=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{nr===void 0&&(nr=Ea("canvas")),nr.width=t.width,nr.height=t.height;let i=nr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=nr}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ea("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ui(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Ui(e[i]/255)*255):e[i]=Ui(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Dm=0,Sa=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Dm++}),this.uuid=ls(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Yl(s[o].image)):r.push(Yl(s[o]))}else r=Yl(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Yl(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?du.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Lm=0,bn=class n extends cs{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=di,s=di,r=Bn,o=Di,a=Qn,l=zi,c=n.DEFAULT_ANISOTROPY,d=ss){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Lm++}),this.uuid=ls(),this.name="",this.source=new Sa(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new bt(0,0),this.repeat=new bt(1,1),this.center=new bt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Yt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Of)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case pi:t.x=t.x-Math.floor(t.x);break;case di:t.x=t.x<0?0:1;break;case zc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case pi:t.y=t.y-Math.floor(t.y);break;case di:t.y=t.y<0?0:1;break;case zc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};bn.DEFAULT_IMAGE=null;bn.DEFAULT_MAPPING=Of;bn.DEFAULT_ANISOTROPY=1;var xe=class n{constructor(t=0,e=0,i=0,s=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],d=l[4],h=l[8],u=l[1],p=l[5],g=l[9],y=l[2],m=l[6],f=l[10];if(Math.abs(d-u)<.01&&Math.abs(h-y)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+y)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(c+1)/2,x=(p+1)/2,S=(f+1)/2,w=(d+u)/4,E=(h+y)/4,C=(g+m)/4;return v>x&&v>S?v<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(v),s=w/i,r=E/i):x>S?x<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),i=w/s,r=C/s):S<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),i=E/r,s=C/r),this.set(i,s,r,e),this}let _=Math.sqrt((m-g)*(m-g)+(h-y)*(h-y)+(u-d)*(u-d));return Math.abs(_)<.001&&(_=1),this.x=(m-g)/_,this.y=(h-y)/_,this.z=(u-d)/_,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},fu=class extends cs{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new xe(0,0,t,e),this.scissorTest=!1,this.viewport=new xe(0,0,t,e);let s={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Bn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let r=new bn(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,s=t.textures.length;i<s;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new Sa(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Fi=class extends fu{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Ta=class extends bn{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Pn,this.minFilter=Pn,this.wrapR=di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var pu=class extends bn{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Pn,this.minFilter=Pn,this.wrapR=di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var gn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let l=i[s+0],c=i[s+1],d=i[s+2],h=i[s+3],u=r[o+0],p=r[o+1],g=r[o+2],y=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=d,t[e+3]=h;return}if(a===1){t[e+0]=u,t[e+1]=p,t[e+2]=g,t[e+3]=y;return}if(h!==y||l!==u||c!==p||d!==g){let m=1-a,f=l*u+c*p+d*g+h*y,_=f>=0?1:-1,v=1-f*f;if(v>Number.EPSILON){let S=Math.sqrt(v),w=Math.atan2(S,f*_);m=Math.sin(m*w)/S,a=Math.sin(a*w)/S}let x=a*_;if(l=l*m+u*x,c=c*m+p*x,d=d*m+g*x,h=h*m+y*x,m===1-a){let S=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=S,c*=S,d*=S,h*=S}}t[e]=l,t[e+1]=c,t[e+2]=d,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],d=i[s+3],h=r[o],u=r[o+1],p=r[o+2],g=r[o+3];return t[e]=a*g+d*h+l*p-c*u,t[e+1]=l*g+d*u+c*h-a*p,t[e+2]=c*g+d*p+a*u-l*h,t[e+3]=d*g-a*h-l*u-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),d=a(s/2),h=a(r/2),u=l(i/2),p=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=u*d*h+c*p*g,this._y=c*p*h-u*d*g,this._z=c*d*g+u*p*h,this._w=c*d*h-u*p*g;break;case"YXZ":this._x=u*d*h+c*p*g,this._y=c*p*h-u*d*g,this._z=c*d*g-u*p*h,this._w=c*d*h+u*p*g;break;case"ZXY":this._x=u*d*h-c*p*g,this._y=c*p*h+u*d*g,this._z=c*d*g+u*p*h,this._w=c*d*h-u*p*g;break;case"ZYX":this._x=u*d*h-c*p*g,this._y=c*p*h+u*d*g,this._z=c*d*g-u*p*h,this._w=c*d*h+u*p*g;break;case"YZX":this._x=u*d*h+c*p*g,this._y=c*p*h+u*d*g,this._z=c*d*g-u*p*h,this._w=c*d*h-u*p*g;break;case"XZY":this._x=u*d*h-c*p*g,this._y=c*p*h-u*d*g,this._z=c*d*g+u*p*h,this._w=c*d*h+u*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],d=e[6],h=e[10],u=i+a+h;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(d-l)*p,this._y=(r-c)*p,this._z=(o-s)*p}else if(i>a&&i>h){let p=2*Math.sqrt(1+i-a-h);this._w=(d-l)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+c)/p}else if(a>h){let p=2*Math.sqrt(1+a-i-h);this._w=(r-c)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(l+d)/p}else{let p=2*Math.sqrt(1+h-i-a);this._w=(o-s)/p,this._x=(r+c)/p,this._y=(l+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(cn(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,d=e._w;return this._x=i*d+o*a+s*c-r*l,this._y=s*d+o*l+r*a-i*c,this._z=r*d+o*c+i*l-s*a,this._w=o*d-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let p=1-e;return this._w=p*o+e*this._w,this._x=p*i+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),d=Math.atan2(c,a),h=Math.sin((1-e)*d)/c,u=Math.sin(e*d)/c;return this._w=o*h+this._w*u,this._x=i*h+this._x*u,this._y=s*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},P=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Bd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Bd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*i),d=2*(a*e-r*s),h=2*(r*i-o*e);return this.x=e+l*c+o*h-a*d,this.y=i+l*d+a*c-r*h,this.z=s+l*h+r*d-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Kl.copy(this).projectOnVector(t),this.sub(Kl)}reflect(t){return this.sub(Kl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(cn(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Kl=new P,Bd=new gn,Oi=class{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Zn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Zn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Zn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Zn):Zn.fromBufferAttribute(r,o),Zn.applyMatrix4(t.matrixWorld),this.expandByPoint(Zn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ho.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ho.copy(i.boundingBox)),Ho.applyMatrix4(t.matrixWorld),this.union(Ho)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Zn),Zn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Qr),Vo.subVectors(this.max,Qr),ir.subVectors(t.a,Qr),sr.subVectors(t.b,Qr),rr.subVectors(t.c,Qr),ji.subVectors(sr,ir),Qi.subVectors(rr,sr),bs.subVectors(ir,rr);let e=[0,-ji.z,ji.y,0,-Qi.z,Qi.y,0,-bs.z,bs.y,ji.z,0,-ji.x,Qi.z,0,-Qi.x,bs.z,0,-bs.x,-ji.y,ji.x,0,-Qi.y,Qi.x,0,-bs.y,bs.x,0];return!$l(e,ir,sr,rr,Vo)||(e=[1,0,0,0,1,0,0,0,1],!$l(e,ir,sr,rr,Vo))?!1:(Go.crossVectors(ji,Qi),e=[Go.x,Go.y,Go.z],$l(e,ir,sr,rr,Vo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Zn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Zn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Si[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Si[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Si[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Si[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Si[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Si[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Si[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Si[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Si),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Si=[new P,new P,new P,new P,new P,new P,new P,new P],Zn=new P,Ho=new Oi,ir=new P,sr=new P,rr=new P,ji=new P,Qi=new P,bs=new P,Qr=new P,Vo=new P,Go=new P,ws=new P;function $l(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){ws.fromArray(n,r);let a=s.x*Math.abs(ws.x)+s.y*Math.abs(ws.y)+s.z*Math.abs(ws.z),l=t.dot(ws),c=e.dot(ws),d=i.dot(ws);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>a)return!1}return!0}var Um=new Oi,to=new P,Zl=new P,ki=class{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Um.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;to.subVectors(t,this.center);let e=to.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(to,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Zl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(to.copy(t.center).add(Zl)),this.expandByPoint(to.copy(t.center).sub(Zl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Ti=new P,Jl=new P,Wo=new P,ts=new P,jl=new P,Xo=new P,Ql=new P,yo=class{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ti)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ti.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ti.copy(this.origin).addScaledVector(this.direction,e),Ti.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Jl.copy(t).add(e).multiplyScalar(.5),Wo.copy(e).sub(t).normalize(),ts.copy(this.origin).sub(Jl);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Wo),a=ts.dot(this.direction),l=-ts.dot(Wo),c=ts.lengthSq(),d=Math.abs(1-o*o),h,u,p,g;if(d>0)if(h=o*l-a,u=o*a-l,g=r*d,h>=0)if(u>=-g)if(u<=g){let y=1/d;h*=y,u*=y,p=h*(h+o*u+2*a)+u*(o*h+u+2*l)+c}else u=r,h=Math.max(0,-(o*u+a)),p=-h*h+u*(u+2*l)+c;else u=-r,h=Math.max(0,-(o*u+a)),p=-h*h+u*(u+2*l)+c;else u<=-g?(h=Math.max(0,-(-o*r+a)),u=h>0?-r:Math.min(Math.max(-r,-l),r),p=-h*h+u*(u+2*l)+c):u<=g?(h=0,u=Math.min(Math.max(-r,-l),r),p=u*(u+2*l)+c):(h=Math.max(0,-(o*r+a)),u=h>0?r:Math.min(Math.max(-r,-l),r),p=-h*h+u*(u+2*l)+c);else u=o>0?-r:r,h=Math.max(0,-(o*u+a)),p=-h*h+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Jl).addScaledVector(Wo,u),p}intersectSphere(t,e){Ti.subVectors(t.center,this.origin);let i=Ti.dot(this.direction),s=Ti.dot(Ti)-i*i,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,l,c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(i=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(i=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),d>=0?(r=(t.min.y-u.y)*d,o=(t.max.y-u.y)*d):(r=(t.max.y-u.y)*d,o=(t.min.y-u.y)*d),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-u.z)*h,l=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,l=(t.min.z-u.z)*h),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Ti)!==null}intersectTriangle(t,e,i,s,r){jl.subVectors(e,t),Xo.subVectors(i,t),Ql.crossVectors(jl,Xo);let o=this.direction.dot(Ql),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ts.subVectors(this.origin,t);let l=a*this.direction.dot(Xo.crossVectors(ts,Xo));if(l<0)return null;let c=a*this.direction.dot(jl.cross(ts));if(c<0||l+c>o)return null;let d=-a*ts.dot(Ql);return d<0?null:this.at(d/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Jt=class n{constructor(t,e,i,s,r,o,a,l,c,d,h,u,p,g,y,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c,d,h,u,p,g,y,m)}set(t,e,i,s,r,o,a,l,c,d,h,u,p,g,y,m){let f=this.elements;return f[0]=t,f[4]=e,f[8]=i,f[12]=s,f[1]=r,f[5]=o,f[9]=a,f[13]=l,f[2]=c,f[6]=d,f[10]=h,f[14]=u,f[3]=p,f[7]=g,f[11]=y,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,s=1/or.setFromMatrixColumn(t,0).length(),r=1/or.setFromMatrixColumn(t,1).length(),o=1/or.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let u=o*d,p=o*h,g=a*d,y=a*h;e[0]=l*d,e[4]=-l*h,e[8]=c,e[1]=p+g*c,e[5]=u-y*c,e[9]=-a*l,e[2]=y-u*c,e[6]=g+p*c,e[10]=o*l}else if(t.order==="YXZ"){let u=l*d,p=l*h,g=c*d,y=c*h;e[0]=u+y*a,e[4]=g*a-p,e[8]=o*c,e[1]=o*h,e[5]=o*d,e[9]=-a,e[2]=p*a-g,e[6]=y+u*a,e[10]=o*l}else if(t.order==="ZXY"){let u=l*d,p=l*h,g=c*d,y=c*h;e[0]=u-y*a,e[4]=-o*h,e[8]=g+p*a,e[1]=p+g*a,e[5]=o*d,e[9]=y-u*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let u=o*d,p=o*h,g=a*d,y=a*h;e[0]=l*d,e[4]=g*c-p,e[8]=u*c+y,e[1]=l*h,e[5]=y*c+u,e[9]=p*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let u=o*l,p=o*c,g=a*l,y=a*c;e[0]=l*d,e[4]=y-u*h,e[8]=g*h+p,e[1]=h,e[5]=o*d,e[9]=-a*d,e[2]=-c*d,e[6]=p*h+g,e[10]=u-y*h}else if(t.order==="XZY"){let u=o*l,p=o*c,g=a*l,y=a*c;e[0]=l*d,e[4]=-h,e[8]=c*d,e[1]=u*h+y,e[5]=o*d,e[9]=p*h-g,e[2]=g*h-p,e[6]=a*d,e[10]=y*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Nm,t,zm)}lookAt(t,e,i){let s=this.elements;return Rn.subVectors(t,e),Rn.lengthSq()===0&&(Rn.z=1),Rn.normalize(),es.crossVectors(i,Rn),es.lengthSq()===0&&(Math.abs(i.z)===1?Rn.x+=1e-4:Rn.z+=1e-4,Rn.normalize(),es.crossVectors(i,Rn)),es.normalize(),qo.crossVectors(Rn,es),s[0]=es.x,s[4]=qo.x,s[8]=Rn.x,s[1]=es.y,s[5]=qo.y,s[9]=Rn.y,s[2]=es.z,s[6]=qo.z,s[10]=Rn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],d=i[1],h=i[5],u=i[9],p=i[13],g=i[2],y=i[6],m=i[10],f=i[14],_=i[3],v=i[7],x=i[11],S=i[15],w=s[0],E=s[4],C=s[8],M=s[12],b=s[1],A=s[5],D=s[9],I=s[13],z=s[2],U=s[6],N=s[10],W=s[14],F=s[3],Y=s[7],Q=s[11],ct=s[15];return r[0]=o*w+a*b+l*z+c*F,r[4]=o*E+a*A+l*U+c*Y,r[8]=o*C+a*D+l*N+c*Q,r[12]=o*M+a*I+l*W+c*ct,r[1]=d*w+h*b+u*z+p*F,r[5]=d*E+h*A+u*U+p*Y,r[9]=d*C+h*D+u*N+p*Q,r[13]=d*M+h*I+u*W+p*ct,r[2]=g*w+y*b+m*z+f*F,r[6]=g*E+y*A+m*U+f*Y,r[10]=g*C+y*D+m*N+f*Q,r[14]=g*M+y*I+m*W+f*ct,r[3]=_*w+v*b+x*z+S*F,r[7]=_*E+v*A+x*U+S*Y,r[11]=_*C+v*D+x*N+S*Q,r[15]=_*M+v*I+x*W+S*ct,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],d=t[2],h=t[6],u=t[10],p=t[14],g=t[3],y=t[7],m=t[11],f=t[15];return g*(+r*l*h-s*c*h-r*a*u+i*c*u+s*a*p-i*l*p)+y*(+e*l*p-e*c*u+r*o*u-s*o*p+s*c*d-r*l*d)+m*(+e*c*h-e*a*p-r*o*h+i*o*p+r*a*d-i*c*d)+f*(-s*a*d-e*l*h+e*a*u+s*o*h-i*o*u+i*l*d)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],d=t[8],h=t[9],u=t[10],p=t[11],g=t[12],y=t[13],m=t[14],f=t[15],_=h*m*c-y*u*c+y*l*p-a*m*p-h*l*f+a*u*f,v=g*u*c-d*m*c-g*l*p+o*m*p+d*l*f-o*u*f,x=d*y*c-g*h*c+g*a*p-o*y*p-d*a*f+o*h*f,S=g*h*l-d*y*l-g*a*u+o*y*u+d*a*m-o*h*m,w=e*_+i*v+s*x+r*S;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/w;return t[0]=_*E,t[1]=(y*u*r-h*m*r-y*s*p+i*m*p+h*s*f-i*u*f)*E,t[2]=(a*m*r-y*l*r+y*s*c-i*m*c-a*s*f+i*l*f)*E,t[3]=(h*l*r-a*u*r-h*s*c+i*u*c+a*s*p-i*l*p)*E,t[4]=v*E,t[5]=(d*m*r-g*u*r+g*s*p-e*m*p-d*s*f+e*u*f)*E,t[6]=(g*l*r-o*m*r-g*s*c+e*m*c+o*s*f-e*l*f)*E,t[7]=(o*u*r-d*l*r+d*s*c-e*u*c-o*s*p+e*l*p)*E,t[8]=x*E,t[9]=(g*h*r-d*y*r-g*i*p+e*y*p+d*i*f-e*h*f)*E,t[10]=(o*y*r-g*a*r+g*i*c-e*y*c-o*i*f+e*a*f)*E,t[11]=(d*a*r-o*h*r-d*i*c+e*h*c+o*i*p-e*a*p)*E,t[12]=S*E,t[13]=(d*y*s-g*h*s+g*i*u-e*y*u-d*i*m+e*h*m)*E,t[14]=(g*a*s-o*y*s-g*i*l+e*y*l+o*i*m-e*a*m)*E,t[15]=(o*h*s-d*a*s+d*i*l-e*h*l-o*i*u+e*a*u)*E,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,d=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,d*a+i,d*l-s*o,0,c*l-s*a,d*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,d=o+o,h=a+a,u=r*c,p=r*d,g=r*h,y=o*d,m=o*h,f=a*h,_=l*c,v=l*d,x=l*h,S=i.x,w=i.y,E=i.z;return s[0]=(1-(y+f))*S,s[1]=(p+x)*S,s[2]=(g-v)*S,s[3]=0,s[4]=(p-x)*w,s[5]=(1-(u+f))*w,s[6]=(m+_)*w,s[7]=0,s[8]=(g+v)*E,s[9]=(m-_)*E,s[10]=(1-(u+y))*E,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements,r=or.set(s[0],s[1],s[2]).length(),o=or.set(s[4],s[5],s[6]).length(),a=or.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Jn.copy(this);let c=1/r,d=1/o,h=1/a;return Jn.elements[0]*=c,Jn.elements[1]*=c,Jn.elements[2]*=c,Jn.elements[4]*=d,Jn.elements[5]*=d,Jn.elements[6]*=d,Jn.elements[8]*=h,Jn.elements[9]*=h,Jn.elements[10]*=h,e.setFromRotationMatrix(Jn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=Li){let l=this.elements,c=2*r/(e-t),d=2*r/(i-s),h=(e+t)/(e-t),u=(i+s)/(i-s),p,g;if(a===Li)p=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===wa)p=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=Li){let l=this.elements,c=1/(e-t),d=1/(i-s),h=1/(o-r),u=(e+t)*c,p=(i+s)*d,g,y;if(a===Li)g=(o+r)*h,y=-2*h;else if(a===wa)g=r*h,y=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=y,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},or=new P,Jn=new Jt,Nm=new P(0,0,0),zm=new P(1,1,1),es=new P,qo=new P,Rn=new P,Hd=new Jt,Vd=new gn,yn=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],d=s[9],h=s[2],u=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(cn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-cn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(cn(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-cn(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(cn(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-cn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Hd.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Hd,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Vd.setFromEuler(this),this.setFromQuaternion(Vd,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yn.DEFAULT_ORDER="XYZ";var Aa=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Fm=0,Gd=new P,ar=new gn,Ai=new Jt,Yo=new P,eo=new P,Om=new P,km=new gn,Wd=new P(1,0,0),Xd=new P(0,1,0),qd=new P(0,0,1),Yd={type:"added"},Bm={type:"removed"},lr={type:"childadded",child:null},tc={type:"childremoved",child:null},Qe=class n extends cs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Fm++}),this.uuid=ls(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new P,e=new yn,i=new gn,s=new P(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Jt},normalMatrix:{value:new Yt}}),this.matrix=new Jt,this.matrixWorld=new Jt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Aa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ar.setFromAxisAngle(t,e),this.quaternion.multiply(ar),this}rotateOnWorldAxis(t,e){return ar.setFromAxisAngle(t,e),this.quaternion.premultiply(ar),this}rotateX(t){return this.rotateOnAxis(Wd,t)}rotateY(t){return this.rotateOnAxis(Xd,t)}rotateZ(t){return this.rotateOnAxis(qd,t)}translateOnAxis(t,e){return Gd.copy(t).applyQuaternion(this.quaternion),this.position.add(Gd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Wd,t)}translateY(t){return this.translateOnAxis(Xd,t)}translateZ(t){return this.translateOnAxis(qd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ai.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Yo.copy(t):Yo.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),eo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ai.lookAt(eo,Yo,this.up):Ai.lookAt(Yo,eo,this.up),this.quaternion.setFromRotationMatrix(Ai),s&&(Ai.extractRotation(s.matrixWorld),ar.setFromRotationMatrix(Ai),this.quaternion.premultiply(ar.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Yd),lr.child=t,this.dispatchEvent(lr),lr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Bm),tc.child=t,this.dispatchEvent(tc),tc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ai.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ai.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ai),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Yd),lr.child=t,this.dispatchEvent(lr),lr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(eo,t,Om),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(eo,km,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let h=l[c];r(t.shapes,h)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),d=o(t.images),h=o(t.shapes),u=o(t.skeletons),p=o(t.animations),g=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){let l=[];for(let c in a){let d=a[c];delete d.metadata,l.push(d)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}};Qe.DEFAULT_UP=new P(0,1,0);Qe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Qe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var jn=new P,Ri=new P,ec=new P,Ci=new P,cr=new P,ur=new P,Kd=new P,nc=new P,ic=new P,sc=new P,rc=new xe,oc=new xe,ac=new xe,rs=class n{constructor(t=new P,e=new P,i=new P){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),jn.subVectors(t,e),s.cross(jn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){jn.subVectors(s,e),Ri.subVectors(i,e),ec.subVectors(t,e);let o=jn.dot(jn),a=jn.dot(Ri),l=jn.dot(ec),c=Ri.dot(Ri),d=Ri.dot(ec),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;let u=1/h,p=(c*l-a*d)*u,g=(o*d-a*l)*u;return r.set(1-p-g,g,p)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Ci)===null?!1:Ci.x>=0&&Ci.y>=0&&Ci.x+Ci.y<=1}static getInterpolation(t,e,i,s,r,o,a,l){return this.getBarycoord(t,e,i,s,Ci)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ci.x),l.addScaledVector(o,Ci.y),l.addScaledVector(a,Ci.z),l)}static getInterpolatedAttribute(t,e,i,s,r,o){return rc.setScalar(0),oc.setScalar(0),ac.setScalar(0),rc.fromBufferAttribute(t,e),oc.fromBufferAttribute(t,i),ac.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(rc,r.x),o.addScaledVector(oc,r.y),o.addScaledVector(ac,r.z),o}static isFrontFacing(t,e,i,s){return jn.subVectors(i,e),Ri.subVectors(t,e),jn.cross(Ri).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return jn.subVectors(this.c,this.b),Ri.subVectors(this.a,this.b),jn.cross(Ri).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,o,a;cr.subVectors(s,i),ur.subVectors(r,i),nc.subVectors(t,i);let l=cr.dot(nc),c=ur.dot(nc);if(l<=0&&c<=0)return e.copy(i);ic.subVectors(t,s);let d=cr.dot(ic),h=ur.dot(ic);if(d>=0&&h<=d)return e.copy(s);let u=l*h-d*c;if(u<=0&&l>=0&&d<=0)return o=l/(l-d),e.copy(i).addScaledVector(cr,o);sc.subVectors(t,r);let p=cr.dot(sc),g=ur.dot(sc);if(g>=0&&p<=g)return e.copy(r);let y=p*c-l*g;if(y<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(i).addScaledVector(ur,a);let m=d*g-p*h;if(m<=0&&h-d>=0&&p-g>=0)return Kd.subVectors(r,s),a=(h-d)/(h-d+(p-g)),e.copy(s).addScaledVector(Kd,a);let f=1/(m+y+u);return o=y*f,a=u*f,e.copy(i).addScaledVector(cr,o).addScaledVector(ur,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Zf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ns={h:0,s:0,l:0},Ko={h:0,s:0,l:0};function lc(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var rt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ue){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.toWorkingColorSpace(this,e),this}setRGB(t,e,i,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=i,oe.toWorkingColorSpace(this,s),this}setHSL(t,e,i,s=oe.workingColorSpace){if(t=Am(t,1),e=cn(e,0,1),i=cn(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=lc(o,r,t+1/3),this.g=lc(o,r,t),this.b=lc(o,r,t-1/3)}return oe.toWorkingColorSpace(this,s),this}setStyle(t,e=Ue){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ue){let i=Zf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ui(t.r),this.g=Ui(t.g),this.b=Ui(t.b),this}copyLinearToSRGB(t){return this.r=br(t.r),this.g=br(t.g),this.b=br(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ue){return oe.fromWorkingColorSpace(ln.copy(this),t),Math.round(cn(ln.r*255,0,255))*65536+Math.round(cn(ln.g*255,0,255))*256+Math.round(cn(ln.b*255,0,255))}getHexString(t=Ue){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.fromWorkingColorSpace(ln.copy(this),e);let i=ln.r,s=ln.g,r=ln.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,d=(a+o)/2;if(a===o)l=0,c=0;else{let h=o-a;switch(c=d<=.5?h/(o+a):h/(2-o-a),o){case i:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-i)/h+2;break;case r:l=(i-s)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=d,t}getRGB(t,e=oe.workingColorSpace){return oe.fromWorkingColorSpace(ln.copy(this),e),t.r=ln.r,t.g=ln.g,t.b=ln.b,t}getStyle(t=Ue){oe.fromWorkingColorSpace(ln.copy(this),t);let e=ln.r,i=ln.g,s=ln.b;return t!==Ue?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(ns),this.setHSL(ns.h+t,ns.s+e,ns.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(ns),t.getHSL(Ko);let i=Xl(ns.h,Ko.h,e),s=Xl(ns.s,Ko.s,e),r=Xl(ns.l,Ko.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ln=new rt;rt.NAMES=Zf;var Hm=0,ti=class extends cs{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Hm++}),this.uuid=ls(),this.name="",this.blending=Hn,this.side=Ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Sc,this.blendDst=Tc,this.blendEquation=Cs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new rt(0,0,0),this.blendAlpha=0,this.depthFunc=Er,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Dd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=er,this.stencilZFail=er,this.stencilZPass=er,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Hn&&(i.blending=this.blending),this.side!==Ni&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Sc&&(i.blendSrc=this.blendSrc),this.blendDst!==Tc&&(i.blendDst=this.blendDst),this.blendEquation!==Cs&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Er&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Dd&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==er&&(i.stencilFail=this.stencilFail),this.stencilZFail!==er&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==er&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},ve=class extends ti{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.combine=ju,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ge=new P,$o=new bt,Zt=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=uu,this.updateRanges=[],this.gpuType=fi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)$o.fromBufferAttribute(this,e),$o.applyMatrix3(t),this.setXY(e,$o.x,$o.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix3(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=hi(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ye(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=hi(e,this.array)),e}setX(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=hi(e,this.array)),e}setY(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=hi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=hi(e,this.array)),e}setW(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array),s=ye(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array),s=ye(s,this.array),r=ye(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==uu&&(t.usage=this.usage),t}};var Ra=class extends Zt{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Ca=class extends Zt{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var me=class extends Zt{constructor(t,e,i){super(new Float32Array(t),e,i)}},Vm=0,kn=new Jt,cc=new Qe,hr=new P,Cn=new Oi,no=new Oi,je=new P,Me=class n extends cs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Vm++}),this.uuid=ls(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new($f(t)?Ca:Ra)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Yt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return kn.makeRotationFromQuaternion(t),this.applyMatrix4(kn),this}rotateX(t){return kn.makeRotationX(t),this.applyMatrix4(kn),this}rotateY(t){return kn.makeRotationY(t),this.applyMatrix4(kn),this}rotateZ(t){return kn.makeRotationZ(t),this.applyMatrix4(kn),this}translate(t,e,i){return kn.makeTranslation(t,e,i),this.applyMatrix4(kn),this}scale(t,e,i){return kn.makeScale(t,e,i),this.applyMatrix4(kn),this}lookAt(t){return cc.lookAt(t),cc.updateMatrix(),this.applyMatrix4(cc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hr).negate(),this.translate(hr.x,hr.y,hr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new me(i,3))}else{for(let i=0,s=e.count;i<s;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Oi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];Cn.setFromBufferAttribute(r),this.morphTargetsRelative?(je.addVectors(this.boundingBox.min,Cn.min),this.boundingBox.expandByPoint(je),je.addVectors(this.boundingBox.max,Cn.max),this.boundingBox.expandByPoint(je)):(this.boundingBox.expandByPoint(Cn.min),this.boundingBox.expandByPoint(Cn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ki);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(t){let i=this.boundingSphere.center;if(Cn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];no.setFromBufferAttribute(a),this.morphTargetsRelative?(je.addVectors(Cn.min,no.min),Cn.expandByPoint(je),je.addVectors(Cn.max,no.max),Cn.expandByPoint(je)):(Cn.expandByPoint(no.min),Cn.expandByPoint(no.max))}Cn.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)je.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(je));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,d=a.count;c<d;c++)je.fromBufferAttribute(a,c),l&&(hr.fromBufferAttribute(t,c),je.add(hr)),s=Math.max(s,i.distanceToSquared(je))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Zt(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let C=0;C<i.count;C++)a[C]=new P,l[C]=new P;let c=new P,d=new P,h=new P,u=new bt,p=new bt,g=new bt,y=new P,m=new P;function f(C,M,b){c.fromBufferAttribute(i,C),d.fromBufferAttribute(i,M),h.fromBufferAttribute(i,b),u.fromBufferAttribute(r,C),p.fromBufferAttribute(r,M),g.fromBufferAttribute(r,b),d.sub(c),h.sub(c),p.sub(u),g.sub(u);let A=1/(p.x*g.y-g.x*p.y);isFinite(A)&&(y.copy(d).multiplyScalar(g.y).addScaledVector(h,-p.y).multiplyScalar(A),m.copy(h).multiplyScalar(p.x).addScaledVector(d,-g.x).multiplyScalar(A),a[C].add(y),a[M].add(y),a[b].add(y),l[C].add(m),l[M].add(m),l[b].add(m))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let C=0,M=_.length;C<M;++C){let b=_[C],A=b.start,D=b.count;for(let I=A,z=A+D;I<z;I+=3)f(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let v=new P,x=new P,S=new P,w=new P;function E(C){S.fromBufferAttribute(s,C),w.copy(S);let M=a[C];v.copy(M),v.sub(S.multiplyScalar(S.dot(M))).normalize(),x.crossVectors(w,M);let A=x.dot(l[C])<0?-1:1;o.setXYZW(C,v.x,v.y,v.z,A)}for(let C=0,M=_.length;C<M;++C){let b=_[C],A=b.start,D=b.count;for(let I=A,z=A+D;I<z;I+=3)E(t.getX(I+0)),E(t.getX(I+1)),E(t.getX(I+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Zt(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);let s=new P,r=new P,o=new P,a=new P,l=new P,c=new P,d=new P,h=new P;if(t)for(let u=0,p=t.count;u<p;u+=3){let g=t.getX(u+0),y=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,y),o.fromBufferAttribute(e,m),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),a.fromBufferAttribute(i,g),l.fromBufferAttribute(i,y),c.fromBufferAttribute(i,m),a.add(d),l.add(d),c.add(d),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(y,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,p=e.count;u<p;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)je.fromBufferAttribute(t,e),je.normalize(),t.setXYZ(e,je.x,je.y,je.z)}toNonIndexed(){function t(a,l){let c=a.array,d=a.itemSize,h=a.normalized,u=new c.constructor(l.length*d),p=0,g=0;for(let y=0,m=l.length;y<m;y++){a.isInterleavedBufferAttribute?p=l[y]*a.data.stride+a.offset:p=l[y]*d;for(let f=0;f<d;f++)u[g++]=c[p++]}return new Zt(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let d=0,h=c.length;d<h;d++){let u=c[d],p=t(u,i);l.push(p)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let h=0,u=c.length;h<u;h++){let p=c[h];d.push(p.toJSON(t.data))}d.length>0&&(s[l]=d,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone(e));let s=t.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(e))}let r=t.morphAttributes;for(let c in r){let d=[],h=r[c];for(let u=0,p=h.length;u<p;u++)d.push(h[u].clone(e));this.morphAttributes[c]=d}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,d=o.length;c<d;c++){let h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},$d=new Jt,Es=new yo,Zo=new ki,Zd=new P,Jo=new P,jo=new P,Qo=new P,uc=new P,ta=new P,Jd=new P,ea=new P,mt=class extends Qe{constructor(t=new Me,e=new ve){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){ta.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let d=a[l],h=r[l];d!==0&&(uc.fromBufferAttribute(h,t),o?ta.addScaledVector(uc,d):ta.addScaledVector(uc.sub(e),d))}e.add(ta)}return e}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Zo.copy(i.boundingSphere),Zo.applyMatrix4(r),Es.copy(t.ray).recast(t.near),!(Zo.containsPoint(Es.origin)===!1&&(Es.intersectSphere(Zo,Zd)===null||Es.origin.distanceToSquared(Zd)>(t.far-t.near)**2))&&($d.copy(r).invert(),Es.copy(t.ray).applyMatrix4($d),!(i.boundingBox!==null&&Es.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Es)))}_computeIntersections(t,e,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,y=u.length;g<y;g++){let m=u[g],f=o[m.materialIndex],_=Math.max(m.start,p.start),v=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let x=_,S=v;x<S;x+=3){let w=a.getX(x),E=a.getX(x+1),C=a.getX(x+2);s=na(this,f,t,i,c,d,h,w,E,C),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),y=Math.min(a.count,p.start+p.count);for(let m=g,f=y;m<f;m+=3){let _=a.getX(m),v=a.getX(m+1),x=a.getX(m+2);s=na(this,o,t,i,c,d,h,_,v,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,y=u.length;g<y;g++){let m=u[g],f=o[m.materialIndex],_=Math.max(m.start,p.start),v=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let x=_,S=v;x<S;x+=3){let w=x,E=x+1,C=x+2;s=na(this,f,t,i,c,d,h,w,E,C),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),y=Math.min(l.count,p.start+p.count);for(let m=g,f=y;m<f;m+=3){let _=m,v=m+1,x=m+2;s=na(this,o,t,i,c,d,h,_,v,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function Gm(n,t,e,i,s,r,o,a){let l;if(t.side===en?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,t.side===Ni,a),l===null)return null;ea.copy(a),ea.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(ea);return c<e.near||c>e.far?null:{distance:c,point:ea.clone(),object:n}}function na(n,t,e,i,s,r,o,a,l,c){n.getVertexPosition(a,Jo),n.getVertexPosition(l,jo),n.getVertexPosition(c,Qo);let d=Gm(n,t,e,i,Jo,jo,Qo,Jd);if(d){let h=new P;rs.getBarycoord(Jd,Jo,jo,Qo,h),s&&(d.uv=rs.getInterpolatedAttribute(s,a,l,c,h,new bt)),r&&(d.uv1=rs.getInterpolatedAttribute(r,a,l,c,h,new bt)),o&&(d.normal=rs.getInterpolatedAttribute(o,a,l,c,h,new P),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new P,materialIndex:0};rs.getNormal(Jo,jo,Qo,u.normal),d.face=u,d.barycoord=h}return d}var Ne=class n extends Me{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],d=[],h=[],u=0,p=0;g("z","y","x",-1,-1,i,e,t,o,r,0),g("z","y","x",1,-1,i,e,-t,o,r,1),g("x","z","y",1,1,t,i,e,s,o,2),g("x","z","y",1,-1,t,i,-e,s,o,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new me(c,3)),this.setAttribute("normal",new me(d,3)),this.setAttribute("uv",new me(h,2));function g(y,m,f,_,v,x,S,w,E,C,M){let b=x/E,A=S/C,D=x/2,I=S/2,z=w/2,U=E+1,N=C+1,W=0,F=0,Y=new P;for(let Q=0;Q<N;Q++){let ct=Q*A-I;for(let Mt=0;Mt<U;Mt++){let Lt=Mt*b-D;Y[y]=Lt*_,Y[m]=ct*v,Y[f]=z,c.push(Y.x,Y.y,Y.z),Y[y]=0,Y[m]=0,Y[f]=w>0?1:-1,d.push(Y.x,Y.y,Y.z),h.push(Mt/E),h.push(1-Q/C),W+=1}}for(let Q=0;Q<C;Q++)for(let ct=0;ct<E;ct++){let Mt=u+ct+U*Q,Lt=u+ct+U*(Q+1),$=u+(ct+1)+U*(Q+1),it=u+(ct+1)+U*Q;l.push(Mt,Lt,it),l.push(Lt,$,it),F+=6}a.addGroup(p,F,M),p+=F,u+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Cr(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function mn(n){let t={};for(let e=0;e<n.length;e++){let i=Cr(n[e]);for(let s in i)t[s]=i[s]}return t}function Wm(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Jf(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}var Xm={clone:Cr,merge:mn},qm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ym=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,nn=class extends ti{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=qm,this.fragmentShader=Ym,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Cr(t.uniforms),this.uniformsGroups=Wm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},Pa=class extends Qe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Jt,this.projectionMatrix=new Jt,this.projectionMatrixInverse=new Jt,this.coordinateSystem=Li}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},is=new P,jd=new bt,Qd=new bt,un=class extends Pa{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=hu*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Wl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return hu*2*Math.atan(Math.tan(Wl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){is.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(is.x,is.y).multiplyScalar(-t/is.z),is.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(is.x,is.y).multiplyScalar(-t/is.z)}getViewSize(t,e){return this.getViewBounds(t,jd,Qd),e.subVectors(Qd,jd)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Wl*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},dr=-90,fr=1,mu=class extends Qe{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new un(dr,fr,t,e);s.layers=this.layers,this.add(s);let r=new un(dr,fr,t,e);r.layers=this.layers,this.add(r);let o=new un(dr,fr,t,e);o.layers=this.layers,this.add(o);let a=new un(dr,fr,t,e);a.layers=this.layers,this.add(a);let l=new un(dr,fr,t,e);l.layers=this.layers,this.add(l);let c=new un(dr,fr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Li)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===wa)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,d]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let y=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,l),t.setRenderTarget(i,4,s),t.render(e,c),i.texture.generateMipmaps=y,t.setRenderTarget(i,5,s),t.render(e,d),t.setRenderTarget(h,u,p),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Ia=class extends bn{constructor(t,e,i,s,r,o,a,l,c,d){t=t!==void 0?t:[],e=e!==void 0?e:Sr,super(t,e,i,s,r,o,a,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},gu=class extends Fi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Ia(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Bn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ne(5,5,5),r=new nn({name:"CubemapFromEquirect",uniforms:Cr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:en,blending:os});r.uniforms.tEquirect.value=e;let o=new mt(s,r),a=e.minFilter;return e.minFilter===Di&&(e.minFilter=Bn),new mu(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,i,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}},hc=new P,Km=new P,$m=new Yt,Ii=class{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=hc.subVectors(i,e).cross(Km.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(hc),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||$m.getNormalMatrix(t),s=this.coplanarPoint(hc).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ss=new ki,ia=new P,xo=class{constructor(t=new Ii,e=new Ii,i=new Ii,s=new Ii,r=new Ii,o=new Ii){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Li){let i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],d=s[5],h=s[6],u=s[7],p=s[8],g=s[9],y=s[10],m=s[11],f=s[12],_=s[13],v=s[14],x=s[15];if(i[0].setComponents(l-r,u-c,m-p,x-f).normalize(),i[1].setComponents(l+r,u+c,m+p,x+f).normalize(),i[2].setComponents(l+o,u+d,m+g,x+_).normalize(),i[3].setComponents(l-o,u-d,m-g,x-_).normalize(),i[4].setComponents(l-a,u-h,m-y,x-v).normalize(),e===Li)i[5].setComponents(l+a,u+h,m+y,x+v).normalize();else if(e===wa)i[5].setComponents(a,h,y,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ss.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ss.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ss)}intersectsSprite(t){return Ss.center.set(0,0,0),Ss.radius=.7071067811865476,Ss.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ss)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(ia.x=s.normal.x>0?t.max.x:t.min.x,ia.y=s.normal.y>0?t.max.y:t.min.y,ia.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ia)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function jf(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Zm(n){let t=new WeakMap;function e(a,l){let c=a.array,d=a.usage,h=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,d),a.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function i(a,l,c){let d=l.array,h=l.updateRanges;if(n.bindBuffer(c,a),h.length===0)n.bufferSubData(c,0,d);else{h.sort((p,g)=>p.start-g.start);let u=0;for(let p=1;p<h.length;p++){let g=h[u],y=h[p];y.start<=g.start+g.count+1?g.count=Math.max(g.count,y.start+y.count-g.start):(++u,h[u]=y)}h.length=u+1;for(let p=0,g=h.length;p<g;p++){let y=h[p];n.bufferSubData(c,y.start*d.BYTES_PER_ELEMENT,d,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(n.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let d=t.get(a);(!d||d.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var ue=class n extends Me{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(s),c=a+1,d=l+1,h=t/a,u=e/l,p=[],g=[],y=[],m=[];for(let f=0;f<d;f++){let _=f*u-o;for(let v=0;v<c;v++){let x=v*h-r;g.push(x,-_,0),y.push(0,0,1),m.push(v/a),m.push(1-f/l)}}for(let f=0;f<l;f++)for(let _=0;_<a;_++){let v=_+c*f,x=_+c*(f+1),S=_+1+c*(f+1),w=_+1+c*f;p.push(v,x,w),p.push(x,S,w)}this.setIndex(p),this.setAttribute("position",new me(g,3)),this.setAttribute("normal",new me(y,3)),this.setAttribute("uv",new me(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}},Jm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,jm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Qm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,tg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,eg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ng=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ig=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,sg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,rg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,og=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ag=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,lg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,cg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,ug=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,hg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,dg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,fg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,pg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,mg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,gg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,yg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,xg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,vg=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,_g=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Mg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,bg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,wg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Eg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Sg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Tg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ag="gl_FragColor = linearToOutputTexel( gl_FragColor );",Rg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Cg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Pg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Ig=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Dg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Lg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ug=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ng=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,zg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Fg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Og=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,kg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Bg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Hg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Vg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Gg=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Wg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,qg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Yg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Kg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,$g=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Zg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Jg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,jg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Qg=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ty=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ey=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ny=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,iy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,sy=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ry=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,oy=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ay=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ly=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,cy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,uy=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,hy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,dy=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,fy=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,py=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,my=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,gy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,yy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,xy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,vy=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,_y=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,My=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,by=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,wy=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ey=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Sy=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Ty=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ay=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ry=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Cy=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Py=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Iy=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Dy=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Ly=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Uy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ny=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,zy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Fy=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Oy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ky=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,By=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Hy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Vy=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Gy=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Wy=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Xy=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,qy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Yy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ky=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,$y=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Zy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Jy=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Qy=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ex=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,nx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ix=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,sx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,rx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,ox=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ax=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,cx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ux=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,hx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,fx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,px=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,mx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,yx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,xx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_x=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Mx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bx=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,wx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ex=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Sx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Tx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ax=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Rx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Cx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$t={alphahash_fragment:Jm,alphahash_pars_fragment:jm,alphamap_fragment:Qm,alphamap_pars_fragment:tg,alphatest_fragment:eg,alphatest_pars_fragment:ng,aomap_fragment:ig,aomap_pars_fragment:sg,batching_pars_vertex:rg,batching_vertex:og,begin_vertex:ag,beginnormal_vertex:lg,bsdfs:cg,iridescence_fragment:ug,bumpmap_pars_fragment:hg,clipping_planes_fragment:dg,clipping_planes_pars_fragment:fg,clipping_planes_pars_vertex:pg,clipping_planes_vertex:mg,color_fragment:gg,color_pars_fragment:yg,color_pars_vertex:xg,color_vertex:vg,common:_g,cube_uv_reflection_fragment:Mg,defaultnormal_vertex:bg,displacementmap_pars_vertex:wg,displacementmap_vertex:Eg,emissivemap_fragment:Sg,emissivemap_pars_fragment:Tg,colorspace_fragment:Ag,colorspace_pars_fragment:Rg,envmap_fragment:Cg,envmap_common_pars_fragment:Pg,envmap_pars_fragment:Ig,envmap_pars_vertex:Dg,envmap_physical_pars_fragment:Gg,envmap_vertex:Lg,fog_vertex:Ug,fog_pars_vertex:Ng,fog_fragment:zg,fog_pars_fragment:Fg,gradientmap_pars_fragment:Og,lightmap_pars_fragment:kg,lights_lambert_fragment:Bg,lights_lambert_pars_fragment:Hg,lights_pars_begin:Vg,lights_toon_fragment:Wg,lights_toon_pars_fragment:Xg,lights_phong_fragment:qg,lights_phong_pars_fragment:Yg,lights_physical_fragment:Kg,lights_physical_pars_fragment:$g,lights_fragment_begin:Zg,lights_fragment_maps:Jg,lights_fragment_end:jg,logdepthbuf_fragment:Qg,logdepthbuf_pars_fragment:ty,logdepthbuf_pars_vertex:ey,logdepthbuf_vertex:ny,map_fragment:iy,map_pars_fragment:sy,map_particle_fragment:ry,map_particle_pars_fragment:oy,metalnessmap_fragment:ay,metalnessmap_pars_fragment:ly,morphinstance_vertex:cy,morphcolor_vertex:uy,morphnormal_vertex:hy,morphtarget_pars_vertex:dy,morphtarget_vertex:fy,normal_fragment_begin:py,normal_fragment_maps:my,normal_pars_fragment:gy,normal_pars_vertex:yy,normal_vertex:xy,normalmap_pars_fragment:vy,clearcoat_normal_fragment_begin:_y,clearcoat_normal_fragment_maps:My,clearcoat_pars_fragment:by,iridescence_pars_fragment:wy,opaque_fragment:Ey,packing:Sy,premultiplied_alpha_fragment:Ty,project_vertex:Ay,dithering_fragment:Ry,dithering_pars_fragment:Cy,roughnessmap_fragment:Py,roughnessmap_pars_fragment:Iy,shadowmap_pars_fragment:Dy,shadowmap_pars_vertex:Ly,shadowmap_vertex:Uy,shadowmask_pars_fragment:Ny,skinbase_vertex:zy,skinning_pars_vertex:Fy,skinning_vertex:Oy,skinnormal_vertex:ky,specularmap_fragment:By,specularmap_pars_fragment:Hy,tonemapping_fragment:Vy,tonemapping_pars_fragment:Gy,transmission_fragment:Wy,transmission_pars_fragment:Xy,uv_pars_fragment:qy,uv_pars_vertex:Yy,uv_vertex:Ky,worldpos_vertex:$y,background_vert:Zy,background_frag:Jy,backgroundCube_vert:jy,backgroundCube_frag:Qy,cube_vert:tx,cube_frag:ex,depth_vert:nx,depth_frag:ix,distanceRGBA_vert:sx,distanceRGBA_frag:rx,equirect_vert:ox,equirect_frag:ax,linedashed_vert:lx,linedashed_frag:cx,meshbasic_vert:ux,meshbasic_frag:hx,meshlambert_vert:dx,meshlambert_frag:fx,meshmatcap_vert:px,meshmatcap_frag:mx,meshnormal_vert:gx,meshnormal_frag:yx,meshphong_vert:xx,meshphong_frag:vx,meshphysical_vert:_x,meshphysical_frag:Mx,meshtoon_vert:bx,meshtoon_frag:wx,points_vert:Ex,points_frag:Sx,shadow_vert:Tx,shadow_frag:Ax,sprite_vert:Rx,sprite_frag:Cx},lt={common:{diffuse:{value:new rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Yt}},envmap:{envMap:{value:null},envMapRotation:{value:new Yt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Yt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Yt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Yt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Yt},normalScale:{value:new bt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Yt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Yt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Yt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Yt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0},uvTransform:{value:new Yt}},sprite:{diffuse:{value:new rt(16777215)},opacity:{value:1},center:{value:new bt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}}},ui={basic:{uniforms:mn([lt.common,lt.specularmap,lt.envmap,lt.aomap,lt.lightmap,lt.fog]),vertexShader:$t.meshbasic_vert,fragmentShader:$t.meshbasic_frag},lambert:{uniforms:mn([lt.common,lt.specularmap,lt.envmap,lt.aomap,lt.lightmap,lt.emissivemap,lt.bumpmap,lt.normalmap,lt.displacementmap,lt.fog,lt.lights,{emissive:{value:new rt(0)}}]),vertexShader:$t.meshlambert_vert,fragmentShader:$t.meshlambert_frag},phong:{uniforms:mn([lt.common,lt.specularmap,lt.envmap,lt.aomap,lt.lightmap,lt.emissivemap,lt.bumpmap,lt.normalmap,lt.displacementmap,lt.fog,lt.lights,{emissive:{value:new rt(0)},specular:{value:new rt(1118481)},shininess:{value:30}}]),vertexShader:$t.meshphong_vert,fragmentShader:$t.meshphong_frag},standard:{uniforms:mn([lt.common,lt.envmap,lt.aomap,lt.lightmap,lt.emissivemap,lt.bumpmap,lt.normalmap,lt.displacementmap,lt.roughnessmap,lt.metalnessmap,lt.fog,lt.lights,{emissive:{value:new rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag},toon:{uniforms:mn([lt.common,lt.aomap,lt.lightmap,lt.emissivemap,lt.bumpmap,lt.normalmap,lt.displacementmap,lt.gradientmap,lt.fog,lt.lights,{emissive:{value:new rt(0)}}]),vertexShader:$t.meshtoon_vert,fragmentShader:$t.meshtoon_frag},matcap:{uniforms:mn([lt.common,lt.bumpmap,lt.normalmap,lt.displacementmap,lt.fog,{matcap:{value:null}}]),vertexShader:$t.meshmatcap_vert,fragmentShader:$t.meshmatcap_frag},points:{uniforms:mn([lt.points,lt.fog]),vertexShader:$t.points_vert,fragmentShader:$t.points_frag},dashed:{uniforms:mn([lt.common,lt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$t.linedashed_vert,fragmentShader:$t.linedashed_frag},depth:{uniforms:mn([lt.common,lt.displacementmap]),vertexShader:$t.depth_vert,fragmentShader:$t.depth_frag},normal:{uniforms:mn([lt.common,lt.bumpmap,lt.normalmap,lt.displacementmap,{opacity:{value:1}}]),vertexShader:$t.meshnormal_vert,fragmentShader:$t.meshnormal_frag},sprite:{uniforms:mn([lt.sprite,lt.fog]),vertexShader:$t.sprite_vert,fragmentShader:$t.sprite_frag},background:{uniforms:{uvTransform:{value:new Yt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$t.background_vert,fragmentShader:$t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Yt}},vertexShader:$t.backgroundCube_vert,fragmentShader:$t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$t.cube_vert,fragmentShader:$t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$t.equirect_vert,fragmentShader:$t.equirect_frag},distanceRGBA:{uniforms:mn([lt.common,lt.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$t.distanceRGBA_vert,fragmentShader:$t.distanceRGBA_frag},shadow:{uniforms:mn([lt.lights,lt.fog,{color:{value:new rt(0)},opacity:{value:1}}]),vertexShader:$t.shadow_vert,fragmentShader:$t.shadow_frag}};ui.physical={uniforms:mn([ui.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Yt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Yt},clearcoatNormalScale:{value:new bt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Yt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Yt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Yt},sheen:{value:0},sheenColor:{value:new rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Yt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Yt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Yt},transmissionSamplerSize:{value:new bt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Yt},attenuationDistance:{value:0},attenuationColor:{value:new rt(0)},specularColor:{value:new rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Yt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Yt},anisotropyVector:{value:new bt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Yt}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag};var sa={r:0,b:0,g:0},Ts=new yn,Px=new Jt;function Ix(n,t,e,i,s,r,o){let a=new rt(0),l=r===!0?0:1,c,d,h=null,u=0,p=null;function g(_){let v=_.isScene===!0?_.background:null;return v&&v.isTexture&&(v=(_.backgroundBlurriness>0?e:t).get(v)),v}function y(_){let v=!1,x=g(_);x===null?f(a,l):x&&x.isColor&&(f(x,1),v=!0);let S=n.xr.getEnvironmentBlendMode();S==="additive"?i.buffers.color.setClear(0,0,0,1,o):S==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||v)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(_,v){let x=g(v);x&&(x.isCubeTexture||x.mapping===Za)?(d===void 0&&(d=new mt(new Ne(1,1,1),new nn({name:"BackgroundCubeMaterial",uniforms:Cr(ui.backgroundCube.uniforms),vertexShader:ui.backgroundCube.vertexShader,fragmentShader:ui.backgroundCube.fragmentShader,side:en,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(S,w,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Ts.copy(v.backgroundRotation),Ts.x*=-1,Ts.y*=-1,Ts.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(Ts.y*=-1,Ts.z*=-1),d.material.uniforms.envMap.value=x,d.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(Px.makeRotationFromEuler(Ts)),d.material.toneMapped=oe.getTransfer(x.colorSpace)!==ge,(h!==x||u!==x.version||p!==n.toneMapping)&&(d.material.needsUpdate=!0,h=x,u=x.version,p=n.toneMapping),d.layers.enableAll(),_.unshift(d,d.geometry,d.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new mt(new ue(2,2),new nn({name:"BackgroundMaterial",uniforms:Cr(ui.background.uniforms),vertexShader:ui.background.vertexShader,fragmentShader:ui.background.fragmentShader,side:Ni,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=oe.getTransfer(x.colorSpace)!==ge,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,h=x,u=x.version,p=n.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function f(_,v){_.getRGB(sa,Jf(n)),i.buffers.color.setClear(sa.r,sa.g,sa.b,v,o)}return{getClearColor:function(){return a},setClearColor:function(_,v=1){a.set(_),l=v,f(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,f(a,l)},render:y,addToRenderList:m}}function Dx(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=u(null),r=s,o=!1;function a(b,A,D,I,z){let U=!1,N=h(I,D,A);r!==N&&(r=N,c(r.object)),U=p(b,I,D,z),U&&g(b,I,D,z),z!==null&&t.update(z,n.ELEMENT_ARRAY_BUFFER),(U||o)&&(o=!1,x(b,A,D,I),z!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function l(){return n.createVertexArray()}function c(b){return n.bindVertexArray(b)}function d(b){return n.deleteVertexArray(b)}function h(b,A,D){let I=D.wireframe===!0,z=i[b.id];z===void 0&&(z={},i[b.id]=z);let U=z[A.id];U===void 0&&(U={},z[A.id]=U);let N=U[I];return N===void 0&&(N=u(l()),U[I]=N),N}function u(b){let A=[],D=[],I=[];for(let z=0;z<e;z++)A[z]=0,D[z]=0,I[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:D,attributeDivisors:I,object:b,attributes:{},index:null}}function p(b,A,D,I){let z=r.attributes,U=A.attributes,N=0,W=D.getAttributes();for(let F in W)if(W[F].location>=0){let Q=z[F],ct=U[F];if(ct===void 0&&(F==="instanceMatrix"&&b.instanceMatrix&&(ct=b.instanceMatrix),F==="instanceColor"&&b.instanceColor&&(ct=b.instanceColor)),Q===void 0||Q.attribute!==ct||ct&&Q.data!==ct.data)return!0;N++}return r.attributesNum!==N||r.index!==I}function g(b,A,D,I){let z={},U=A.attributes,N=0,W=D.getAttributes();for(let F in W)if(W[F].location>=0){let Q=U[F];Q===void 0&&(F==="instanceMatrix"&&b.instanceMatrix&&(Q=b.instanceMatrix),F==="instanceColor"&&b.instanceColor&&(Q=b.instanceColor));let ct={};ct.attribute=Q,Q&&Q.data&&(ct.data=Q.data),z[F]=ct,N++}r.attributes=z,r.attributesNum=N,r.index=I}function y(){let b=r.newAttributes;for(let A=0,D=b.length;A<D;A++)b[A]=0}function m(b){f(b,0)}function f(b,A){let D=r.newAttributes,I=r.enabledAttributes,z=r.attributeDivisors;D[b]=1,I[b]===0&&(n.enableVertexAttribArray(b),I[b]=1),z[b]!==A&&(n.vertexAttribDivisor(b,A),z[b]=A)}function _(){let b=r.newAttributes,A=r.enabledAttributes;for(let D=0,I=A.length;D<I;D++)A[D]!==b[D]&&(n.disableVertexAttribArray(D),A[D]=0)}function v(b,A,D,I,z,U,N){N===!0?n.vertexAttribIPointer(b,A,D,z,U):n.vertexAttribPointer(b,A,D,I,z,U)}function x(b,A,D,I){y();let z=I.attributes,U=D.getAttributes(),N=A.defaultAttributeValues;for(let W in U){let F=U[W];if(F.location>=0){let Y=z[W];if(Y===void 0&&(W==="instanceMatrix"&&b.instanceMatrix&&(Y=b.instanceMatrix),W==="instanceColor"&&b.instanceColor&&(Y=b.instanceColor)),Y!==void 0){let Q=Y.normalized,ct=Y.itemSize,Mt=t.get(Y);if(Mt===void 0)continue;let Lt=Mt.buffer,$=Mt.type,it=Mt.bytesPerElement,yt=$===n.INT||$===n.UNSIGNED_INT||Y.gpuType===th;if(Y.isInterleavedBufferAttribute){let at=Y.data,Nt=at.stride,Ht=Y.offset;if(at.isInstancedInterleavedBuffer){for(let Wt=0;Wt<F.locationSize;Wt++)f(F.location+Wt,at.meshPerAttribute);b.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let Wt=0;Wt<F.locationSize;Wt++)m(F.location+Wt);n.bindBuffer(n.ARRAY_BUFFER,Lt);for(let Wt=0;Wt<F.locationSize;Wt++)v(F.location+Wt,ct/F.locationSize,$,Q,Nt*it,(Ht+ct/F.locationSize*Wt)*it,yt)}else{if(Y.isInstancedBufferAttribute){for(let at=0;at<F.locationSize;at++)f(F.location+at,Y.meshPerAttribute);b.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let at=0;at<F.locationSize;at++)m(F.location+at);n.bindBuffer(n.ARRAY_BUFFER,Lt);for(let at=0;at<F.locationSize;at++)v(F.location+at,ct/F.locationSize,$,Q,ct*it,ct/F.locationSize*at*it,yt)}}else if(N!==void 0){let Q=N[W];if(Q!==void 0)switch(Q.length){case 2:n.vertexAttrib2fv(F.location,Q);break;case 3:n.vertexAttrib3fv(F.location,Q);break;case 4:n.vertexAttrib4fv(F.location,Q);break;default:n.vertexAttrib1fv(F.location,Q)}}}}_()}function S(){C();for(let b in i){let A=i[b];for(let D in A){let I=A[D];for(let z in I)d(I[z].object),delete I[z];delete A[D]}delete i[b]}}function w(b){if(i[b.id]===void 0)return;let A=i[b.id];for(let D in A){let I=A[D];for(let z in I)d(I[z].object),delete I[z];delete A[D]}delete i[b.id]}function E(b){for(let A in i){let D=i[A];if(D[b.id]===void 0)continue;let I=D[b.id];for(let z in I)d(I[z].object),delete I[z];delete D[b.id]}}function C(){M(),o=!0,r!==s&&(r=s,c(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:M,dispose:S,releaseStatesOfGeometry:w,releaseStatesOfProgram:E,initAttributes:y,enableAttribute:m,disableUnusedAttributes:_}}function Lx(n,t,e){let i;function s(c){i=c}function r(c,d){n.drawArrays(i,c,d),e.update(d,i,1)}function o(c,d,h){h!==0&&(n.drawArraysInstanced(i,c,d,h),e.update(d,i,h))}function a(c,d,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,d,0,h);let p=0;for(let g=0;g<h;g++)p+=d[g];e.update(p,i,1)}function l(c,d,h,u){if(h===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)o(c[g],d[g],u[g]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,d,0,u,0,h);let g=0;for(let y=0;y<h;y++)g+=d[y]*u[y];e.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Ux(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let E=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(E){return!(E!==Qn&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){let C=E===wo&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==zi&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==fi&&!C)}function l(E){if(E==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",d=l(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let h=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),_=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),v=n.getParameter(n.MAX_VARYING_VECTORS),x=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),S=g>0,w=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:u,maxTextures:p,maxVertexTextures:g,maxTextureSize:y,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:_,maxVaryings:v,maxFragmentUniforms:x,vertexTextures:S,maxSamples:w}}function Nx(n){let t=this,e=null,i=0,s=!1,r=!1,o=new Ii,a=new Yt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){let p=h.length!==0||u||i!==0||s;return s=u,i=h.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){e=d(h,u,0)},this.setState=function(h,u,p){let g=h.clippingPlanes,y=h.clipIntersection,m=h.clipShadows,f=n.get(h);if(!s||g===null||g.length===0||r&&!m)r?d(null):c();else{let _=r?0:i,v=_*4,x=f.clippingState||null;l.value=x,x=d(g,u,v,p);for(let S=0;S!==v;++S)x[S]=e[S];f.clippingState=x,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function d(h,u,p,g){let y=h!==null?h.length:0,m=null;if(y!==0){if(m=l.value,g!==!0||m===null){let f=p+y*4,_=u.matrixWorldInverse;a.getNormalMatrix(_),(m===null||m.length<f)&&(m=new Float32Array(f));for(let v=0,x=p;v!==y;++v,x+=4)o.copy(h[v]).applyMatrix4(_,a),o.normal.toArray(m,x),m[x+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,m}}function zx(n){let t=new WeakMap;function e(o,a){return a===Uc?o.mapping=Sr:a===Nc&&(o.mapping=Tr),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===Uc||a===Nc)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new gu(l.height);return c.fromEquirectangularTexture(n,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}var Da=class extends Pa{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,o=i+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=d*this.view.offsetY,l=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},_r=4,tf=[.125,.215,.35,.446,.526,.582],Ps=20,dc=new Da,ef=new rt,fc=null,pc=0,mc=0,gc=!1,Rs=(1+Math.sqrt(5))/2,pr=1/Rs,nf=[new P(-Rs,pr,0),new P(Rs,pr,0),new P(-pr,0,Rs),new P(pr,0,Rs),new P(0,Rs,-pr),new P(0,Rs,pr),new P(-1,1,-1),new P(1,1,-1),new P(-1,1,1),new P(1,1,1)],La=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100){fc=this._renderer.getRenderTarget(),pc=this._renderer.getActiveCubeFace(),mc=this._renderer.getActiveMipmapLevel(),gc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=of(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=rf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(fc,pc,mc),this._renderer.xr.enabled=gc,t.scissorTest=!1,ra(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Sr||t.mapping===Tr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),fc=this._renderer.getRenderTarget(),pc=this._renderer.getActiveCubeFace(),mc=this._renderer.getActiveMipmapLevel(),gc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Bn,minFilter:Bn,generateMipmaps:!1,type:wo,format:Qn,colorSpace:Ur,depthBuffer:!1},s=sf(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=sf(t,e,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Fx(r)),this._blurMaterial=Ox(r,t,e)}return s}_compileMaterial(t){let e=new mt(this._lodPlanes[0],t);this._renderer.compile(e,dc)}_sceneToCubeUV(t,e,i,s){let a=new un(90,1,e,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,u=d.toneMapping;d.getClearColor(ef),d.toneMapping=as,d.autoClear=!1;let p=new ve({name:"PMREM.Background",side:en,depthWrite:!1,depthTest:!1}),g=new mt(new Ne,p),y=!1,m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,y=!0):(p.color.copy(ef),y=!0);for(let f=0;f<6;f++){let _=f%3;_===0?(a.up.set(0,l[f],0),a.lookAt(c[f],0,0)):_===1?(a.up.set(0,0,l[f]),a.lookAt(0,c[f],0)):(a.up.set(0,l[f],0),a.lookAt(0,0,c[f]));let v=this._cubeSize;ra(s,_*v,f>2?v:0,v,v),d.setRenderTarget(s),y&&d.render(g,a),d.render(t,a)}g.geometry.dispose(),g.material.dispose(),d.toneMapping=u,d.autoClear=h,t.background=m}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===Sr||t.mapping===Tr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=of()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=rf());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new mt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;ra(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(o,dc)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=nf[(s-r-1)%nf.length];this._blur(t,r-1,r,o,a)}e.autoClear=i}_blur(t,e,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let d=3,h=new mt(this._lodPlanes[s],c),u=c.uniforms,p=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Ps-1),y=r/g,m=isFinite(r)?1+Math.floor(d*y):Ps;m>Ps&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ps}`);let f=[],_=0;for(let E=0;E<Ps;++E){let C=E/y,M=Math.exp(-C*C/2);f.push(M),E===0?_+=M:E<m&&(_+=2*M)}for(let E=0;E<f.length;E++)f[E]=f[E]/_;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=f,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);let{_lodMax:v}=this;u.dTheta.value=g,u.mipInt.value=v-i;let x=this._sizeLods[s],S=3*x*(s>v-_r?s-v+_r:0),w=4*(this._cubeSize-x);ra(e,S,w,3*x,2*x),l.setRenderTarget(e),l.render(h,dc)}};function Fx(n){let t=[],e=[],i=[],s=n,r=n-_r+1+tf.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>n-_r?l=tf[o-n+_r-1]:o===0&&(l=0),i.push(l);let c=1/(a-2),d=-c,h=1+c,u=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,g=6,y=3,m=2,f=1,_=new Float32Array(y*g*p),v=new Float32Array(m*g*p),x=new Float32Array(f*g*p);for(let w=0;w<p;w++){let E=w%3*2/3-1,C=w>2?0:-1,M=[E,C,0,E+2/3,C,0,E+2/3,C+1,0,E,C,0,E+2/3,C+1,0,E,C+1,0];_.set(M,y*g*w),v.set(u,m*g*w);let b=[w,w,w,w,w,w];x.set(b,f*g*w)}let S=new Me;S.setAttribute("position",new Zt(_,y)),S.setAttribute("uv",new Zt(v,m)),S.setAttribute("faceIndex",new Zt(x,f)),t.push(S),s>_r&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function sf(n,t,e){let i=new Fi(n,t,e);return i.texture.mapping=Za,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ra(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function Ox(n,t,e){let i=new Float32Array(Ps),s=new P(0,1,0);return new nn({name:"SphericalGaussianBlur",defines:{n:Ps,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:lh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:os,depthTest:!1,depthWrite:!1})}function rf(){return new nn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:lh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:os,depthTest:!1,depthWrite:!1})}function of(){return new nn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:lh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:os,depthTest:!1,depthWrite:!1})}function lh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function kx(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){let l=a.mapping,c=l===Uc||l===Nc,d=l===Sr||l===Tr;if(c||d){let h=t.get(a),u=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new La(n)),h=c?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{let p=a.image;return c&&p&&p.height>0||d&&p&&s(p)?(e===null&&(e=new La(n)),h=c?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let l=0,c=6;for(let d=0;d<c;d++)a[d]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function Bx(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&uo("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function Hx(n,t,e,i){let s={},r=new WeakMap;function o(h){let u=h.target;u.index!==null&&t.remove(u.index);for(let g in u.attributes)t.remove(u.attributes[g]);for(let g in u.morphAttributes){let y=u.morphAttributes[g];for(let m=0,f=y.length;m<f;m++)t.remove(y[m])}u.removeEventListener("dispose",o),delete s[u.id];let p=r.get(u);p&&(t.remove(p),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,e.memory.geometries++),u}function l(h){let u=h.attributes;for(let g in u)t.update(u[g],n.ARRAY_BUFFER);let p=h.morphAttributes;for(let g in p){let y=p[g];for(let m=0,f=y.length;m<f;m++)t.update(y[m],n.ARRAY_BUFFER)}}function c(h){let u=[],p=h.index,g=h.attributes.position,y=0;if(p!==null){let _=p.array;y=p.version;for(let v=0,x=_.length;v<x;v+=3){let S=_[v+0],w=_[v+1],E=_[v+2];u.push(S,w,w,E,E,S)}}else if(g!==void 0){let _=g.array;y=g.version;for(let v=0,x=_.length/3-1;v<x;v+=3){let S=v+0,w=v+1,E=v+2;u.push(S,w,w,E,E,S)}}else return;let m=new($f(u)?Ca:Ra)(u,1);m.version=y;let f=r.get(h);f&&t.remove(f),r.set(h,m)}function d(h){let u=r.get(h);if(u){let p=h.index;p!==null&&u.version<p.version&&c(h)}else c(h);return r.get(h)}return{get:a,update:l,getWireframeAttribute:d}}function Vx(n,t,e){let i;function s(u){i=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,p){n.drawElements(i,p,r,u*o),e.update(p,i,1)}function c(u,p,g){g!==0&&(n.drawElementsInstanced(i,p,r,u*o,g),e.update(p,i,g))}function d(u,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,u,0,g);let m=0;for(let f=0;f<g;f++)m+=p[f];e.update(m,i,1)}function h(u,p,g,y){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<u.length;f++)c(u[f]/o,p[f],y[f]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,r,u,0,y,0,g);let f=0;for(let _=0;_<g;_++)f+=p[_]*y[_];e.update(f,i,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function Gx(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function Wx(n,t,e){let i=new WeakMap,s=new xe;function r(o,a,l){let c=o.morphTargetInfluences,d=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=d!==void 0?d.length:0,u=i.get(a);if(u===void 0||u.count!==h){let M=function(){E.dispose(),i.delete(a),a.removeEventListener("dispose",M)};u!==void 0&&u.texture.dispose();let p=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],v=0;p===!0&&(v=1),g===!0&&(v=2),y===!0&&(v=3);let x=a.attributes.position.count*v,S=1;x>t.maxTextureSize&&(S=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);let w=new Float32Array(x*S*4*h),E=new Ta(w,x,S,h);E.type=fi,E.needsUpdate=!0;let C=v*4;for(let b=0;b<h;b++){let A=m[b],D=f[b],I=_[b],z=x*S*4*b;for(let U=0;U<A.count;U++){let N=U*C;p===!0&&(s.fromBufferAttribute(A,U),w[z+N+0]=s.x,w[z+N+1]=s.y,w[z+N+2]=s.z,w[z+N+3]=0),g===!0&&(s.fromBufferAttribute(D,U),w[z+N+4]=s.x,w[z+N+5]=s.y,w[z+N+6]=s.z,w[z+N+7]=0),y===!0&&(s.fromBufferAttribute(I,U),w[z+N+8]=s.x,w[z+N+9]=s.y,w[z+N+10]=s.z,w[z+N+11]=I.itemSize===4?s.w:1)}}u={count:h,texture:E,size:new bt(x,S)},i.set(a,u),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let p=0;for(let y=0;y<c.length;y++)p+=c[y];let g=a.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:r}}function Xx(n,t,e,i){let s=new WeakMap;function r(l){let c=i.render.frame,d=l.geometry,h=t.get(l,d);if(s.get(h)!==c&&(t.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let u=l.skeleton;s.get(u)!==c&&(u.update(),s.set(u,c))}return h}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}var Ua=class extends bn{constructor(t,e,i,s,r,o,a,l,c,d=Mr){if(d!==Mr&&d!==Rr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&d===Mr&&(i=Is),i===void 0&&d===Rr&&(i=Ar),super(null,s,r,o,a,l,d,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Pn,this.minFilter=l!==void 0?l:Pn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Qf=new bn,af=new Ua(1,1),tp=new Ta,ep=new pu,np=new Ia,lf=[],cf=[],uf=new Float32Array(16),hf=new Float32Array(9),df=new Float32Array(4);function Nr(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=lf[s];if(r===void 0&&(r=new Float32Array(s),lf[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function qe(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ye(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function ja(n,t){let e=cf[t];e===void 0&&(e=new Int32Array(t),cf[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function qx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function Yx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(qe(e,t))return;n.uniform2fv(this.addr,t),Ye(e,t)}}function Kx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(qe(e,t))return;n.uniform3fv(this.addr,t),Ye(e,t)}}function $x(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(qe(e,t))return;n.uniform4fv(this.addr,t),Ye(e,t)}}function Zx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(qe(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ye(e,t)}else{if(qe(e,i))return;df.set(i),n.uniformMatrix2fv(this.addr,!1,df),Ye(e,i)}}function Jx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(qe(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ye(e,t)}else{if(qe(e,i))return;hf.set(i),n.uniformMatrix3fv(this.addr,!1,hf),Ye(e,i)}}function jx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(qe(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ye(e,t)}else{if(qe(e,i))return;uf.set(i),n.uniformMatrix4fv(this.addr,!1,uf),Ye(e,i)}}function Qx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function t1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(qe(e,t))return;n.uniform2iv(this.addr,t),Ye(e,t)}}function e1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(qe(e,t))return;n.uniform3iv(this.addr,t),Ye(e,t)}}function n1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(qe(e,t))return;n.uniform4iv(this.addr,t),Ye(e,t)}}function i1(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function s1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(qe(e,t))return;n.uniform2uiv(this.addr,t),Ye(e,t)}}function r1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(qe(e,t))return;n.uniform3uiv(this.addr,t),Ye(e,t)}}function o1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(qe(e,t))return;n.uniform4uiv(this.addr,t),Ye(e,t)}}function a1(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(af.compareFunction=Kf,r=af):r=Qf,e.setTexture2D(t||r,s)}function l1(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||ep,s)}function c1(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||np,s)}function u1(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||tp,s)}function h1(n){switch(n){case 5126:return qx;case 35664:return Yx;case 35665:return Kx;case 35666:return $x;case 35674:return Zx;case 35675:return Jx;case 35676:return jx;case 5124:case 35670:return Qx;case 35667:case 35671:return t1;case 35668:case 35672:return e1;case 35669:case 35673:return n1;case 5125:return i1;case 36294:return s1;case 36295:return r1;case 36296:return o1;case 35678:case 36198:case 36298:case 36306:case 35682:return a1;case 35679:case 36299:case 36307:return l1;case 35680:case 36300:case 36308:case 36293:return c1;case 36289:case 36303:case 36311:case 36292:return u1}}function d1(n,t){n.uniform1fv(this.addr,t)}function f1(n,t){let e=Nr(t,this.size,2);n.uniform2fv(this.addr,e)}function p1(n,t){let e=Nr(t,this.size,3);n.uniform3fv(this.addr,e)}function m1(n,t){let e=Nr(t,this.size,4);n.uniform4fv(this.addr,e)}function g1(n,t){let e=Nr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function y1(n,t){let e=Nr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function x1(n,t){let e=Nr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function v1(n,t){n.uniform1iv(this.addr,t)}function _1(n,t){n.uniform2iv(this.addr,t)}function M1(n,t){n.uniform3iv(this.addr,t)}function b1(n,t){n.uniform4iv(this.addr,t)}function w1(n,t){n.uniform1uiv(this.addr,t)}function E1(n,t){n.uniform2uiv(this.addr,t)}function S1(n,t){n.uniform3uiv(this.addr,t)}function T1(n,t){n.uniform4uiv(this.addr,t)}function A1(n,t,e){let i=this.cache,s=t.length,r=ja(e,s);qe(i,r)||(n.uniform1iv(this.addr,r),Ye(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Qf,r[o])}function R1(n,t,e){let i=this.cache,s=t.length,r=ja(e,s);qe(i,r)||(n.uniform1iv(this.addr,r),Ye(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||ep,r[o])}function C1(n,t,e){let i=this.cache,s=t.length,r=ja(e,s);qe(i,r)||(n.uniform1iv(this.addr,r),Ye(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||np,r[o])}function P1(n,t,e){let i=this.cache,s=t.length,r=ja(e,s);qe(i,r)||(n.uniform1iv(this.addr,r),Ye(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||tp,r[o])}function I1(n){switch(n){case 5126:return d1;case 35664:return f1;case 35665:return p1;case 35666:return m1;case 35674:return g1;case 35675:return y1;case 35676:return x1;case 5124:case 35670:return v1;case 35667:case 35671:return _1;case 35668:case 35672:return M1;case 35669:case 35673:return b1;case 5125:return w1;case 36294:return E1;case 36295:return S1;case 36296:return T1;case 35678:case 36198:case 36298:case 36306:case 35682:return A1;case 35679:case 36299:case 36307:return R1;case 35680:case 36300:case 36308:case 36293:return C1;case 36289:case 36303:case 36311:case 36292:return P1}}var yu=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=h1(e.type)}},xu=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=I1(e.type)}},vu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],i)}}},yc=/(\w+)(\])?(\[|\.)?/g;function ff(n,t){n.seq.push(t),n.map[t.id]=t}function D1(n,t,e){let i=n.name,s=i.length;for(yc.lastIndex=0;;){let r=yc.exec(i),o=yc.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){ff(e,c===void 0?new yu(a,n,t):new xu(a,n,t));break}else{let h=e.map[a];h===void 0&&(h=new vu(a),ff(e,h)),e=h}}}var wr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);D1(r,o,this)}}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&i.push(o)}return i}};function pf(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var L1=37297,U1=0;function N1(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var mf=new Yt;function z1(n){oe._getMatrix(mf,oe.workingColorSpace,n);let t=`mat3( ${mf.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(n)){case Ja:return[t,"LinearTransferOETF"];case ge:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function gf(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),s=n.getShaderInfoLog(t).trim();if(i&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+N1(n.getShaderSource(t),o)}else return s}function F1(n,t){let e=z1(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function O1(n,t){let e;switch(t){case um:e="Linear";break;case hm:e="Reinhard";break;case dm:e="Cineon";break;case Qu:e="ACESFilmic";break;case pm:e="AgX";break;case mm:e="Neutral";break;case fm:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var oa=new P;function k1(){oe.getLuminanceCoefficients(oa);let n=oa.x.toFixed(4),t=oa.y.toFixed(4),e=oa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function B1(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ho).join(`
`)}function H1(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function V1(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function ho(n){return n!==""}function yf(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function xf(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var G1=/^[ \t]*#include +<([\w\d./]+)>/gm;function _u(n){return n.replace(G1,X1)}var W1=new Map;function X1(n,t){let e=$t[t];if(e===void 0){let i=W1.get(t);if(i!==void 0)e=$t[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return _u(e)}var q1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vf(n){return n.replace(q1,Y1)}function Y1(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function _f(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function K1(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Ff?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Ju?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Pi&&(t="SHADOWMAP_TYPE_VSM"),t}function $1(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Sr:case Tr:t="ENVMAP_TYPE_CUBE";break;case Za:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Z1(n){let t="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===Tr&&(t="ENVMAP_MODE_REFRACTION"),t}function J1(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case ju:t="ENVMAP_BLENDING_MULTIPLY";break;case lm:t="ENVMAP_BLENDING_MIX";break;case cm:t="ENVMAP_BLENDING_ADD";break}return t}function j1(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Q1(n,t,e,i){let s=n.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=K1(e),c=$1(e),d=Z1(e),h=J1(e),u=j1(e),p=B1(e),g=H1(r),y=s.createProgram(),m,f,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ho).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ho).join(`
`),f.length>0&&(f+=`
`)):(m=[_f(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+d:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ho).join(`
`),f=[_f(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+d:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==as?"#define TONE_MAPPING":"",e.toneMapping!==as?$t.tonemapping_pars_fragment:"",e.toneMapping!==as?O1("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",$t.colorspace_pars_fragment,F1("linearToOutputTexel",e.outputColorSpace),k1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ho).join(`
`)),o=_u(o),o=yf(o,e),o=xf(o,e),a=_u(a),a=yf(a,e),a=xf(a,e),o=vf(o),a=vf(a),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",e.glslVersion===Ld?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ld?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let v=_+m+o,x=_+f+a,S=pf(s,s.VERTEX_SHADER,v),w=pf(s,s.FRAGMENT_SHADER,x);s.attachShader(y,S),s.attachShader(y,w),e.index0AttributeName!==void 0?s.bindAttribLocation(y,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function E(A){if(n.debug.checkShaderErrors){let D=s.getProgramInfoLog(y).trim(),I=s.getShaderInfoLog(S).trim(),z=s.getShaderInfoLog(w).trim(),U=!0,N=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(U=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,y,S,w);else{let W=gf(s,S,"vertex"),F=gf(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+D+`
`+W+`
`+F)}else D!==""?console.warn("THREE.WebGLProgram: Program Info Log:",D):(I===""||z==="")&&(N=!1);N&&(A.diagnostics={runnable:U,programLog:D,vertexShader:{log:I,prefix:m},fragmentShader:{log:z,prefix:f}})}s.deleteShader(S),s.deleteShader(w),C=new wr(s,y),M=V1(s,y)}let C;this.getUniforms=function(){return C===void 0&&E(this),C};let M;this.getAttributes=function(){return M===void 0&&E(this),M};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(y,L1)),b},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=U1++,this.cacheKey=t,this.usedTimes=1,this.program=y,this.vertexShader=S,this.fragmentShader=w,this}var tv=0,Mu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new bu(t),e.set(t,i)),i}},bu=class{constructor(t){this.id=tv++,this.code=t,this.usedTimes=0}};function ev(n,t,e,i,s,r,o){let a=new Aa,l=new Mu,c=new Set,d=[],h=s.logarithmicDepthBuffer,u=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(M){return c.add(M),M===0?"uv":`uv${M}`}function m(M,b,A,D,I){let z=D.fog,U=I.geometry,N=M.isMeshStandardMaterial?D.environment:null,W=(M.isMeshStandardMaterial?e:t).get(M.envMap||N),F=W&&W.mapping===Za?W.image.height:null,Y=g[M.type];M.precision!==null&&(p=s.getMaxPrecision(M.precision),p!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",p,"instead."));let Q=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ct=Q!==void 0?Q.length:0,Mt=0;U.morphAttributes.position!==void 0&&(Mt=1),U.morphAttributes.normal!==void 0&&(Mt=2),U.morphAttributes.color!==void 0&&(Mt=3);let Lt,$,it,yt;if(Y){let pe=ui[Y];Lt=pe.vertexShader,$=pe.fragmentShader}else Lt=M.vertexShader,$=M.fragmentShader,l.update(M),it=l.getVertexShaderID(M),yt=l.getFragmentShaderID(M);let at=n.getRenderTarget(),Nt=n.state.buffers.depth.getReversed(),Ht=I.isInstancedMesh===!0,Wt=I.isBatchedMesh===!0,Re=!!M.map,se=!!M.matcap,Be=!!W,H=!!M.aoMap,Fn=!!M.lightMap,te=!!M.bumpMap,ee=!!M.normalMap,Ft=!!M.displacementMap,Ce=!!M.emissiveMap,zt=!!M.metalnessMap,L=!!M.roughnessMap,T=M.anisotropy>0,G=M.clearcoat>0,J=M.dispersion>0,nt=M.iridescence>0,Z=M.sheen>0,Ct=M.transmission>0,ht=T&&!!M.anisotropyMap,xt=G&&!!M.clearcoatMap,re=G&&!!M.clearcoatNormalMap,st=G&&!!M.clearcoatRoughnessMap,vt=nt&&!!M.iridescenceMap,kt=nt&&!!M.iridescenceThicknessMap,Vt=Z&&!!M.sheenColorMap,_t=Z&&!!M.sheenRoughnessMap,ne=!!M.specularMap,Kt=!!M.specularColorMap,Se=!!M.specularIntensityMap,O=Ct&&!!M.transmissionMap,ut=Ct&&!!M.thicknessMap,K=!!M.gradientMap,j=!!M.alphaMap,pt=M.alphaTest>0,dt=!!M.alphaHash,Xt=!!M.extensions,Oe=as;M.toneMapped&&(at===null||at.isXRRenderTarget===!0)&&(Oe=n.toneMapping);let on={shaderID:Y,shaderType:M.type,shaderName:M.name,vertexShader:Lt,fragmentShader:$,defines:M.defines,customVertexShaderID:it,customFragmentShaderID:yt,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:p,batching:Wt,batchingColor:Wt&&I._colorsTexture!==null,instancing:Ht,instancingColor:Ht&&I.instanceColor!==null,instancingMorph:Ht&&I.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:at===null?n.outputColorSpace:at.isXRRenderTarget===!0?at.texture.colorSpace:Ur,alphaToCoverage:!!M.alphaToCoverage,map:Re,matcap:se,envMap:Be,envMapMode:Be&&W.mapping,envMapCubeUVHeight:F,aoMap:H,lightMap:Fn,bumpMap:te,normalMap:ee,displacementMap:u&&Ft,emissiveMap:Ce,normalMapObjectSpace:ee&&M.normalMapType===vm,normalMapTangentSpace:ee&&M.normalMapType===ah,metalnessMap:zt,roughnessMap:L,anisotropy:T,anisotropyMap:ht,clearcoat:G,clearcoatMap:xt,clearcoatNormalMap:re,clearcoatRoughnessMap:st,dispersion:J,iridescence:nt,iridescenceMap:vt,iridescenceThicknessMap:kt,sheen:Z,sheenColorMap:Vt,sheenRoughnessMap:_t,specularMap:ne,specularColorMap:Kt,specularIntensityMap:Se,transmission:Ct,transmissionMap:O,thicknessMap:ut,gradientMap:K,opaque:M.transparent===!1&&M.blending===Hn&&M.alphaToCoverage===!1,alphaMap:j,alphaTest:pt,alphaHash:dt,combine:M.combine,mapUv:Re&&y(M.map.channel),aoMapUv:H&&y(M.aoMap.channel),lightMapUv:Fn&&y(M.lightMap.channel),bumpMapUv:te&&y(M.bumpMap.channel),normalMapUv:ee&&y(M.normalMap.channel),displacementMapUv:Ft&&y(M.displacementMap.channel),emissiveMapUv:Ce&&y(M.emissiveMap.channel),metalnessMapUv:zt&&y(M.metalnessMap.channel),roughnessMapUv:L&&y(M.roughnessMap.channel),anisotropyMapUv:ht&&y(M.anisotropyMap.channel),clearcoatMapUv:xt&&y(M.clearcoatMap.channel),clearcoatNormalMapUv:re&&y(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:st&&y(M.clearcoatRoughnessMap.channel),iridescenceMapUv:vt&&y(M.iridescenceMap.channel),iridescenceThicknessMapUv:kt&&y(M.iridescenceThicknessMap.channel),sheenColorMapUv:Vt&&y(M.sheenColorMap.channel),sheenRoughnessMapUv:_t&&y(M.sheenRoughnessMap.channel),specularMapUv:ne&&y(M.specularMap.channel),specularColorMapUv:Kt&&y(M.specularColorMap.channel),specularIntensityMapUv:Se&&y(M.specularIntensityMap.channel),transmissionMapUv:O&&y(M.transmissionMap.channel),thicknessMapUv:ut&&y(M.thicknessMap.channel),alphaMapUv:j&&y(M.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(ee||T),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!U.attributes.uv&&(Re||j),fog:!!z,useFog:M.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Nt,skinning:I.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ct,morphTextureStride:Mt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:n.shadowMap.enabled&&A.length>0,shadowMapType:n.shadowMap.type,toneMapping:Oe,decodeVideoTexture:Re&&M.map.isVideoTexture===!0&&oe.getTransfer(M.map.colorSpace)===ge,decodeVideoTextureEmissive:Ce&&M.emissiveMap.isVideoTexture===!0&&oe.getTransfer(M.emissiveMap.colorSpace)===ge,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===jt,flipSided:M.side===en,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Xt&&M.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xt&&M.extensions.multiDraw===!0||Wt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return on.vertexUv1s=c.has(1),on.vertexUv2s=c.has(2),on.vertexUv3s=c.has(3),c.clear(),on}function f(M){let b=[];if(M.shaderID?b.push(M.shaderID):(b.push(M.customVertexShaderID),b.push(M.customFragmentShaderID)),M.defines!==void 0)for(let A in M.defines)b.push(A),b.push(M.defines[A]);return M.isRawShaderMaterial===!1&&(_(b,M),v(b,M),b.push(n.outputColorSpace)),b.push(M.customProgramCacheKey),b.join()}function _(M,b){M.push(b.precision),M.push(b.outputColorSpace),M.push(b.envMapMode),M.push(b.envMapCubeUVHeight),M.push(b.mapUv),M.push(b.alphaMapUv),M.push(b.lightMapUv),M.push(b.aoMapUv),M.push(b.bumpMapUv),M.push(b.normalMapUv),M.push(b.displacementMapUv),M.push(b.emissiveMapUv),M.push(b.metalnessMapUv),M.push(b.roughnessMapUv),M.push(b.anisotropyMapUv),M.push(b.clearcoatMapUv),M.push(b.clearcoatNormalMapUv),M.push(b.clearcoatRoughnessMapUv),M.push(b.iridescenceMapUv),M.push(b.iridescenceThicknessMapUv),M.push(b.sheenColorMapUv),M.push(b.sheenRoughnessMapUv),M.push(b.specularMapUv),M.push(b.specularColorMapUv),M.push(b.specularIntensityMapUv),M.push(b.transmissionMapUv),M.push(b.thicknessMapUv),M.push(b.combine),M.push(b.fogExp2),M.push(b.sizeAttenuation),M.push(b.morphTargetsCount),M.push(b.morphAttributeCount),M.push(b.numDirLights),M.push(b.numPointLights),M.push(b.numSpotLights),M.push(b.numSpotLightMaps),M.push(b.numHemiLights),M.push(b.numRectAreaLights),M.push(b.numDirLightShadows),M.push(b.numPointLightShadows),M.push(b.numSpotLightShadows),M.push(b.numSpotLightShadowsWithMaps),M.push(b.numLightProbes),M.push(b.shadowMapType),M.push(b.toneMapping),M.push(b.numClippingPlanes),M.push(b.numClipIntersection),M.push(b.depthPacking)}function v(M,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),M.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reverseDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),M.push(a.mask)}function x(M){let b=g[M.type],A;if(b){let D=ui[b];A=Xm.clone(D.uniforms)}else A=M.uniforms;return A}function S(M,b){let A;for(let D=0,I=d.length;D<I;D++){let z=d[D];if(z.cacheKey===b){A=z,++A.usedTimes;break}}return A===void 0&&(A=new Q1(n,b,M,r),d.push(A)),A}function w(M){if(--M.usedTimes===0){let b=d.indexOf(M);d[b]=d[d.length-1],d.pop(),M.destroy()}}function E(M){l.remove(M)}function C(){l.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:x,acquireProgram:S,releaseProgram:w,releaseShaderCache:E,programs:d,dispose:C}}function nv(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function iv(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Mf(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function bf(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(h,u,p,g,y,m){let f=n[t];return f===void 0?(f={id:h.id,object:h,geometry:u,material:p,groupOrder:g,renderOrder:h.renderOrder,z:y,group:m},n[t]=f):(f.id=h.id,f.object=h,f.geometry=u,f.material=p,f.groupOrder=g,f.renderOrder=h.renderOrder,f.z=y,f.group=m),t++,f}function a(h,u,p,g,y,m){let f=o(h,u,p,g,y,m);p.transmission>0?i.push(f):p.transparent===!0?s.push(f):e.push(f)}function l(h,u,p,g,y,m){let f=o(h,u,p,g,y,m);p.transmission>0?i.unshift(f):p.transparent===!0?s.unshift(f):e.unshift(f)}function c(h,u){e.length>1&&e.sort(h||iv),i.length>1&&i.sort(u||Mf),s.length>1&&s.sort(u||Mf)}function d(){for(let h=t,u=n.length;h<u;h++){let p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:l,finish:d,sort:c}}function sv(){let n=new WeakMap;function t(i,s){let r=n.get(i),o;return r===void 0?(o=new bf,n.set(i,[o])):s>=r.length?(o=new bf,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function rv(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new P,color:new rt};break;case"SpotLight":e={position:new P,direction:new P,color:new rt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new rt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new rt,groundColor:new rt};break;case"RectAreaLight":e={color:new rt,position:new P,halfWidth:new P,halfHeight:new P};break}return n[t.id]=e,e}}}function ov(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var av=0;function lv(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function cv(n){let t=new rv,e=ov(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new P);let s=new P,r=new Jt,o=new Jt;function a(c){let d=0,h=0,u=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let p=0,g=0,y=0,m=0,f=0,_=0,v=0,x=0,S=0,w=0,E=0;c.sort(lv);for(let M=0,b=c.length;M<b;M++){let A=c[M],D=A.color,I=A.intensity,z=A.distance,U=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)d+=D.r*I,h+=D.g*I,u+=D.b*I;else if(A.isLightProbe){for(let N=0;N<9;N++)i.probe[N].addScaledVector(A.sh.coefficients[N],I);E++}else if(A.isDirectionalLight){let N=t.get(A);if(N.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){let W=A.shadow,F=e.get(A);F.shadowIntensity=W.intensity,F.shadowBias=W.bias,F.shadowNormalBias=W.normalBias,F.shadowRadius=W.radius,F.shadowMapSize=W.mapSize,i.directionalShadow[p]=F,i.directionalShadowMap[p]=U,i.directionalShadowMatrix[p]=A.shadow.matrix,_++}i.directional[p]=N,p++}else if(A.isSpotLight){let N=t.get(A);N.position.setFromMatrixPosition(A.matrixWorld),N.color.copy(D).multiplyScalar(I),N.distance=z,N.coneCos=Math.cos(A.angle),N.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),N.decay=A.decay,i.spot[y]=N;let W=A.shadow;if(A.map&&(i.spotLightMap[S]=A.map,S++,W.updateMatrices(A),A.castShadow&&w++),i.spotLightMatrix[y]=W.matrix,A.castShadow){let F=e.get(A);F.shadowIntensity=W.intensity,F.shadowBias=W.bias,F.shadowNormalBias=W.normalBias,F.shadowRadius=W.radius,F.shadowMapSize=W.mapSize,i.spotShadow[y]=F,i.spotShadowMap[y]=U,x++}y++}else if(A.isRectAreaLight){let N=t.get(A);N.color.copy(D).multiplyScalar(I),N.halfWidth.set(A.width*.5,0,0),N.halfHeight.set(0,A.height*.5,0),i.rectArea[m]=N,m++}else if(A.isPointLight){let N=t.get(A);if(N.color.copy(A.color).multiplyScalar(A.intensity),N.distance=A.distance,N.decay=A.decay,A.castShadow){let W=A.shadow,F=e.get(A);F.shadowIntensity=W.intensity,F.shadowBias=W.bias,F.shadowNormalBias=W.normalBias,F.shadowRadius=W.radius,F.shadowMapSize=W.mapSize,F.shadowCameraNear=W.camera.near,F.shadowCameraFar=W.camera.far,i.pointShadow[g]=F,i.pointShadowMap[g]=U,i.pointShadowMatrix[g]=A.shadow.matrix,v++}i.point[g]=N,g++}else if(A.isHemisphereLight){let N=t.get(A);N.skyColor.copy(A.color).multiplyScalar(I),N.groundColor.copy(A.groundColor).multiplyScalar(I),i.hemi[f]=N,f++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=lt.LTC_FLOAT_1,i.rectAreaLTC2=lt.LTC_FLOAT_2):(i.rectAreaLTC1=lt.LTC_HALF_1,i.rectAreaLTC2=lt.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=u;let C=i.hash;(C.directionalLength!==p||C.pointLength!==g||C.spotLength!==y||C.rectAreaLength!==m||C.hemiLength!==f||C.numDirectionalShadows!==_||C.numPointShadows!==v||C.numSpotShadows!==x||C.numSpotMaps!==S||C.numLightProbes!==E)&&(i.directional.length=p,i.spot.length=y,i.rectArea.length=m,i.point.length=g,i.hemi.length=f,i.directionalShadow.length=_,i.directionalShadowMap.length=_,i.pointShadow.length=v,i.pointShadowMap.length=v,i.spotShadow.length=x,i.spotShadowMap.length=x,i.directionalShadowMatrix.length=_,i.pointShadowMatrix.length=v,i.spotLightMatrix.length=x+S-w,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=w,i.numLightProbes=E,C.directionalLength=p,C.pointLength=g,C.spotLength=y,C.rectAreaLength=m,C.hemiLength=f,C.numDirectionalShadows=_,C.numPointShadows=v,C.numSpotShadows=x,C.numSpotMaps=S,C.numLightProbes=E,i.version=av++)}function l(c,d){let h=0,u=0,p=0,g=0,y=0,m=d.matrixWorldInverse;for(let f=0,_=c.length;f<_;f++){let v=c[f];if(v.isDirectionalLight){let x=i.directional[h];x.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),h++}else if(v.isSpotLight){let x=i.spot[p];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),p++}else if(v.isRectAreaLight){let x=i.rectArea[g];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),o.identity(),r.copy(v.matrixWorld),r.premultiply(m),o.extractRotation(r),x.halfWidth.set(v.width*.5,0,0),x.halfHeight.set(0,v.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),g++}else if(v.isPointLight){let x=i.point[u];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),u++}else if(v.isHemisphereLight){let x=i.hemi[y];x.direction.setFromMatrixPosition(v.matrixWorld),x.direction.transformDirection(m),y++}}}return{setup:a,setupView:l,state:i}}function wf(n){let t=new cv(n),e=[],i=[];function s(d){c.camera=d,e.length=0,i.length=0}function r(d){e.push(d)}function o(d){i.push(d)}function a(){t.setup(e)}function l(d){t.setupView(e,d)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function uv(n){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new wf(n),t.set(s,[a])):r>=o.length?(a=new wf(n),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var wu=class extends ti{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=ym,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Eu=class extends ti{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},hv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,dv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function fv(n,t,e){let i=new xo,s=new bt,r=new bt,o=new xe,a=new wu({depthPacking:xm}),l=new Eu,c={},d=e.maxTextureSize,h={[Ni]:en,[en]:Ni,[jt]:jt},u=new nn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new bt},radius:{value:4}},vertexShader:hv,fragmentShader:dv}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let g=new Me;g.setAttribute("position",new Zt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new mt(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ff;let f=this.type;this.render=function(w,E,C){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;let M=n.getRenderTarget(),b=n.getActiveCubeFace(),A=n.getActiveMipmapLevel(),D=n.state;D.setBlending(os),D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let I=f!==Pi&&this.type===Pi,z=f===Pi&&this.type!==Pi;for(let U=0,N=w.length;U<N;U++){let W=w[U],F=W.shadow;if(F===void 0){console.warn("THREE.WebGLShadowMap:",W,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let Y=F.getFrameExtents();if(s.multiply(Y),r.copy(F.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/Y.x),s.x=r.x*Y.x,F.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/Y.y),s.y=r.y*Y.y,F.mapSize.y=r.y)),F.map===null||I===!0||z===!0){let ct=this.type!==Pi?{minFilter:Pn,magFilter:Pn}:{};F.map!==null&&F.map.dispose(),F.map=new Fi(s.x,s.y,ct),F.map.texture.name=W.name+".shadowMap",F.camera.updateProjectionMatrix()}n.setRenderTarget(F.map),n.clear();let Q=F.getViewportCount();for(let ct=0;ct<Q;ct++){let Mt=F.getViewport(ct);o.set(r.x*Mt.x,r.y*Mt.y,r.x*Mt.z,r.y*Mt.w),D.viewport(o),F.updateMatrices(W,ct),i=F.getFrustum(),x(E,C,F.camera,W,this.type)}F.isPointLightShadow!==!0&&this.type===Pi&&_(F,C),F.needsUpdate=!1}f=this.type,m.needsUpdate=!1,n.setRenderTarget(M,b,A)};function _(w,E){let C=t.update(y);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new Fi(s.x,s.y)),u.uniforms.shadow_pass.value=w.map.texture,u.uniforms.resolution.value=w.mapSize,u.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(E,null,C,u,y,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(E,null,C,p,y,null)}function v(w,E,C,M){let b=null,A=C.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(A!==void 0)b=A;else if(b=C.isPointLight===!0?l:a,n.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0){let D=b.uuid,I=E.uuid,z=c[D];z===void 0&&(z={},c[D]=z);let U=z[I];U===void 0&&(U=b.clone(),z[I]=U,E.addEventListener("dispose",S)),b=U}if(b.visible=E.visible,b.wireframe=E.wireframe,M===Pi?b.side=E.shadowSide!==null?E.shadowSide:E.side:b.side=E.shadowSide!==null?E.shadowSide:h[E.side],b.alphaMap=E.alphaMap,b.alphaTest=E.alphaTest,b.map=E.map,b.clipShadows=E.clipShadows,b.clippingPlanes=E.clippingPlanes,b.clipIntersection=E.clipIntersection,b.displacementMap=E.displacementMap,b.displacementScale=E.displacementScale,b.displacementBias=E.displacementBias,b.wireframeLinewidth=E.wireframeLinewidth,b.linewidth=E.linewidth,C.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let D=n.properties.get(b);D.light=C}return b}function x(w,E,C,M,b){if(w.visible===!1)return;if(w.layers.test(E.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&b===Pi)&&(!w.frustumCulled||i.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,w.matrixWorld);let I=t.update(w),z=w.material;if(Array.isArray(z)){let U=I.groups;for(let N=0,W=U.length;N<W;N++){let F=U[N],Y=z[F.materialIndex];if(Y&&Y.visible){let Q=v(w,Y,M,b);w.onBeforeShadow(n,w,E,C,I,Q,F),n.renderBufferDirect(C,null,I,Q,w,F),w.onAfterShadow(n,w,E,C,I,Q,F)}}}else if(z.visible){let U=v(w,z,M,b);w.onBeforeShadow(n,w,E,C,I,U,null),n.renderBufferDirect(C,null,I,U,w,null),w.onAfterShadow(n,w,E,C,I,U,null)}}let D=w.children;for(let I=0,z=D.length;I<z;I++)x(D[I],E,C,M,b)}function S(w){w.target.removeEventListener("dispose",S);for(let C in c){let M=c[C],b=w.target.uuid;b in M&&(M[b].dispose(),delete M[b])}}}var pv={[Ac]:Rc,[Cc]:Dc,[Pc]:Lc,[Er]:Ic,[Rc]:Ac,[Dc]:Cc,[Lc]:Pc,[Ic]:Er};function mv(n,t){function e(){let O=!1,ut=new xe,K=null,j=new xe(0,0,0,0);return{setMask:function(pt){K!==pt&&!O&&(n.colorMask(pt,pt,pt,pt),K=pt)},setLocked:function(pt){O=pt},setClear:function(pt,dt,Xt,Oe,on){on===!0&&(pt*=Oe,dt*=Oe,Xt*=Oe),ut.set(pt,dt,Xt,Oe),j.equals(ut)===!1&&(n.clearColor(pt,dt,Xt,Oe),j.copy(ut))},reset:function(){O=!1,K=null,j.set(-1,0,0,0)}}}function i(){let O=!1,ut=!1,K=null,j=null,pt=null;return{setReversed:function(dt){if(ut!==dt){let Xt=t.get("EXT_clip_control");ut?Xt.clipControlEXT(Xt.LOWER_LEFT_EXT,Xt.ZERO_TO_ONE_EXT):Xt.clipControlEXT(Xt.LOWER_LEFT_EXT,Xt.NEGATIVE_ONE_TO_ONE_EXT);let Oe=pt;pt=null,this.setClear(Oe)}ut=dt},getReversed:function(){return ut},setTest:function(dt){dt?at(n.DEPTH_TEST):Nt(n.DEPTH_TEST)},setMask:function(dt){K!==dt&&!O&&(n.depthMask(dt),K=dt)},setFunc:function(dt){if(ut&&(dt=pv[dt]),j!==dt){switch(dt){case Ac:n.depthFunc(n.NEVER);break;case Rc:n.depthFunc(n.ALWAYS);break;case Cc:n.depthFunc(n.LESS);break;case Er:n.depthFunc(n.LEQUAL);break;case Pc:n.depthFunc(n.EQUAL);break;case Ic:n.depthFunc(n.GEQUAL);break;case Dc:n.depthFunc(n.GREATER);break;case Lc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}j=dt}},setLocked:function(dt){O=dt},setClear:function(dt){pt!==dt&&(ut&&(dt=1-dt),n.clearDepth(dt),pt=dt)},reset:function(){O=!1,K=null,j=null,pt=null,ut=!1}}}function s(){let O=!1,ut=null,K=null,j=null,pt=null,dt=null,Xt=null,Oe=null,on=null;return{setTest:function(pe){O||(pe?at(n.STENCIL_TEST):Nt(n.STENCIL_TEST))},setMask:function(pe){ut!==pe&&!O&&(n.stencilMask(pe),ut=pe)},setFunc:function(pe,Kn,wi){(K!==pe||j!==Kn||pt!==wi)&&(n.stencilFunc(pe,Kn,wi),K=pe,j=Kn,pt=wi)},setOp:function(pe,Kn,wi){(dt!==pe||Xt!==Kn||Oe!==wi)&&(n.stencilOp(pe,Kn,wi),dt=pe,Xt=Kn,Oe=wi)},setLocked:function(pe){O=pe},setClear:function(pe){on!==pe&&(n.clearStencil(pe),on=pe)},reset:function(){O=!1,ut=null,K=null,j=null,pt=null,dt=null,Xt=null,Oe=null,on=null}}}let r=new e,o=new i,a=new s,l=new WeakMap,c=new WeakMap,d={},h={},u=new WeakMap,p=[],g=null,y=!1,m=null,f=null,_=null,v=null,x=null,S=null,w=null,E=new rt(0,0,0),C=0,M=!1,b=null,A=null,D=null,I=null,z=null,U=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,W=0,F=n.getParameter(n.VERSION);F.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=W>=1):F.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=W>=2);let Y=null,Q={},ct=n.getParameter(n.SCISSOR_BOX),Mt=n.getParameter(n.VIEWPORT),Lt=new xe().fromArray(ct),$=new xe().fromArray(Mt);function it(O,ut,K,j){let pt=new Uint8Array(4),dt=n.createTexture();n.bindTexture(O,dt),n.texParameteri(O,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(O,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Xt=0;Xt<K;Xt++)O===n.TEXTURE_3D||O===n.TEXTURE_2D_ARRAY?n.texImage3D(ut,0,n.RGBA,1,1,j,0,n.RGBA,n.UNSIGNED_BYTE,pt):n.texImage2D(ut+Xt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,pt);return dt}let yt={};yt[n.TEXTURE_2D]=it(n.TEXTURE_2D,n.TEXTURE_2D,1),yt[n.TEXTURE_CUBE_MAP]=it(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),yt[n.TEXTURE_2D_ARRAY]=it(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),yt[n.TEXTURE_3D]=it(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),at(n.DEPTH_TEST),o.setFunc(Er),te(!1),ee(Td),at(n.CULL_FACE),H(os);function at(O){d[O]!==!0&&(n.enable(O),d[O]=!0)}function Nt(O){d[O]!==!1&&(n.disable(O),d[O]=!1)}function Ht(O,ut){return h[O]!==ut?(n.bindFramebuffer(O,ut),h[O]=ut,O===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=ut),O===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=ut),!0):!1}function Wt(O,ut){let K=p,j=!1;if(O){K=u.get(ut),K===void 0&&(K=[],u.set(ut,K));let pt=O.textures;if(K.length!==pt.length||K[0]!==n.COLOR_ATTACHMENT0){for(let dt=0,Xt=pt.length;dt<Xt;dt++)K[dt]=n.COLOR_ATTACHMENT0+dt;K.length=pt.length,j=!0}}else K[0]!==n.BACK&&(K[0]=n.BACK,j=!0);j&&n.drawBuffers(K)}function Re(O){return g!==O?(n.useProgram(O),g=O,!0):!1}let se={[Cs]:n.FUNC_ADD,[X0]:n.FUNC_SUBTRACT,[q0]:n.FUNC_REVERSE_SUBTRACT};se[Y0]=n.MIN,se[K0]=n.MAX;let Be={[$0]:n.ZERO,[Z0]:n.ONE,[J0]:n.SRC_COLOR,[Sc]:n.SRC_ALPHA,[im]:n.SRC_ALPHA_SATURATE,[em]:n.DST_COLOR,[Q0]:n.DST_ALPHA,[j0]:n.ONE_MINUS_SRC_COLOR,[Tc]:n.ONE_MINUS_SRC_ALPHA,[nm]:n.ONE_MINUS_DST_COLOR,[tm]:n.ONE_MINUS_DST_ALPHA,[sm]:n.CONSTANT_COLOR,[rm]:n.ONE_MINUS_CONSTANT_COLOR,[om]:n.CONSTANT_ALPHA,[am]:n.ONE_MINUS_CONSTANT_ALPHA};function H(O,ut,K,j,pt,dt,Xt,Oe,on,pe){if(O===os){y===!0&&(Nt(n.BLEND),y=!1);return}if(y===!1&&(at(n.BLEND),y=!0),O!==W0){if(O!==m||pe!==M){if((f!==Cs||x!==Cs)&&(n.blendEquation(n.FUNC_ADD),f=Cs,x=Cs),pe)switch(O){case Hn:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ce:n.blendFunc(n.ONE,n.ONE);break;case Ad:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Rd:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case Hn:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ce:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Ad:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Rd:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}_=null,v=null,S=null,w=null,E.set(0,0,0),C=0,m=O,M=pe}return}pt=pt||ut,dt=dt||K,Xt=Xt||j,(ut!==f||pt!==x)&&(n.blendEquationSeparate(se[ut],se[pt]),f=ut,x=pt),(K!==_||j!==v||dt!==S||Xt!==w)&&(n.blendFuncSeparate(Be[K],Be[j],Be[dt],Be[Xt]),_=K,v=j,S=dt,w=Xt),(Oe.equals(E)===!1||on!==C)&&(n.blendColor(Oe.r,Oe.g,Oe.b,on),E.copy(Oe),C=on),m=O,M=!1}function Fn(O,ut){O.side===jt?Nt(n.CULL_FACE):at(n.CULL_FACE);let K=O.side===en;ut&&(K=!K),te(K),O.blending===Hn&&O.transparent===!1?H(os):H(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),o.setFunc(O.depthFunc),o.setTest(O.depthTest),o.setMask(O.depthWrite),r.setMask(O.colorWrite);let j=O.stencilWrite;a.setTest(j),j&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),Ce(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?at(n.SAMPLE_ALPHA_TO_COVERAGE):Nt(n.SAMPLE_ALPHA_TO_COVERAGE)}function te(O){b!==O&&(O?n.frontFace(n.CW):n.frontFace(n.CCW),b=O)}function ee(O){O!==V0?(at(n.CULL_FACE),O!==A&&(O===Td?n.cullFace(n.BACK):O===G0?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Nt(n.CULL_FACE),A=O}function Ft(O){O!==D&&(N&&n.lineWidth(O),D=O)}function Ce(O,ut,K){O?(at(n.POLYGON_OFFSET_FILL),(I!==ut||z!==K)&&(n.polygonOffset(ut,K),I=ut,z=K)):Nt(n.POLYGON_OFFSET_FILL)}function zt(O){O?at(n.SCISSOR_TEST):Nt(n.SCISSOR_TEST)}function L(O){O===void 0&&(O=n.TEXTURE0+U-1),Y!==O&&(n.activeTexture(O),Y=O)}function T(O,ut,K){K===void 0&&(Y===null?K=n.TEXTURE0+U-1:K=Y);let j=Q[K];j===void 0&&(j={type:void 0,texture:void 0},Q[K]=j),(j.type!==O||j.texture!==ut)&&(Y!==K&&(n.activeTexture(K),Y=K),n.bindTexture(O,ut||yt[O]),j.type=O,j.texture=ut)}function G(){let O=Q[Y];O!==void 0&&O.type!==void 0&&(n.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function J(){try{n.compressedTexImage2D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function nt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Z(){try{n.texSubImage2D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Ct(){try{n.texSubImage3D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ht(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function xt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function re(){try{n.texStorage2D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function st(){try{n.texStorage3D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function vt(){try{n.texImage2D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function kt(){try{n.texImage3D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Vt(O){Lt.equals(O)===!1&&(n.scissor(O.x,O.y,O.z,O.w),Lt.copy(O))}function _t(O){$.equals(O)===!1&&(n.viewport(O.x,O.y,O.z,O.w),$.copy(O))}function ne(O,ut){let K=c.get(ut);K===void 0&&(K=new WeakMap,c.set(ut,K));let j=K.get(O);j===void 0&&(j=n.getUniformBlockIndex(ut,O.name),K.set(O,j))}function Kt(O,ut){let j=c.get(ut).get(O);l.get(ut)!==j&&(n.uniformBlockBinding(ut,j,O.__bindingPointIndex),l.set(ut,j))}function Se(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),d={},Y=null,Q={},h={},u=new WeakMap,p=[],g=null,y=!1,m=null,f=null,_=null,v=null,x=null,S=null,w=null,E=new rt(0,0,0),C=0,M=!1,b=null,A=null,D=null,I=null,z=null,Lt.set(0,0,n.canvas.width,n.canvas.height),$.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:at,disable:Nt,bindFramebuffer:Ht,drawBuffers:Wt,useProgram:Re,setBlending:H,setMaterial:Fn,setFlipSided:te,setCullFace:ee,setLineWidth:Ft,setPolygonOffset:Ce,setScissorTest:zt,activeTexture:L,bindTexture:T,unbindTexture:G,compressedTexImage2D:J,compressedTexImage3D:nt,texImage2D:vt,texImage3D:kt,updateUBOMapping:ne,uniformBlockBinding:Kt,texStorage2D:re,texStorage3D:st,texSubImage2D:Z,texSubImage3D:Ct,compressedTexSubImage2D:ht,compressedTexSubImage3D:xt,scissor:Vt,viewport:_t,reset:Se}}function Ef(n,t,e,i){let s=gv(i);switch(e){case Vf:return n*t;case Wf:return n*t;case Xf:return n*t*2;case ih:return n*t/s.components*s.byteLength;case sh:return n*t/s.components*s.byteLength;case qf:return n*t*2/s.components*s.byteLength;case rh:return n*t*2/s.components*s.byteLength;case Gf:return n*t*3/s.components*s.byteLength;case Qn:return n*t*4/s.components*s.byteLength;case oh:return n*t*4/s.components*s.byteLength;case ya:case xa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case va:case _a:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Oc:case Bc:return Math.max(n,16)*Math.max(t,8)/4;case Fc:case kc:return Math.max(n,8)*Math.max(t,8)/2;case Hc:case Vc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Gc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Wc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Xc:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case qc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Yc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Kc:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case $c:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Zc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Jc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case jc:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Qc:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case tu:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case eu:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case nu:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case iu:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Ma:case su:case ru:return Math.ceil(n/4)*Math.ceil(t/4)*16;case Yf:case ou:return Math.ceil(n/4)*Math.ceil(t/4)*8;case au:case lu:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function gv(n){switch(n){case zi:case kf:return{byteLength:1,components:1};case go:case Bf:case wo:return{byteLength:2,components:1};case eh:case nh:return{byteLength:2,components:4};case Is:case th:case fi:return{byteLength:4,components:1};case Hf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function yv(n,t,e,i,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new bt,d=new WeakMap,h,u=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,T){return p?new OffscreenCanvas(L,T):Ea("canvas")}function y(L,T,G){let J=1,nt=zt(L);if((nt.width>G||nt.height>G)&&(J=G/Math.max(nt.width,nt.height)),J<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let Z=Math.floor(J*nt.width),Ct=Math.floor(J*nt.height);h===void 0&&(h=g(Z,Ct));let ht=T?g(Z,Ct):h;return ht.width=Z,ht.height=Ct,ht.getContext("2d").drawImage(L,0,0,Z,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+Z+"x"+Ct+")."),ht}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),L;return L}function m(L){return L.generateMipmaps}function f(L){n.generateMipmap(L)}function _(L){return L.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?n.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function v(L,T,G,J,nt=!1){if(L!==null){if(n[L]!==void 0)return n[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let Z=T;if(T===n.RED&&(G===n.FLOAT&&(Z=n.R32F),G===n.HALF_FLOAT&&(Z=n.R16F),G===n.UNSIGNED_BYTE&&(Z=n.R8)),T===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.R8UI),G===n.UNSIGNED_SHORT&&(Z=n.R16UI),G===n.UNSIGNED_INT&&(Z=n.R32UI),G===n.BYTE&&(Z=n.R8I),G===n.SHORT&&(Z=n.R16I),G===n.INT&&(Z=n.R32I)),T===n.RG&&(G===n.FLOAT&&(Z=n.RG32F),G===n.HALF_FLOAT&&(Z=n.RG16F),G===n.UNSIGNED_BYTE&&(Z=n.RG8)),T===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.RG8UI),G===n.UNSIGNED_SHORT&&(Z=n.RG16UI),G===n.UNSIGNED_INT&&(Z=n.RG32UI),G===n.BYTE&&(Z=n.RG8I),G===n.SHORT&&(Z=n.RG16I),G===n.INT&&(Z=n.RG32I)),T===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),G===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),G===n.UNSIGNED_INT&&(Z=n.RGB32UI),G===n.BYTE&&(Z=n.RGB8I),G===n.SHORT&&(Z=n.RGB16I),G===n.INT&&(Z=n.RGB32I)),T===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),G===n.UNSIGNED_INT&&(Z=n.RGBA32UI),G===n.BYTE&&(Z=n.RGBA8I),G===n.SHORT&&(Z=n.RGBA16I),G===n.INT&&(Z=n.RGBA32I)),T===n.RGB&&G===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),T===n.RGBA){let Ct=nt?Ja:oe.getTransfer(J);G===n.FLOAT&&(Z=n.RGBA32F),G===n.HALF_FLOAT&&(Z=n.RGBA16F),G===n.UNSIGNED_BYTE&&(Z=Ct===ge?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function x(L,T){let G;return L?T===null||T===Is||T===Ar?G=n.DEPTH24_STENCIL8:T===fi?G=n.DEPTH32F_STENCIL8:T===go&&(G=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Is||T===Ar?G=n.DEPTH_COMPONENT24:T===fi?G=n.DEPTH_COMPONENT32F:T===go&&(G=n.DEPTH_COMPONENT16),G}function S(L,T){return m(L)===!0||L.isFramebufferTexture&&L.minFilter!==Pn&&L.minFilter!==Bn?Math.log2(Math.max(T.width,T.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?T.mipmaps.length:1}function w(L){let T=L.target;T.removeEventListener("dispose",w),C(T),T.isVideoTexture&&d.delete(T)}function E(L){let T=L.target;T.removeEventListener("dispose",E),b(T)}function C(L){let T=i.get(L);if(T.__webglInit===void 0)return;let G=L.source,J=u.get(G);if(J){let nt=J[T.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&M(L),Object.keys(J).length===0&&u.delete(G)}i.remove(L)}function M(L){let T=i.get(L);n.deleteTexture(T.__webglTexture);let G=L.source,J=u.get(G);delete J[T.__cacheKey],o.memory.textures--}function b(L){let T=i.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),i.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(T.__webglFramebuffer[J]))for(let nt=0;nt<T.__webglFramebuffer[J].length;nt++)n.deleteFramebuffer(T.__webglFramebuffer[J][nt]);else n.deleteFramebuffer(T.__webglFramebuffer[J]);T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer[J])}else{if(Array.isArray(T.__webglFramebuffer))for(let J=0;J<T.__webglFramebuffer.length;J++)n.deleteFramebuffer(T.__webglFramebuffer[J]);else n.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&n.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let J=0;J<T.__webglColorRenderbuffer.length;J++)T.__webglColorRenderbuffer[J]&&n.deleteRenderbuffer(T.__webglColorRenderbuffer[J]);T.__webglDepthRenderbuffer&&n.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let G=L.textures;for(let J=0,nt=G.length;J<nt;J++){let Z=i.get(G[J]);Z.__webglTexture&&(n.deleteTexture(Z.__webglTexture),o.memory.textures--),i.remove(G[J])}i.remove(L)}let A=0;function D(){A=0}function I(){let L=A;return L>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+s.maxTextures),A+=1,L}function z(L){let T=[];return T.push(L.wrapS),T.push(L.wrapT),T.push(L.wrapR||0),T.push(L.magFilter),T.push(L.minFilter),T.push(L.anisotropy),T.push(L.internalFormat),T.push(L.format),T.push(L.type),T.push(L.generateMipmaps),T.push(L.premultiplyAlpha),T.push(L.flipY),T.push(L.unpackAlignment),T.push(L.colorSpace),T.join()}function U(L,T){let G=i.get(L);if(L.isVideoTexture&&Ft(L),L.isRenderTargetTexture===!1&&L.version>0&&G.__version!==L.version){let J=L.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{$(G,L,T);return}}e.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+T)}function N(L,T){let G=i.get(L);if(L.version>0&&G.__version!==L.version){$(G,L,T);return}e.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+T)}function W(L,T){let G=i.get(L);if(L.version>0&&G.__version!==L.version){$(G,L,T);return}e.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+T)}function F(L,T){let G=i.get(L);if(L.version>0&&G.__version!==L.version){it(G,L,T);return}e.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+T)}let Y={[pi]:n.REPEAT,[di]:n.CLAMP_TO_EDGE,[zc]:n.MIRRORED_REPEAT},Q={[Pn]:n.NEAREST,[gm]:n.NEAREST_MIPMAP_NEAREST,[Bo]:n.NEAREST_MIPMAP_LINEAR,[Bn]:n.LINEAR,[Vl]:n.LINEAR_MIPMAP_NEAREST,[Di]:n.LINEAR_MIPMAP_LINEAR},ct={[_m]:n.NEVER,[Tm]:n.ALWAYS,[Mm]:n.LESS,[Kf]:n.LEQUAL,[bm]:n.EQUAL,[Sm]:n.GEQUAL,[wm]:n.GREATER,[Em]:n.NOTEQUAL};function Mt(L,T){if(T.type===fi&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===Bn||T.magFilter===Vl||T.magFilter===Bo||T.magFilter===Di||T.minFilter===Bn||T.minFilter===Vl||T.minFilter===Bo||T.minFilter===Di)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(L,n.TEXTURE_WRAP_S,Y[T.wrapS]),n.texParameteri(L,n.TEXTURE_WRAP_T,Y[T.wrapT]),(L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY)&&n.texParameteri(L,n.TEXTURE_WRAP_R,Y[T.wrapR]),n.texParameteri(L,n.TEXTURE_MAG_FILTER,Q[T.magFilter]),n.texParameteri(L,n.TEXTURE_MIN_FILTER,Q[T.minFilter]),T.compareFunction&&(n.texParameteri(L,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(L,n.TEXTURE_COMPARE_FUNC,ct[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Pn||T.minFilter!==Bo&&T.minFilter!==Di||T.type===fi&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let G=t.get("EXT_texture_filter_anisotropic");n.texParameterf(L,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function Lt(L,T){let G=!1;L.__webglInit===void 0&&(L.__webglInit=!0,T.addEventListener("dispose",w));let J=T.source,nt=u.get(J);nt===void 0&&(nt={},u.set(J,nt));let Z=z(T);if(Z!==L.__cacheKey){nt[Z]===void 0&&(nt[Z]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,G=!0),nt[Z].usedTimes++;let Ct=nt[L.__cacheKey];Ct!==void 0&&(nt[L.__cacheKey].usedTimes--,Ct.usedTimes===0&&M(T)),L.__cacheKey=Z,L.__webglTexture=nt[Z].texture}return G}function $(L,T,G){let J=n.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(J=n.TEXTURE_2D_ARRAY),T.isData3DTexture&&(J=n.TEXTURE_3D);let nt=Lt(L,T),Z=T.source;e.bindTexture(J,L.__webglTexture,n.TEXTURE0+G);let Ct=i.get(Z);if(Z.version!==Ct.__version||nt===!0){e.activeTexture(n.TEXTURE0+G);let ht=oe.getPrimaries(oe.workingColorSpace),xt=T.colorSpace===ss?null:oe.getPrimaries(T.colorSpace),re=T.colorSpace===ss||ht===xt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,re);let st=y(T.image,!1,s.maxTextureSize);st=Ce(T,st);let vt=r.convert(T.format,T.colorSpace),kt=r.convert(T.type),Vt=v(T.internalFormat,vt,kt,T.colorSpace,T.isVideoTexture);Mt(J,T);let _t,ne=T.mipmaps,Kt=T.isVideoTexture!==!0,Se=Ct.__version===void 0||nt===!0,O=Z.dataReady,ut=S(T,st);if(T.isDepthTexture)Vt=x(T.format===Rr,T.type),Se&&(Kt?e.texStorage2D(n.TEXTURE_2D,1,Vt,st.width,st.height):e.texImage2D(n.TEXTURE_2D,0,Vt,st.width,st.height,0,vt,kt,null));else if(T.isDataTexture)if(ne.length>0){Kt&&Se&&e.texStorage2D(n.TEXTURE_2D,ut,Vt,ne[0].width,ne[0].height);for(let K=0,j=ne.length;K<j;K++)_t=ne[K],Kt?O&&e.texSubImage2D(n.TEXTURE_2D,K,0,0,_t.width,_t.height,vt,kt,_t.data):e.texImage2D(n.TEXTURE_2D,K,Vt,_t.width,_t.height,0,vt,kt,_t.data);T.generateMipmaps=!1}else Kt?(Se&&e.texStorage2D(n.TEXTURE_2D,ut,Vt,st.width,st.height),O&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,st.width,st.height,vt,kt,st.data)):e.texImage2D(n.TEXTURE_2D,0,Vt,st.width,st.height,0,vt,kt,st.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){Kt&&Se&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ut,Vt,ne[0].width,ne[0].height,st.depth);for(let K=0,j=ne.length;K<j;K++)if(_t=ne[K],T.format!==Qn)if(vt!==null)if(Kt){if(O)if(T.layerUpdates.size>0){let pt=Ef(_t.width,_t.height,T.format,T.type);for(let dt of T.layerUpdates){let Xt=_t.data.subarray(dt*pt/_t.data.BYTES_PER_ELEMENT,(dt+1)*pt/_t.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,K,0,0,dt,_t.width,_t.height,1,vt,Xt)}T.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,K,0,0,0,_t.width,_t.height,st.depth,vt,_t.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,K,Vt,_t.width,_t.height,st.depth,0,_t.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Kt?O&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,K,0,0,0,_t.width,_t.height,st.depth,vt,kt,_t.data):e.texImage3D(n.TEXTURE_2D_ARRAY,K,Vt,_t.width,_t.height,st.depth,0,vt,kt,_t.data)}else{Kt&&Se&&e.texStorage2D(n.TEXTURE_2D,ut,Vt,ne[0].width,ne[0].height);for(let K=0,j=ne.length;K<j;K++)_t=ne[K],T.format!==Qn?vt!==null?Kt?O&&e.compressedTexSubImage2D(n.TEXTURE_2D,K,0,0,_t.width,_t.height,vt,_t.data):e.compressedTexImage2D(n.TEXTURE_2D,K,Vt,_t.width,_t.height,0,_t.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Kt?O&&e.texSubImage2D(n.TEXTURE_2D,K,0,0,_t.width,_t.height,vt,kt,_t.data):e.texImage2D(n.TEXTURE_2D,K,Vt,_t.width,_t.height,0,vt,kt,_t.data)}else if(T.isDataArrayTexture)if(Kt){if(Se&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ut,Vt,st.width,st.height,st.depth),O)if(T.layerUpdates.size>0){let K=Ef(st.width,st.height,T.format,T.type);for(let j of T.layerUpdates){let pt=st.data.subarray(j*K/st.data.BYTES_PER_ELEMENT,(j+1)*K/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,j,st.width,st.height,1,vt,kt,pt)}T.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,vt,kt,st.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Vt,st.width,st.height,st.depth,0,vt,kt,st.data);else if(T.isData3DTexture)Kt?(Se&&e.texStorage3D(n.TEXTURE_3D,ut,Vt,st.width,st.height,st.depth),O&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,vt,kt,st.data)):e.texImage3D(n.TEXTURE_3D,0,Vt,st.width,st.height,st.depth,0,vt,kt,st.data);else if(T.isFramebufferTexture){if(Se)if(Kt)e.texStorage2D(n.TEXTURE_2D,ut,Vt,st.width,st.height);else{let K=st.width,j=st.height;for(let pt=0;pt<ut;pt++)e.texImage2D(n.TEXTURE_2D,pt,Vt,K,j,0,vt,kt,null),K>>=1,j>>=1}}else if(ne.length>0){if(Kt&&Se){let K=zt(ne[0]);e.texStorage2D(n.TEXTURE_2D,ut,Vt,K.width,K.height)}for(let K=0,j=ne.length;K<j;K++)_t=ne[K],Kt?O&&e.texSubImage2D(n.TEXTURE_2D,K,0,0,vt,kt,_t):e.texImage2D(n.TEXTURE_2D,K,Vt,vt,kt,_t);T.generateMipmaps=!1}else if(Kt){if(Se){let K=zt(st);e.texStorage2D(n.TEXTURE_2D,ut,Vt,K.width,K.height)}O&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,vt,kt,st)}else e.texImage2D(n.TEXTURE_2D,0,Vt,vt,kt,st);m(T)&&f(J),Ct.__version=Z.version,T.onUpdate&&T.onUpdate(T)}L.__version=T.version}function it(L,T,G){if(T.image.length!==6)return;let J=Lt(L,T),nt=T.source;e.bindTexture(n.TEXTURE_CUBE_MAP,L.__webglTexture,n.TEXTURE0+G);let Z=i.get(nt);if(nt.version!==Z.__version||J===!0){e.activeTexture(n.TEXTURE0+G);let Ct=oe.getPrimaries(oe.workingColorSpace),ht=T.colorSpace===ss?null:oe.getPrimaries(T.colorSpace),xt=T.colorSpace===ss||Ct===ht?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,xt);let re=T.isCompressedTexture||T.image[0].isCompressedTexture,st=T.image[0]&&T.image[0].isDataTexture,vt=[];for(let j=0;j<6;j++)!re&&!st?vt[j]=y(T.image[j],!0,s.maxCubemapSize):vt[j]=st?T.image[j].image:T.image[j],vt[j]=Ce(T,vt[j]);let kt=vt[0],Vt=r.convert(T.format,T.colorSpace),_t=r.convert(T.type),ne=v(T.internalFormat,Vt,_t,T.colorSpace),Kt=T.isVideoTexture!==!0,Se=Z.__version===void 0||J===!0,O=nt.dataReady,ut=S(T,kt);Mt(n.TEXTURE_CUBE_MAP,T);let K;if(re){Kt&&Se&&e.texStorage2D(n.TEXTURE_CUBE_MAP,ut,ne,kt.width,kt.height);for(let j=0;j<6;j++){K=vt[j].mipmaps;for(let pt=0;pt<K.length;pt++){let dt=K[pt];T.format!==Qn?Vt!==null?Kt?O&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt,0,0,dt.width,dt.height,Vt,dt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt,ne,dt.width,dt.height,0,dt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Kt?O&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt,0,0,dt.width,dt.height,Vt,_t,dt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt,ne,dt.width,dt.height,0,Vt,_t,dt.data)}}}else{if(K=T.mipmaps,Kt&&Se){K.length>0&&ut++;let j=zt(vt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,ut,ne,j.width,j.height)}for(let j=0;j<6;j++)if(st){Kt?O&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,vt[j].width,vt[j].height,Vt,_t,vt[j].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,ne,vt[j].width,vt[j].height,0,Vt,_t,vt[j].data);for(let pt=0;pt<K.length;pt++){let Xt=K[pt].image[j].image;Kt?O&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt+1,0,0,Xt.width,Xt.height,Vt,_t,Xt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt+1,ne,Xt.width,Xt.height,0,Vt,_t,Xt.data)}}else{Kt?O&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Vt,_t,vt[j]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,ne,Vt,_t,vt[j]);for(let pt=0;pt<K.length;pt++){let dt=K[pt];Kt?O&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt+1,0,0,Vt,_t,dt.image[j]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt+1,ne,Vt,_t,dt.image[j])}}}m(T)&&f(n.TEXTURE_CUBE_MAP),Z.__version=nt.version,T.onUpdate&&T.onUpdate(T)}L.__version=T.version}function yt(L,T,G,J,nt,Z){let Ct=r.convert(G.format,G.colorSpace),ht=r.convert(G.type),xt=v(G.internalFormat,Ct,ht,G.colorSpace),re=i.get(T),st=i.get(G);if(st.__renderTarget=T,!re.__hasExternalTextures){let vt=Math.max(1,T.width>>Z),kt=Math.max(1,T.height>>Z);nt===n.TEXTURE_3D||nt===n.TEXTURE_2D_ARRAY?e.texImage3D(nt,Z,xt,vt,kt,T.depth,0,Ct,ht,null):e.texImage2D(nt,Z,xt,vt,kt,0,Ct,ht,null)}e.bindFramebuffer(n.FRAMEBUFFER,L),ee(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,J,nt,st.__webglTexture,0,te(T)):(nt===n.TEXTURE_2D||nt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,J,nt,st.__webglTexture,Z),e.bindFramebuffer(n.FRAMEBUFFER,null)}function at(L,T,G){if(n.bindRenderbuffer(n.RENDERBUFFER,L),T.depthBuffer){let J=T.depthTexture,nt=J&&J.isDepthTexture?J.type:null,Z=x(T.stencilBuffer,nt),Ct=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ht=te(T);ee(T)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ht,Z,T.width,T.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,ht,Z,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,Z,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ct,n.RENDERBUFFER,L)}else{let J=T.textures;for(let nt=0;nt<J.length;nt++){let Z=J[nt],Ct=r.convert(Z.format,Z.colorSpace),ht=r.convert(Z.type),xt=v(Z.internalFormat,Ct,ht,Z.colorSpace),re=te(T);G&&ee(T)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,re,xt,T.width,T.height):ee(T)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,re,xt,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,xt,T.width,T.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Nt(L,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,L),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let J=i.get(T.depthTexture);J.__renderTarget=T,(!J.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),U(T.depthTexture,0);let nt=J.__webglTexture,Z=te(T);if(T.depthTexture.format===Mr)ee(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,nt,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,nt,0);else if(T.depthTexture.format===Rr)ee(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,nt,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,nt,0);else throw new Error("Unknown depthTexture format")}function Ht(L){let T=i.get(L),G=L.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==L.depthTexture){let J=L.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),J){let nt=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,J.removeEventListener("dispose",nt)};J.addEventListener("dispose",nt),T.__depthDisposeCallback=nt}T.__boundDepthTexture=J}if(L.depthTexture&&!T.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");Nt(T.__webglFramebuffer,L)}else if(G){T.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer[J]),T.__webglDepthbuffer[J]===void 0)T.__webglDepthbuffer[J]=n.createRenderbuffer(),at(T.__webglDepthbuffer[J],L,!1);else{let nt=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=T.__webglDepthbuffer[J];n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,nt,n.RENDERBUFFER,Z)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=n.createRenderbuffer(),at(T.__webglDepthbuffer,L,!1);else{let J=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,nt=T.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,nt),n.framebufferRenderbuffer(n.FRAMEBUFFER,J,n.RENDERBUFFER,nt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function Wt(L,T,G){let J=i.get(L);T!==void 0&&yt(J.__webglFramebuffer,L,L.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&Ht(L)}function Re(L){let T=L.texture,G=i.get(L),J=i.get(T);L.addEventListener("dispose",E);let nt=L.textures,Z=L.isWebGLCubeRenderTarget===!0,Ct=nt.length>1;if(Ct||(J.__webglTexture===void 0&&(J.__webglTexture=n.createTexture()),J.__version=T.version,o.memory.textures++),Z){G.__webglFramebuffer=[];for(let ht=0;ht<6;ht++)if(T.mipmaps&&T.mipmaps.length>0){G.__webglFramebuffer[ht]=[];for(let xt=0;xt<T.mipmaps.length;xt++)G.__webglFramebuffer[ht][xt]=n.createFramebuffer()}else G.__webglFramebuffer[ht]=n.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){G.__webglFramebuffer=[];for(let ht=0;ht<T.mipmaps.length;ht++)G.__webglFramebuffer[ht]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(Ct)for(let ht=0,xt=nt.length;ht<xt;ht++){let re=i.get(nt[ht]);re.__webglTexture===void 0&&(re.__webglTexture=n.createTexture(),o.memory.textures++)}if(L.samples>0&&ee(L)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let ht=0;ht<nt.length;ht++){let xt=nt[ht];G.__webglColorRenderbuffer[ht]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[ht]);let re=r.convert(xt.format,xt.colorSpace),st=r.convert(xt.type),vt=v(xt.internalFormat,re,st,xt.colorSpace,L.isXRRenderTarget===!0),kt=te(L);n.renderbufferStorageMultisample(n.RENDERBUFFER,kt,vt,L.width,L.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ht,n.RENDERBUFFER,G.__webglColorRenderbuffer[ht])}n.bindRenderbuffer(n.RENDERBUFFER,null),L.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),at(G.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Z){e.bindTexture(n.TEXTURE_CUBE_MAP,J.__webglTexture),Mt(n.TEXTURE_CUBE_MAP,T);for(let ht=0;ht<6;ht++)if(T.mipmaps&&T.mipmaps.length>0)for(let xt=0;xt<T.mipmaps.length;xt++)yt(G.__webglFramebuffer[ht][xt],L,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ht,xt);else yt(G.__webglFramebuffer[ht],L,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0);m(T)&&f(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let ht=0,xt=nt.length;ht<xt;ht++){let re=nt[ht],st=i.get(re);e.bindTexture(n.TEXTURE_2D,st.__webglTexture),Mt(n.TEXTURE_2D,re),yt(G.__webglFramebuffer,L,re,n.COLOR_ATTACHMENT0+ht,n.TEXTURE_2D,0),m(re)&&f(n.TEXTURE_2D)}e.unbindTexture()}else{let ht=n.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(ht=L.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(ht,J.__webglTexture),Mt(ht,T),T.mipmaps&&T.mipmaps.length>0)for(let xt=0;xt<T.mipmaps.length;xt++)yt(G.__webglFramebuffer[xt],L,T,n.COLOR_ATTACHMENT0,ht,xt);else yt(G.__webglFramebuffer,L,T,n.COLOR_ATTACHMENT0,ht,0);m(T)&&f(ht),e.unbindTexture()}L.depthBuffer&&Ht(L)}function se(L){let T=L.textures;for(let G=0,J=T.length;G<J;G++){let nt=T[G];if(m(nt)){let Z=_(L),Ct=i.get(nt).__webglTexture;e.bindTexture(Z,Ct),f(Z),e.unbindTexture()}}}let Be=[],H=[];function Fn(L){if(L.samples>0){if(ee(L)===!1){let T=L.textures,G=L.width,J=L.height,nt=n.COLOR_BUFFER_BIT,Z=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ct=i.get(L),ht=T.length>1;if(ht)for(let xt=0;xt<T.length;xt++)e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let xt=0;xt<T.length;xt++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(nt|=n.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(nt|=n.STENCIL_BUFFER_BIT)),ht){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[xt]);let re=i.get(T[xt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,re,0)}n.blitFramebuffer(0,0,G,J,0,0,G,J,nt,n.NEAREST),l===!0&&(Be.length=0,H.length=0,Be.push(n.COLOR_ATTACHMENT0+xt),L.depthBuffer&&L.resolveDepthBuffer===!1&&(Be.push(Z),H.push(Z),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,H)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Be))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ht)for(let xt=0;xt<T.length;xt++){e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[xt]);let re=i.get(T[xt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.TEXTURE_2D,re,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&l){let T=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[T])}}}function te(L){return Math.min(s.maxSamples,L.samples)}function ee(L){let T=i.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Ft(L){let T=o.render.frame;d.get(L)!==T&&(d.set(L,T),L.update())}function Ce(L,T){let G=L.colorSpace,J=L.format,nt=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||G!==Ur&&G!==ss&&(oe.getTransfer(G)===ge?(J!==Qn||nt!==zi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),T}function zt(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=D,this.setTexture2D=U,this.setTexture2DArray=N,this.setTexture3D=W,this.setTextureCube=F,this.rebindTextures=Wt,this.setupRenderTarget=Re,this.updateRenderTargetMipmap=se,this.updateMultisampleRenderTarget=Fn,this.setupDepthRenderbuffer=Ht,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=ee}function xv(n,t){function e(i,s=ss){let r,o=oe.getTransfer(s);if(i===zi)return n.UNSIGNED_BYTE;if(i===eh)return n.UNSIGNED_SHORT_4_4_4_4;if(i===nh)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Hf)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===kf)return n.BYTE;if(i===Bf)return n.SHORT;if(i===go)return n.UNSIGNED_SHORT;if(i===th)return n.INT;if(i===Is)return n.UNSIGNED_INT;if(i===fi)return n.FLOAT;if(i===wo)return n.HALF_FLOAT;if(i===Vf)return n.ALPHA;if(i===Gf)return n.RGB;if(i===Qn)return n.RGBA;if(i===Wf)return n.LUMINANCE;if(i===Xf)return n.LUMINANCE_ALPHA;if(i===Mr)return n.DEPTH_COMPONENT;if(i===Rr)return n.DEPTH_STENCIL;if(i===ih)return n.RED;if(i===sh)return n.RED_INTEGER;if(i===qf)return n.RG;if(i===rh)return n.RG_INTEGER;if(i===oh)return n.RGBA_INTEGER;if(i===ya||i===xa||i===va||i===_a)if(o===ge)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===ya)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===va)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===_a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===ya)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===xa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===va)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===_a)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Fc||i===Oc||i===kc||i===Bc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Fc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Oc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===kc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Bc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Hc||i===Vc||i===Gc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Hc||i===Vc)return o===ge?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Gc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Wc||i===Xc||i===qc||i===Yc||i===Kc||i===$c||i===Zc||i===Jc||i===jc||i===Qc||i===tu||i===eu||i===nu||i===iu)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Wc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Xc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===qc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Yc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Kc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===$c)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Zc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Jc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===jc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Qc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===tu)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===eu)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===nu)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===iu)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ma||i===su||i===ru)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Ma)return o===ge?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===su)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===ru)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Yf||i===ou||i===au||i===lu)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ma)return r.COMPRESSED_RED_RGTC1_EXT;if(i===ou)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===au)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===lu)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ar?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var Su=class extends un{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},ie=class extends Qe{constructor(){super(),this.isGroup=!0,this.type="Group"}},vv={type:"move"},fo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ie,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ie,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ie,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let y of t.hand.values()){let m=e.getJointPose(y,i),f=this._getHandJoint(c,y);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=d.position.distanceTo(h.position),p=.02,g=.005;c.inputState.pinching&&u>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(vv)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new ie;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},_v=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Mv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Tu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){let s=new bn,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new nn({vertexShader:_v,fragmentShader:Mv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new mt(new ue(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Au=class extends cs{constructor(t,e){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,d=null,h=null,u=null,p=null,g=null,y=new Tu,m=e.getContextAttributes(),f=null,_=null,v=[],x=[],S=new bt,w=null,E=new un;E.viewport=new xe;let C=new un;C.viewport=new xe;let M=[E,C],b=new Su,A=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let it=v[$];return it===void 0&&(it=new fo,v[$]=it),it.getTargetRaySpace()},this.getControllerGrip=function($){let it=v[$];return it===void 0&&(it=new fo,v[$]=it),it.getGripSpace()},this.getHand=function($){let it=v[$];return it===void 0&&(it=new fo,v[$]=it),it.getHandSpace()};function I($){let it=x.indexOf($.inputSource);if(it===-1)return;let yt=v[it];yt!==void 0&&(yt.update($.inputSource,$.frame,c||o),yt.dispatchEvent({type:$.type,data:$.inputSource}))}function z(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",U);for(let $=0;$<v.length;$++){let it=x[$];it!==null&&(x[$]=null,v[$].disconnect(it))}A=null,D=null,y.reset(),t.setRenderTarget(f),p=null,u=null,h=null,s=null,_=null,Lt.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(S.width,S.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(f=t.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",z),s.addEventListener("inputsourceschange",U),m.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(S),s.renderState.layers===void 0){let it={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,it),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),_=new Fi(p.framebufferWidth,p.framebufferHeight,{format:Qn,type:zi,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let it=null,yt=null,at=null;m.depth&&(at=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,it=m.stencil?Rr:Mr,yt=m.stencil?Ar:Is);let Nt={colorFormat:e.RGBA8,depthFormat:at,scaleFactor:r};h=new XRWebGLBinding(s,e),u=h.createProjectionLayer(Nt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),_=new Fi(u.textureWidth,u.textureHeight,{format:Qn,type:zi,depthTexture:new Ua(u.textureWidth,u.textureHeight,yt,void 0,void 0,void 0,void 0,void 0,void 0,it),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Lt.setContext(s),Lt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return y.getDepthTexture()};function U($){for(let it=0;it<$.removed.length;it++){let yt=$.removed[it],at=x.indexOf(yt);at>=0&&(x[at]=null,v[at].disconnect(yt))}for(let it=0;it<$.added.length;it++){let yt=$.added[it],at=x.indexOf(yt);if(at===-1){for(let Ht=0;Ht<v.length;Ht++)if(Ht>=x.length){x.push(yt),at=Ht;break}else if(x[Ht]===null){x[Ht]=yt,at=Ht;break}if(at===-1)break}let Nt=v[at];Nt&&Nt.connect(yt)}}let N=new P,W=new P;function F($,it,yt){N.setFromMatrixPosition(it.matrixWorld),W.setFromMatrixPosition(yt.matrixWorld);let at=N.distanceTo(W),Nt=it.projectionMatrix.elements,Ht=yt.projectionMatrix.elements,Wt=Nt[14]/(Nt[10]-1),Re=Nt[14]/(Nt[10]+1),se=(Nt[9]+1)/Nt[5],Be=(Nt[9]-1)/Nt[5],H=(Nt[8]-1)/Nt[0],Fn=(Ht[8]+1)/Ht[0],te=Wt*H,ee=Wt*Fn,Ft=at/(-H+Fn),Ce=Ft*-H;if(it.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(Ce),$.translateZ(Ft),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),Nt[10]===-1)$.projectionMatrix.copy(it.projectionMatrix),$.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let zt=Wt+Ft,L=Re+Ft,T=te-Ce,G=ee+(at-Ce),J=se*Re/L*zt,nt=Be*Re/L*zt;$.projectionMatrix.makePerspective(T,G,J,nt,zt,L),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function Y($,it){it===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(it.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let it=$.near,yt=$.far;y.texture!==null&&(y.depthNear>0&&(it=y.depthNear),y.depthFar>0&&(yt=y.depthFar)),b.near=C.near=E.near=it,b.far=C.far=E.far=yt,(A!==b.near||D!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),A=b.near,D=b.far),E.layers.mask=$.layers.mask|2,C.layers.mask=$.layers.mask|4,b.layers.mask=E.layers.mask|C.layers.mask;let at=$.parent,Nt=b.cameras;Y(b,at);for(let Ht=0;Ht<Nt.length;Ht++)Y(Nt[Ht],at);Nt.length===2?F(b,E,C):b.projectionMatrix.copy(E.projectionMatrix),Q($,b,at)};function Q($,it,yt){yt===null?$.matrix.copy(it.matrixWorld):($.matrix.copy(yt.matrixWorld),$.matrix.invert(),$.matrix.multiply(it.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(it.projectionMatrix),$.projectionMatrixInverse.copy(it.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=hu*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function($){l=$,u!==null&&(u.fixedFoveation=$),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=$)},this.hasDepthSensing=function(){return y.texture!==null},this.getDepthSensingMesh=function(){return y.getMesh(b)};let ct=null;function Mt($,it){if(d=it.getViewerPose(c||o),g=it,d!==null){let yt=d.views;p!==null&&(t.setRenderTargetFramebuffer(_,p.framebuffer),t.setRenderTarget(_));let at=!1;yt.length!==b.cameras.length&&(b.cameras.length=0,at=!0);for(let Ht=0;Ht<yt.length;Ht++){let Wt=yt[Ht],Re=null;if(p!==null)Re=p.getViewport(Wt);else{let Be=h.getViewSubImage(u,Wt);Re=Be.viewport,Ht===0&&(t.setRenderTargetTextures(_,Be.colorTexture,u.ignoreDepthValues?void 0:Be.depthStencilTexture),t.setRenderTarget(_))}let se=M[Ht];se===void 0&&(se=new un,se.layers.enable(Ht),se.viewport=new xe,M[Ht]=se),se.matrix.fromArray(Wt.transform.matrix),se.matrix.decompose(se.position,se.quaternion,se.scale),se.projectionMatrix.fromArray(Wt.projectionMatrix),se.projectionMatrixInverse.copy(se.projectionMatrix).invert(),se.viewport.set(Re.x,Re.y,Re.width,Re.height),Ht===0&&(b.matrix.copy(se.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),at===!0&&b.cameras.push(se)}let Nt=s.enabledFeatures;if(Nt&&Nt.includes("depth-sensing")){let Ht=h.getDepthInformation(yt[0]);Ht&&Ht.isValid&&Ht.texture&&y.init(t,Ht,s.renderState)}}for(let yt=0;yt<v.length;yt++){let at=x[yt],Nt=v[yt];at!==null&&Nt!==void 0&&Nt.update(at,it,c||o)}ct&&ct($,it),it.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:it}),g=null}let Lt=new jf;Lt.setAnimationLoop(Mt),this.setAnimationLoop=function($){ct=$},this.dispose=function(){}}},As=new yn,bv=new Jt;function wv(n,t){function e(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function i(m,f){f.color.getRGB(m.fogColor.value,Jf(n)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,_,v,x){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(m,f):f.isMeshToonMaterial?(r(m,f),h(m,f)):f.isMeshPhongMaterial?(r(m,f),d(m,f)):f.isMeshStandardMaterial?(r(m,f),u(m,f),f.isMeshPhysicalMaterial&&p(m,f,x)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),y(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(o(m,f),f.isLineDashedMaterial&&a(m,f)):f.isPointsMaterial?l(m,f,_,v):f.isSpriteMaterial?c(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,e(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===en&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,e(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===en&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,e(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,e(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let _=t.get(f),v=_.envMap,x=_.envMapRotation;v&&(m.envMap.value=v,As.copy(x),As.x*=-1,As.y*=-1,As.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(As.y*=-1,As.z*=-1),m.envMapRotation.value.setFromMatrix4(bv.makeRotationFromEuler(As)),m.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,m.aoMapTransform))}function o(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform))}function a(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function l(m,f,_,v){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*_,m.scale.value=v*.5,f.map&&(m.map.value=f.map,e(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function c(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function d(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function h(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function u(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,_){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===en&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function y(m,f){let _=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Ev(n,t,e,i){let s={},r={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(_,v){let x=v.program;i.uniformBlockBinding(_,x)}function c(_,v){let x=s[_.id];x===void 0&&(g(_),x=d(_),s[_.id]=x,_.addEventListener("dispose",m));let S=v.program;i.updateUBOMapping(_,S);let w=t.render.frame;r[_.id]!==w&&(u(_),r[_.id]=w)}function d(_){let v=h();_.__bindingPointIndex=v;let x=n.createBuffer(),S=_.__size,w=_.usage;return n.bindBuffer(n.UNIFORM_BUFFER,x),n.bufferData(n.UNIFORM_BUFFER,S,w),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,v,x),x}function h(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(_){let v=s[_.id],x=_.uniforms,S=_.__cache;n.bindBuffer(n.UNIFORM_BUFFER,v);for(let w=0,E=x.length;w<E;w++){let C=Array.isArray(x[w])?x[w]:[x[w]];for(let M=0,b=C.length;M<b;M++){let A=C[M];if(p(A,w,M,S)===!0){let D=A.__offset,I=Array.isArray(A.value)?A.value:[A.value],z=0;for(let U=0;U<I.length;U++){let N=I[U],W=y(N);typeof N=="number"||typeof N=="boolean"?(A.__data[0]=N,n.bufferSubData(n.UNIFORM_BUFFER,D+z,A.__data)):N.isMatrix3?(A.__data[0]=N.elements[0],A.__data[1]=N.elements[1],A.__data[2]=N.elements[2],A.__data[3]=0,A.__data[4]=N.elements[3],A.__data[5]=N.elements[4],A.__data[6]=N.elements[5],A.__data[7]=0,A.__data[8]=N.elements[6],A.__data[9]=N.elements[7],A.__data[10]=N.elements[8],A.__data[11]=0):(N.toArray(A.__data,z),z+=W.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,D,A.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(_,v,x,S){let w=_.value,E=v+"_"+x;if(S[E]===void 0)return typeof w=="number"||typeof w=="boolean"?S[E]=w:S[E]=w.clone(),!0;{let C=S[E];if(typeof w=="number"||typeof w=="boolean"){if(C!==w)return S[E]=w,!0}else if(C.equals(w)===!1)return C.copy(w),!0}return!1}function g(_){let v=_.uniforms,x=0,S=16;for(let E=0,C=v.length;E<C;E++){let M=Array.isArray(v[E])?v[E]:[v[E]];for(let b=0,A=M.length;b<A;b++){let D=M[b],I=Array.isArray(D.value)?D.value:[D.value];for(let z=0,U=I.length;z<U;z++){let N=I[z],W=y(N),F=x%S,Y=F%W.boundary,Q=F+Y;x+=Y,Q!==0&&S-Q<W.storage&&(x+=S-Q),D.__data=new Float32Array(W.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=x,x+=W.storage}}}let w=x%S;return w>0&&(x+=S-w),_.__size=x,_.__cache={},this}function y(_){let v={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(v.boundary=4,v.storage=4):_.isVector2?(v.boundary=8,v.storage=8):_.isVector3||_.isColor?(v.boundary=16,v.storage=12):_.isVector4?(v.boundary=16,v.storage=16):_.isMatrix3?(v.boundary=48,v.storage=48):_.isMatrix4?(v.boundary=64,v.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),v}function m(_){let v=_.target;v.removeEventListener("dispose",m);let x=o.indexOf(v.__bindingPointIndex);o.splice(x,1),n.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function f(){for(let _ in s)n.deleteBuffer(s[_]);o=[],s={},r={}}return{bind:l,update:c,dispose:f}}var Na=class{constructor(t={}){let{canvas:e=Rm(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let g=new Uint32Array(4),y=new Int32Array(4),m=null,f=null,_=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ue,this.toneMapping=as,this.toneMappingExposure=1;let x=this,S=!1,w=0,E=0,C=null,M=-1,b=null,A=new xe,D=new xe,I=null,z=new rt(0),U=0,N=e.width,W=e.height,F=1,Y=null,Q=null,ct=new xe(0,0,N,W),Mt=new xe(0,0,N,W),Lt=!1,$=new xo,it=!1,yt=!1,at=new Jt,Nt=new Jt,Ht=new P,Wt=new xe,Re={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},se=!1;function Be(){return C===null?F:1}let H=i;function Fn(R,k){return e.getContext(R,k)}try{let R={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",j,!1),e.addEventListener("webglcontextrestored",pt,!1),e.addEventListener("webglcontextcreationerror",dt,!1),H===null){let k="webgl2";if(H=Fn(k,R),H===null)throw Fn(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let te,ee,Ft,Ce,zt,L,T,G,J,nt,Z,Ct,ht,xt,re,st,vt,kt,Vt,_t,ne,Kt,Se,O;function ut(){te=new Bx(H),te.init(),Kt=new xv(H,te),ee=new Ux(H,te,t,Kt),Ft=new mv(H,te),ee.reverseDepthBuffer&&u&&Ft.buffers.depth.setReversed(!0),Ce=new Gx(H),zt=new nv,L=new yv(H,te,Ft,zt,ee,Kt,Ce),T=new zx(x),G=new kx(x),J=new Zm(H),Se=new Dx(H,J),nt=new Hx(H,J,Ce,Se),Z=new Xx(H,nt,J,Ce),Vt=new Wx(H,ee,L),st=new Nx(zt),Ct=new ev(x,T,G,te,ee,Se,st),ht=new wv(x,zt),xt=new sv,re=new uv(te),kt=new Ix(x,T,G,Ft,Z,p,l),vt=new fv(x,Z,ee),O=new Ev(H,Ce,ee,Ft),_t=new Lx(H,te,Ce),ne=new Vx(H,te,Ce),Ce.programs=Ct.programs,x.capabilities=ee,x.extensions=te,x.properties=zt,x.renderLists=xt,x.shadowMap=vt,x.state=Ft,x.info=Ce}ut();let K=new Au(x,H);this.xr=K,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let R=te.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=te.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return F},this.setPixelRatio=function(R){R!==void 0&&(F=R,this.setSize(N,W,!1))},this.getSize=function(R){return R.set(N,W)},this.setSize=function(R,k,X=!0){if(K.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=R,W=k,e.width=Math.floor(R*F),e.height=Math.floor(k*F),X===!0&&(e.style.width=R+"px",e.style.height=k+"px"),this.setViewport(0,0,R,k)},this.getDrawingBufferSize=function(R){return R.set(N*F,W*F).floor()},this.setDrawingBufferSize=function(R,k,X){N=R,W=k,F=X,e.width=Math.floor(R*X),e.height=Math.floor(k*X),this.setViewport(0,0,R,k)},this.getCurrentViewport=function(R){return R.copy(A)},this.getViewport=function(R){return R.copy(ct)},this.setViewport=function(R,k,X,q){R.isVector4?ct.set(R.x,R.y,R.z,R.w):ct.set(R,k,X,q),Ft.viewport(A.copy(ct).multiplyScalar(F).round())},this.getScissor=function(R){return R.copy(Mt)},this.setScissor=function(R,k,X,q){R.isVector4?Mt.set(R.x,R.y,R.z,R.w):Mt.set(R,k,X,q),Ft.scissor(D.copy(Mt).multiplyScalar(F).round())},this.getScissorTest=function(){return Lt},this.setScissorTest=function(R){Ft.setScissorTest(Lt=R)},this.setOpaqueSort=function(R){Y=R},this.setTransparentSort=function(R){Q=R},this.getClearColor=function(R){return R.copy(kt.getClearColor())},this.setClearColor=function(){kt.setClearColor.apply(kt,arguments)},this.getClearAlpha=function(){return kt.getClearAlpha()},this.setClearAlpha=function(){kt.setClearAlpha.apply(kt,arguments)},this.clear=function(R=!0,k=!0,X=!0){let q=0;if(R){let B=!1;if(C!==null){let ot=C.texture.format;B=ot===oh||ot===rh||ot===sh}if(B){let ot=C.texture.type,ft=ot===zi||ot===Is||ot===go||ot===Ar||ot===eh||ot===nh,Et=kt.getClearColor(),St=kt.getClearAlpha(),Gt=Et.r,qt=Et.g,Tt=Et.b;ft?(g[0]=Gt,g[1]=qt,g[2]=Tt,g[3]=St,H.clearBufferuiv(H.COLOR,0,g)):(y[0]=Gt,y[1]=qt,y[2]=Tt,y[3]=St,H.clearBufferiv(H.COLOR,0,y))}else q|=H.COLOR_BUFFER_BIT}k&&(q|=H.DEPTH_BUFFER_BIT),X&&(q|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",j,!1),e.removeEventListener("webglcontextrestored",pt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),xt.dispose(),re.dispose(),zt.dispose(),T.dispose(),G.dispose(),Z.dispose(),Se.dispose(),O.dispose(),Ct.dispose(),K.dispose(),K.removeEventListener("sessionstart",xd),K.removeEventListener("sessionend",vd),Ms.stop()};function j(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),S=!0}function pt(){console.log("THREE.WebGLRenderer: Context Restored."),S=!1;let R=Ce.autoReset,k=vt.enabled,X=vt.autoUpdate,q=vt.needsUpdate,B=vt.type;ut(),Ce.autoReset=R,vt.enabled=k,vt.autoUpdate=X,vt.needsUpdate=q,vt.type=B}function dt(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Xt(R){let k=R.target;k.removeEventListener("dispose",Xt),Oe(k)}function Oe(R){on(R),zt.remove(R)}function on(R){let k=zt.get(R).programs;k!==void 0&&(k.forEach(function(X){Ct.releaseProgram(X)}),R.isShaderMaterial&&Ct.releaseShaderCache(R))}this.renderBufferDirect=function(R,k,X,q,B,ot){k===null&&(k=Re);let ft=B.isMesh&&B.matrixWorld.determinant()<0,Et=k0(R,k,X,q,B);Ft.setMaterial(q,ft);let St=X.index,Gt=1;if(q.wireframe===!0){if(St=nt.getWireframeAttribute(X),St===void 0)return;Gt=2}let qt=X.drawRange,Tt=X.attributes.position,ae=qt.start*Gt,Te=(qt.start+qt.count)*Gt;ot!==null&&(ae=Math.max(ae,ot.start*Gt),Te=Math.min(Te,(ot.start+ot.count)*Gt)),St!==null?(ae=Math.max(ae,0),Te=Math.min(Te,St.count)):Tt!=null&&(ae=Math.max(ae,0),Te=Math.min(Te,Tt.count));let Pe=Te-ae;if(Pe<0||Pe===1/0)return;Se.setup(B,q,Et,X,St);let Mn,de=_t;if(St!==null&&(Mn=J.get(St),de=ne,de.setIndex(Mn)),B.isMesh)q.wireframe===!0?(Ft.setLineWidth(q.wireframeLinewidth*Be()),de.setMode(H.LINES)):de.setMode(H.TRIANGLES);else if(B.isLine){let Pt=q.linewidth;Pt===void 0&&(Pt=1),Ft.setLineWidth(Pt*Be()),B.isLineSegments?de.setMode(H.LINES):B.isLineLoop?de.setMode(H.LINE_LOOP):de.setMode(H.LINE_STRIP)}else B.isPoints?de.setMode(H.POINTS):B.isSprite&&de.setMode(H.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)de.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(te.get("WEBGL_multi_draw"))de.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Pt=B._multiDrawStarts,Ei=B._multiDrawCounts,fe=B._multiDrawCount,$n=St?J.get(St).bytesPerElement:1,tr=zt.get(q).currentProgram.getUniforms();for(let An=0;An<fe;An++)tr.setValue(H,"_gl_DrawID",An),de.render(Pt[An]/$n,Ei[An])}else if(B.isInstancedMesh)de.renderInstances(ae,Pe,B.count);else if(X.isInstancedBufferGeometry){let Pt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Ei=Math.min(X.instanceCount,Pt);de.renderInstances(ae,Pe,Ei)}else de.render(ae,Pe)};function pe(R,k,X){R.transparent===!0&&R.side===jt&&R.forceSinglePass===!1?(R.side=en,R.needsUpdate=!0,ko(R,k,X),R.side=Ni,R.needsUpdate=!0,ko(R,k,X),R.side=jt):ko(R,k,X)}this.compile=function(R,k,X=null){X===null&&(X=R),f=re.get(X),f.init(k),v.push(f),X.traverseVisible(function(B){B.isLight&&B.layers.test(k.layers)&&(f.pushLight(B),B.castShadow&&f.pushShadow(B))}),R!==X&&R.traverseVisible(function(B){B.isLight&&B.layers.test(k.layers)&&(f.pushLight(B),B.castShadow&&f.pushShadow(B))}),f.setupLights();let q=new Set;return R.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let ot=B.material;if(ot)if(Array.isArray(ot))for(let ft=0;ft<ot.length;ft++){let Et=ot[ft];pe(Et,X,B),q.add(Et)}else pe(ot,X,B),q.add(ot)}),v.pop(),f=null,q},this.compileAsync=function(R,k,X=null){let q=this.compile(R,k,X);return new Promise(B=>{function ot(){if(q.forEach(function(ft){zt.get(ft).currentProgram.isReady()&&q.delete(ft)}),q.size===0){B(R);return}setTimeout(ot,10)}te.get("KHR_parallel_shader_compile")!==null?ot():setTimeout(ot,10)})};let Kn=null;function wi(R){Kn&&Kn(R)}function xd(){Ms.stop()}function vd(){Ms.start()}let Ms=new jf;Ms.setAnimationLoop(wi),typeof self<"u"&&Ms.setContext(self),this.setAnimationLoop=function(R){Kn=R,K.setAnimationLoop(R),R===null?Ms.stop():Ms.start()},K.addEventListener("sessionstart",xd),K.addEventListener("sessionend",vd),this.render=function(R,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),K.enabled===!0&&K.isPresenting===!0&&(K.cameraAutoUpdate===!0&&K.updateCamera(k),k=K.getCamera()),R.isScene===!0&&R.onBeforeRender(x,R,k,C),f=re.get(R,v.length),f.init(k),v.push(f),Nt.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),$.setFromProjectionMatrix(Nt),yt=this.localClippingEnabled,it=st.init(this.clippingPlanes,yt),m=xt.get(R,_.length),m.init(),_.push(m),K.enabled===!0&&K.isPresenting===!0){let ot=x.xr.getDepthSensingMesh();ot!==null&&Hl(ot,k,-1/0,x.sortObjects)}Hl(R,k,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(Y,Q),se=K.enabled===!1||K.isPresenting===!1||K.hasDepthSensing()===!1,se&&kt.addToRenderList(m,R),this.info.render.frame++,it===!0&&st.beginShadows();let X=f.state.shadowsArray;vt.render(X,R,k),it===!0&&st.endShadows(),this.info.autoReset===!0&&this.info.reset();let q=m.opaque,B=m.transmissive;if(f.setupLights(),k.isArrayCamera){let ot=k.cameras;if(B.length>0)for(let ft=0,Et=ot.length;ft<Et;ft++){let St=ot[ft];Md(q,B,R,St)}se&&kt.render(R);for(let ft=0,Et=ot.length;ft<Et;ft++){let St=ot[ft];_d(m,R,St,St.viewport)}}else B.length>0&&Md(q,B,R,k),se&&kt.render(R),_d(m,R,k);C!==null&&(L.updateMultisampleRenderTarget(C),L.updateRenderTargetMipmap(C)),R.isScene===!0&&R.onAfterRender(x,R,k),Se.resetDefaultState(),M=-1,b=null,v.pop(),v.length>0?(f=v[v.length-1],it===!0&&st.setGlobalState(x.clippingPlanes,f.state.camera)):f=null,_.pop(),_.length>0?m=_[_.length-1]:m=null};function Hl(R,k,X,q){if(R.visible===!1)return;if(R.layers.test(k.layers)){if(R.isGroup)X=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(k);else if(R.isLight)f.pushLight(R),R.castShadow&&f.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||$.intersectsSprite(R)){q&&Wt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(Nt);let ft=Z.update(R),Et=R.material;Et.visible&&m.push(R,ft,Et,X,Wt.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||$.intersectsObject(R))){let ft=Z.update(R),Et=R.material;if(q&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),Wt.copy(R.boundingSphere.center)):(ft.boundingSphere===null&&ft.computeBoundingSphere(),Wt.copy(ft.boundingSphere.center)),Wt.applyMatrix4(R.matrixWorld).applyMatrix4(Nt)),Array.isArray(Et)){let St=ft.groups;for(let Gt=0,qt=St.length;Gt<qt;Gt++){let Tt=St[Gt],ae=Et[Tt.materialIndex];ae&&ae.visible&&m.push(R,ft,ae,X,Wt.z,Tt)}}else Et.visible&&m.push(R,ft,Et,X,Wt.z,null)}}let ot=R.children;for(let ft=0,Et=ot.length;ft<Et;ft++)Hl(ot[ft],k,X,q)}function _d(R,k,X,q){let B=R.opaque,ot=R.transmissive,ft=R.transparent;f.setupLightsView(X),it===!0&&st.setGlobalState(x.clippingPlanes,X),q&&Ft.viewport(A.copy(q)),B.length>0&&Oo(B,k,X),ot.length>0&&Oo(ot,k,X),ft.length>0&&Oo(ft,k,X),Ft.buffers.depth.setTest(!0),Ft.buffers.depth.setMask(!0),Ft.buffers.color.setMask(!0),Ft.setPolygonOffset(!1)}function Md(R,k,X,q){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[q.id]===void 0&&(f.state.transmissionRenderTarget[q.id]=new Fi(1,1,{generateMipmaps:!0,type:te.has("EXT_color_buffer_half_float")||te.has("EXT_color_buffer_float")?wo:zi,minFilter:Di,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:oe.workingColorSpace}));let ot=f.state.transmissionRenderTarget[q.id],ft=q.viewport||A;ot.setSize(ft.z,ft.w);let Et=x.getRenderTarget();x.setRenderTarget(ot),x.getClearColor(z),U=x.getClearAlpha(),U<1&&x.setClearColor(16777215,.5),x.clear(),se&&kt.render(X);let St=x.toneMapping;x.toneMapping=as;let Gt=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),f.setupLightsView(q),it===!0&&st.setGlobalState(x.clippingPlanes,q),Oo(R,X,q),L.updateMultisampleRenderTarget(ot),L.updateRenderTargetMipmap(ot),te.has("WEBGL_multisampled_render_to_texture")===!1){let qt=!1;for(let Tt=0,ae=k.length;Tt<ae;Tt++){let Te=k[Tt],Pe=Te.object,Mn=Te.geometry,de=Te.material,Pt=Te.group;if(de.side===jt&&Pe.layers.test(q.layers)){let Ei=de.side;de.side=en,de.needsUpdate=!0,bd(Pe,X,q,Mn,de,Pt),de.side=Ei,de.needsUpdate=!0,qt=!0}}qt===!0&&(L.updateMultisampleRenderTarget(ot),L.updateRenderTargetMipmap(ot))}x.setRenderTarget(Et),x.setClearColor(z,U),Gt!==void 0&&(q.viewport=Gt),x.toneMapping=St}function Oo(R,k,X){let q=k.isScene===!0?k.overrideMaterial:null;for(let B=0,ot=R.length;B<ot;B++){let ft=R[B],Et=ft.object,St=ft.geometry,Gt=q===null?ft.material:q,qt=ft.group;Et.layers.test(X.layers)&&bd(Et,k,X,St,Gt,qt)}}function bd(R,k,X,q,B,ot){R.onBeforeRender(x,k,X,q,B,ot),R.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),B.onBeforeRender(x,k,X,q,R,ot),B.transparent===!0&&B.side===jt&&B.forceSinglePass===!1?(B.side=en,B.needsUpdate=!0,x.renderBufferDirect(X,k,q,B,R,ot),B.side=Ni,B.needsUpdate=!0,x.renderBufferDirect(X,k,q,B,R,ot),B.side=jt):x.renderBufferDirect(X,k,q,B,R,ot),R.onAfterRender(x,k,X,q,B,ot)}function ko(R,k,X){k.isScene!==!0&&(k=Re);let q=zt.get(R),B=f.state.lights,ot=f.state.shadowsArray,ft=B.state.version,Et=Ct.getParameters(R,B.state,ot,k,X),St=Ct.getProgramCacheKey(Et),Gt=q.programs;q.environment=R.isMeshStandardMaterial?k.environment:null,q.fog=k.fog,q.envMap=(R.isMeshStandardMaterial?G:T).get(R.envMap||q.environment),q.envMapRotation=q.environment!==null&&R.envMap===null?k.environmentRotation:R.envMapRotation,Gt===void 0&&(R.addEventListener("dispose",Xt),Gt=new Map,q.programs=Gt);let qt=Gt.get(St);if(qt!==void 0){if(q.currentProgram===qt&&q.lightsStateVersion===ft)return Ed(R,Et),qt}else Et.uniforms=Ct.getUniforms(R),R.onBeforeCompile(Et,x),qt=Ct.acquireProgram(Et,St),Gt.set(St,qt),q.uniforms=Et.uniforms;let Tt=q.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Tt.clippingPlanes=st.uniform),Ed(R,Et),q.needsLights=H0(R),q.lightsStateVersion=ft,q.needsLights&&(Tt.ambientLightColor.value=B.state.ambient,Tt.lightProbe.value=B.state.probe,Tt.directionalLights.value=B.state.directional,Tt.directionalLightShadows.value=B.state.directionalShadow,Tt.spotLights.value=B.state.spot,Tt.spotLightShadows.value=B.state.spotShadow,Tt.rectAreaLights.value=B.state.rectArea,Tt.ltc_1.value=B.state.rectAreaLTC1,Tt.ltc_2.value=B.state.rectAreaLTC2,Tt.pointLights.value=B.state.point,Tt.pointLightShadows.value=B.state.pointShadow,Tt.hemisphereLights.value=B.state.hemi,Tt.directionalShadowMap.value=B.state.directionalShadowMap,Tt.directionalShadowMatrix.value=B.state.directionalShadowMatrix,Tt.spotShadowMap.value=B.state.spotShadowMap,Tt.spotLightMatrix.value=B.state.spotLightMatrix,Tt.spotLightMap.value=B.state.spotLightMap,Tt.pointShadowMap.value=B.state.pointShadowMap,Tt.pointShadowMatrix.value=B.state.pointShadowMatrix),q.currentProgram=qt,q.uniformsList=null,qt}function wd(R){if(R.uniformsList===null){let k=R.currentProgram.getUniforms();R.uniformsList=wr.seqWithValue(k.seq,R.uniforms)}return R.uniformsList}function Ed(R,k){let X=zt.get(R);X.outputColorSpace=k.outputColorSpace,X.batching=k.batching,X.batchingColor=k.batchingColor,X.instancing=k.instancing,X.instancingColor=k.instancingColor,X.instancingMorph=k.instancingMorph,X.skinning=k.skinning,X.morphTargets=k.morphTargets,X.morphNormals=k.morphNormals,X.morphColors=k.morphColors,X.morphTargetsCount=k.morphTargetsCount,X.numClippingPlanes=k.numClippingPlanes,X.numIntersection=k.numClipIntersection,X.vertexAlphas=k.vertexAlphas,X.vertexTangents=k.vertexTangents,X.toneMapping=k.toneMapping}function k0(R,k,X,q,B){k.isScene!==!0&&(k=Re),L.resetTextureUnits();let ot=k.fog,ft=q.isMeshStandardMaterial?k.environment:null,Et=C===null?x.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Ur,St=(q.isMeshStandardMaterial?G:T).get(q.envMap||ft),Gt=q.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,qt=!!X.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Tt=!!X.morphAttributes.position,ae=!!X.morphAttributes.normal,Te=!!X.morphAttributes.color,Pe=as;q.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(Pe=x.toneMapping);let Mn=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,de=Mn!==void 0?Mn.length:0,Pt=zt.get(q),Ei=f.state.lights;if(it===!0&&(yt===!0||R!==b)){let On=R===b&&q.id===M;st.setState(q,R,On)}let fe=!1;q.version===Pt.__version?(Pt.needsLights&&Pt.lightsStateVersion!==Ei.state.version||Pt.outputColorSpace!==Et||B.isBatchedMesh&&Pt.batching===!1||!B.isBatchedMesh&&Pt.batching===!0||B.isBatchedMesh&&Pt.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Pt.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Pt.instancing===!1||!B.isInstancedMesh&&Pt.instancing===!0||B.isSkinnedMesh&&Pt.skinning===!1||!B.isSkinnedMesh&&Pt.skinning===!0||B.isInstancedMesh&&Pt.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Pt.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Pt.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Pt.instancingMorph===!1&&B.morphTexture!==null||Pt.envMap!==St||q.fog===!0&&Pt.fog!==ot||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==st.numPlanes||Pt.numIntersection!==st.numIntersection)||Pt.vertexAlphas!==Gt||Pt.vertexTangents!==qt||Pt.morphTargets!==Tt||Pt.morphNormals!==ae||Pt.morphColors!==Te||Pt.toneMapping!==Pe||Pt.morphTargetsCount!==de)&&(fe=!0):(fe=!0,Pt.__version=q.version);let $n=Pt.currentProgram;fe===!0&&($n=ko(q,k,B));let tr=!1,An=!1,Jr=!1,Ie=$n.getUniforms(),ci=Pt.uniforms;if(Ft.useProgram($n.program)&&(tr=!0,An=!0,Jr=!0),q.id!==M&&(M=q.id,An=!0),tr||b!==R){Ft.buffers.depth.getReversed()?(at.copy(R.projectionMatrix),Pm(at),Im(at),Ie.setValue(H,"projectionMatrix",at)):Ie.setValue(H,"projectionMatrix",R.projectionMatrix),Ie.setValue(H,"viewMatrix",R.matrixWorldInverse);let Zi=Ie.map.cameraPosition;Zi!==void 0&&Zi.setValue(H,Ht.setFromMatrixPosition(R.matrixWorld)),ee.logarithmicDepthBuffer&&Ie.setValue(H,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Ie.setValue(H,"isOrthographic",R.isOrthographicCamera===!0),b!==R&&(b=R,An=!0,Jr=!0)}if(B.isSkinnedMesh){Ie.setOptional(H,B,"bindMatrix"),Ie.setOptional(H,B,"bindMatrixInverse");let On=B.skeleton;On&&(On.boneTexture===null&&On.computeBoneTexture(),Ie.setValue(H,"boneTexture",On.boneTexture,L))}B.isBatchedMesh&&(Ie.setOptional(H,B,"batchingTexture"),Ie.setValue(H,"batchingTexture",B._matricesTexture,L),Ie.setOptional(H,B,"batchingIdTexture"),Ie.setValue(H,"batchingIdTexture",B._indirectTexture,L),Ie.setOptional(H,B,"batchingColorTexture"),B._colorsTexture!==null&&Ie.setValue(H,"batchingColorTexture",B._colorsTexture,L));let jr=X.morphAttributes;if((jr.position!==void 0||jr.normal!==void 0||jr.color!==void 0)&&Vt.update(B,X,$n),(An||Pt.receiveShadow!==B.receiveShadow)&&(Pt.receiveShadow=B.receiveShadow,Ie.setValue(H,"receiveShadow",B.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(ci.envMap.value=St,ci.flipEnvMap.value=St.isCubeTexture&&St.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&k.environment!==null&&(ci.envMapIntensity.value=k.environmentIntensity),An&&(Ie.setValue(H,"toneMappingExposure",x.toneMappingExposure),Pt.needsLights&&B0(ci,Jr),ot&&q.fog===!0&&ht.refreshFogUniforms(ci,ot),ht.refreshMaterialUniforms(ci,q,F,W,f.state.transmissionRenderTarget[R.id]),wr.upload(H,wd(Pt),ci,L)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(wr.upload(H,wd(Pt),ci,L),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Ie.setValue(H,"center",B.center),Ie.setValue(H,"modelViewMatrix",B.modelViewMatrix),Ie.setValue(H,"normalMatrix",B.normalMatrix),Ie.setValue(H,"modelMatrix",B.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let On=q.uniformsGroups;for(let Zi=0,Ji=On.length;Zi<Ji;Zi++){let Sd=On[Zi];O.update(Sd,$n),O.bind(Sd,$n)}}return $n}function B0(R,k){R.ambientLightColor.needsUpdate=k,R.lightProbe.needsUpdate=k,R.directionalLights.needsUpdate=k,R.directionalLightShadows.needsUpdate=k,R.pointLights.needsUpdate=k,R.pointLightShadows.needsUpdate=k,R.spotLights.needsUpdate=k,R.spotLightShadows.needsUpdate=k,R.rectAreaLights.needsUpdate=k,R.hemisphereLights.needsUpdate=k}function H0(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(R,k,X){zt.get(R.texture).__webglTexture=k,zt.get(R.depthTexture).__webglTexture=X;let q=zt.get(R);q.__hasExternalTextures=!0,q.__autoAllocateDepthBuffer=X===void 0,q.__autoAllocateDepthBuffer||te.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(R,k){let X=zt.get(R);X.__webglFramebuffer=k,X.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(R,k=0,X=0){C=R,w=k,E=X;let q=!0,B=null,ot=!1,ft=!1;if(R){let St=zt.get(R);if(St.__useDefaultFramebuffer!==void 0)Ft.bindFramebuffer(H.FRAMEBUFFER,null),q=!1;else if(St.__webglFramebuffer===void 0)L.setupRenderTarget(R);else if(St.__hasExternalTextures)L.rebindTextures(R,zt.get(R.texture).__webglTexture,zt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Tt=R.depthTexture;if(St.__boundDepthTexture!==Tt){if(Tt!==null&&zt.has(Tt)&&(R.width!==Tt.image.width||R.height!==Tt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");L.setupDepthRenderbuffer(R)}}let Gt=R.texture;(Gt.isData3DTexture||Gt.isDataArrayTexture||Gt.isCompressedArrayTexture)&&(ft=!0);let qt=zt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(qt[k])?B=qt[k][X]:B=qt[k],ot=!0):R.samples>0&&L.useMultisampledRTT(R)===!1?B=zt.get(R).__webglMultisampledFramebuffer:Array.isArray(qt)?B=qt[X]:B=qt,A.copy(R.viewport),D.copy(R.scissor),I=R.scissorTest}else A.copy(ct).multiplyScalar(F).floor(),D.copy(Mt).multiplyScalar(F).floor(),I=Lt;if(Ft.bindFramebuffer(H.FRAMEBUFFER,B)&&q&&Ft.drawBuffers(R,B),Ft.viewport(A),Ft.scissor(D),Ft.setScissorTest(I),ot){let St=zt.get(R.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+k,St.__webglTexture,X)}else if(ft){let St=zt.get(R.texture),Gt=k||0;H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,St.__webglTexture,X||0,Gt)}M=-1},this.readRenderTargetPixels=function(R,k,X,q,B,ot,ft){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Et=zt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&ft!==void 0&&(Et=Et[ft]),Et){Ft.bindFramebuffer(H.FRAMEBUFFER,Et);try{let St=R.texture,Gt=St.format,qt=St.type;if(!ee.textureFormatReadable(Gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ee.textureTypeReadable(qt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=R.width-q&&X>=0&&X<=R.height-B&&H.readPixels(k,X,q,B,Kt.convert(Gt),Kt.convert(qt),ot)}finally{let St=C!==null?zt.get(C).__webglFramebuffer:null;Ft.bindFramebuffer(H.FRAMEBUFFER,St)}}},this.readRenderTargetPixelsAsync=async function(R,k,X,q,B,ot,ft){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Et=zt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&ft!==void 0&&(Et=Et[ft]),Et){let St=R.texture,Gt=St.format,qt=St.type;if(!ee.textureFormatReadable(Gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ee.textureTypeReadable(qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(k>=0&&k<=R.width-q&&X>=0&&X<=R.height-B){Ft.bindFramebuffer(H.FRAMEBUFFER,Et);let Tt=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,Tt),H.bufferData(H.PIXEL_PACK_BUFFER,ot.byteLength,H.STREAM_READ),H.readPixels(k,X,q,B,Kt.convert(Gt),Kt.convert(qt),0);let ae=C!==null?zt.get(C).__webglFramebuffer:null;Ft.bindFramebuffer(H.FRAMEBUFFER,ae);let Te=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await Cm(H,Te,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,Tt),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,ot),H.deleteBuffer(Tt),H.deleteSync(Te),ot}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(R,k=null,X=0){R.isTexture!==!0&&(uo("WebGLRenderer: copyFramebufferToTexture function signature has changed."),k=arguments[0]||null,R=arguments[1]);let q=Math.pow(2,-X),B=Math.floor(R.image.width*q),ot=Math.floor(R.image.height*q),ft=k!==null?k.x:0,Et=k!==null?k.y:0;L.setTexture2D(R,0),H.copyTexSubImage2D(H.TEXTURE_2D,X,0,0,ft,Et,B,ot),Ft.unbindTexture()},this.copyTextureToTexture=function(R,k,X=null,q=null,B=0){R.isTexture!==!0&&(uo("WebGLRenderer: copyTextureToTexture function signature has changed."),q=arguments[0]||null,R=arguments[1],k=arguments[2],B=arguments[3]||0,X=null);let ot,ft,Et,St,Gt,qt,Tt,ae,Te,Pe=R.isCompressedTexture?R.mipmaps[B]:R.image;X!==null?(ot=X.max.x-X.min.x,ft=X.max.y-X.min.y,Et=X.isBox3?X.max.z-X.min.z:1,St=X.min.x,Gt=X.min.y,qt=X.isBox3?X.min.z:0):(ot=Pe.width,ft=Pe.height,Et=Pe.depth||1,St=0,Gt=0,qt=0),q!==null?(Tt=q.x,ae=q.y,Te=q.z):(Tt=0,ae=0,Te=0);let Mn=Kt.convert(k.format),de=Kt.convert(k.type),Pt;k.isData3DTexture?(L.setTexture3D(k,0),Pt=H.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(L.setTexture2DArray(k,0),Pt=H.TEXTURE_2D_ARRAY):(L.setTexture2D(k,0),Pt=H.TEXTURE_2D),H.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,k.flipY),H.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),H.pixelStorei(H.UNPACK_ALIGNMENT,k.unpackAlignment);let Ei=H.getParameter(H.UNPACK_ROW_LENGTH),fe=H.getParameter(H.UNPACK_IMAGE_HEIGHT),$n=H.getParameter(H.UNPACK_SKIP_PIXELS),tr=H.getParameter(H.UNPACK_SKIP_ROWS),An=H.getParameter(H.UNPACK_SKIP_IMAGES);H.pixelStorei(H.UNPACK_ROW_LENGTH,Pe.width),H.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Pe.height),H.pixelStorei(H.UNPACK_SKIP_PIXELS,St),H.pixelStorei(H.UNPACK_SKIP_ROWS,Gt),H.pixelStorei(H.UNPACK_SKIP_IMAGES,qt);let Jr=R.isDataArrayTexture||R.isData3DTexture,Ie=k.isDataArrayTexture||k.isData3DTexture;if(R.isRenderTargetTexture||R.isDepthTexture){let ci=zt.get(R),jr=zt.get(k),On=zt.get(ci.__renderTarget),Zi=zt.get(jr.__renderTarget);Ft.bindFramebuffer(H.READ_FRAMEBUFFER,On.__webglFramebuffer),Ft.bindFramebuffer(H.DRAW_FRAMEBUFFER,Zi.__webglFramebuffer);for(let Ji=0;Ji<Et;Ji++)Jr&&H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,zt.get(R).__webglTexture,B,qt+Ji),R.isDepthTexture?(Ie&&H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,zt.get(k).__webglTexture,B,Te+Ji),H.blitFramebuffer(St,Gt,ot,ft,Tt,ae,ot,ft,H.DEPTH_BUFFER_BIT,H.NEAREST)):Ie?H.copyTexSubImage3D(Pt,B,Tt,ae,Te+Ji,St,Gt,ot,ft):H.copyTexSubImage2D(Pt,B,Tt,ae,Te+Ji,St,Gt,ot,ft);Ft.bindFramebuffer(H.READ_FRAMEBUFFER,null),Ft.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else Ie?R.isDataTexture||R.isData3DTexture?H.texSubImage3D(Pt,B,Tt,ae,Te,ot,ft,Et,Mn,de,Pe.data):k.isCompressedArrayTexture?H.compressedTexSubImage3D(Pt,B,Tt,ae,Te,ot,ft,Et,Mn,Pe.data):H.texSubImage3D(Pt,B,Tt,ae,Te,ot,ft,Et,Mn,de,Pe):R.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,B,Tt,ae,ot,ft,Mn,de,Pe.data):R.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,B,Tt,ae,Pe.width,Pe.height,Mn,Pe.data):H.texSubImage2D(H.TEXTURE_2D,B,Tt,ae,ot,ft,Mn,de,Pe);H.pixelStorei(H.UNPACK_ROW_LENGTH,Ei),H.pixelStorei(H.UNPACK_IMAGE_HEIGHT,fe),H.pixelStorei(H.UNPACK_SKIP_PIXELS,$n),H.pixelStorei(H.UNPACK_SKIP_ROWS,tr),H.pixelStorei(H.UNPACK_SKIP_IMAGES,An),B===0&&k.generateMipmaps&&H.generateMipmap(Pt),Ft.unbindTexture()},this.copyTextureToTexture3D=function(R,k,X=null,q=null,B=0){return R.isTexture!==!0&&(uo("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,q=arguments[1]||null,R=arguments[2],k=arguments[3],B=arguments[4]||0),uo('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(R,k,X,q,B)},this.initRenderTarget=function(R){zt.get(R).__webglFramebuffer===void 0&&L.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?L.setTextureCube(R,0):R.isData3DTexture?L.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?L.setTexture2DArray(R,0):L.setTexture2D(R,0),Ft.unbindTexture()},this.resetState=function(){w=0,E=0,C=null,Ft.reset(),Se.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Li}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}},za=class n{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new rt(t),this.density=e}clone(){return new n(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Pr=class extends Qe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new yn,this.environmentIntensity=1,this.environmentRotation=new yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},Ru=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=uu,this.updateRanges=[],this.version=0,this.uuid=ls()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ls()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ls()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},pn=new P,Fa=class n{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)pn.fromBufferAttribute(this,e),pn.applyMatrix4(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)pn.fromBufferAttribute(this,e),pn.applyNormalMatrix(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)pn.fromBufferAttribute(this,e),pn.transformDirection(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=hi(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ye(i,this.array)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=hi(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=hi(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=hi(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=hi(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array),s=ye(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array),s=ye(s,this.array),r=ye(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Zt(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new n(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},wn=class extends ti{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new rt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},mr,io=new P,gr=new P,yr=new P,xr=new bt,so=new bt,ip=new Jt,aa=new P,ro=new P,la=new P,Sf=new bt,xc=new bt,Tf=new bt,In=class extends Qe{constructor(t=new wn){if(super(),this.isSprite=!0,this.type="Sprite",mr===void 0){mr=new Me;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Ru(e,5);mr.setIndex([0,1,2,0,2,3]),mr.setAttribute("position",new Fa(i,3,0,!1)),mr.setAttribute("uv",new Fa(i,2,3,!1))}this.geometry=mr,this.material=t,this.center=new bt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),gr.setFromMatrixScale(this.matrixWorld),ip.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),yr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&gr.multiplyScalar(-yr.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let o=this.center;ca(aa.set(-.5,-.5,0),yr,o,gr,s,r),ca(ro.set(.5,-.5,0),yr,o,gr,s,r),ca(la.set(.5,.5,0),yr,o,gr,s,r),Sf.set(0,0),xc.set(1,0),Tf.set(1,1);let a=t.ray.intersectTriangle(aa,ro,la,!1,io);if(a===null&&(ca(ro.set(-.5,.5,0),yr,o,gr,s,r),xc.set(0,1),a=t.ray.intersectTriangle(aa,la,ro,!1,io),a===null))return;let l=t.ray.origin.distanceTo(io);l<t.near||l>t.far||e.push({distance:l,point:io.clone(),uv:rs.getInterpolation(io,aa,ro,la,Sf,xc,Tf,new bt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function ca(n,t,e,i,s,r){xr.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(so.x=r*xr.x-s*xr.y,so.y=s*xr.x+r*xr.y):so.copy(xr),n.copy(t),n.x+=so.x,n.y+=so.y,n.applyMatrix4(ip)}var Cu=class extends bn{constructor(t=null,e=1,i=1,s,r,o,a,l,c=Pn,d=Pn,h,u){super(null,o,a,l,c,d,s,r,h,u),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Oa=class extends Zt{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},vr=new Jt,Af=new Jt,ua=[],Rf=new Oi,Sv=new Jt,oo=new mt,ao=new ki,us=class extends mt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Oa(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Sv)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Oi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,vr),Rf.copy(t.boundingBox).applyMatrix4(vr),this.boundingBox.union(Rf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ki),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,vr),ao.copy(t.boundingSphere).applyMatrix4(vr),this.boundingSphere.union(ao)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(t,e){let i=this.matrixWorld,s=this.count;if(oo.geometry=this.geometry,oo.material=this.material,oo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ao.copy(this.boundingSphere),ao.applyMatrix4(i),t.ray.intersectsSphere(ao)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,vr),Af.multiplyMatrices(i,vr),oo.matrixWorld=Af,oo.raycast(t,ua);for(let o=0,a=ua.length;o<a;o++){let l=ua[o];l.instanceId=r,l.object=this,e.push(l)}ua.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Oa(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Cu(new Float32Array(s*this.count),s,this.count,ih,fi));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;r[l]=a,r.set(i,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var vo=class extends ti{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new rt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},ka=new P,Ba=new P,Cf=new Jt,lo=new yo,ha=new ki,vc=new P,Pf=new P,Ha=class extends Qe{constructor(t=new Me,e=new vo){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)ka.fromBufferAttribute(e,s-1),Ba.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=ka.distanceTo(Ba);t.setAttribute("lineDistance",new me(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ha.copy(i.boundingSphere),ha.applyMatrix4(s),ha.radius+=r,t.ray.intersectsSphere(ha)===!1)return;Cf.copy(s).invert(),lo.copy(t.ray).applyMatrix4(Cf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,d=i.index,u=i.attributes.position;if(d!==null){let p=Math.max(0,o.start),g=Math.min(d.count,o.start+o.count);for(let y=p,m=g-1;y<m;y+=c){let f=d.getX(y),_=d.getX(y+1),v=da(this,t,lo,l,f,_);v&&e.push(v)}if(this.isLineLoop){let y=d.getX(g-1),m=d.getX(p),f=da(this,t,lo,l,y,m);f&&e.push(f)}}else{let p=Math.max(0,o.start),g=Math.min(u.count,o.start+o.count);for(let y=p,m=g-1;y<m;y+=c){let f=da(this,t,lo,l,y,y+1);f&&e.push(f)}if(this.isLineLoop){let y=da(this,t,lo,l,g-1,p);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function da(n,t,e,i,s,r){let o=n.geometry.attributes.position;if(ka.fromBufferAttribute(o,s),Ba.fromBufferAttribute(o,r),e.distanceSqToSegment(ka,Ba,vc,Pf)>i)return;vc.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(vc);if(!(l<t.near||l>t.far))return{distance:l,point:Pf.clone().applyMatrix4(n.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:n}}var _o=class extends ti{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new rt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},If=new Jt,Pu=new yo,fa=new ki,pa=new P,Ds=class extends Qe{constructor(t=new Me,e=new _o){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),fa.copy(i.boundingSphere),fa.applyMatrix4(s),fa.radius+=r,t.ray.intersectsSphere(fa)===!1)return;If.copy(s).invert(),Pu.copy(t.ray).applyMatrix4(If);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,h=i.attributes.position;if(c!==null){let u=Math.max(0,o.start),p=Math.min(c.count,o.start+o.count);for(let g=u,y=p;g<y;g++){let m=c.getX(g);pa.fromBufferAttribute(h,m),Df(pa,m,l,s,t,e,this)}}else{let u=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let g=u,y=p;g<y;g++)pa.fromBufferAttribute(h,g),Df(pa,g,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Df(n,t,e,i,s,r,o){let a=Pu.distanceSqToPoint(n);if(a<e){let l=new P;Pu.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Vn=class extends bn{constructor(t,e,i,s,r,o,a,l,c){super(t,e,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ei=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let i=this.getLengths(),s=0,r=i.length,o;e?o=e:o=t*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=i[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===o)return s/(r-1);let d=i[s],u=i[s+1]-d,p=(o-d)/u;return(s+p)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new bt:new P);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){let i=new P,s=[],r=[],o=[],a=new P,l=new Jt;for(let p=0;p<=t;p++){let g=p/t;s[p]=this.getTangentAt(g,new P)}r[0]=new P,o[0]=new P;let c=Number.MAX_VALUE,d=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=c&&(c=d,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),u<=c&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(cn(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(a,g))}o[p].crossVectors(s[p],r[p])}if(e===!0){let p=Math.acos(cn(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(p=-p);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],p*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Va=class extends ei{constructor(t=0,e=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new bt){let i=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=l-this.aX,p=c-this.aY;l=u*d-p*h+this.aX,c=u*h+p*d+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Iu=class extends Va{constructor(t,e,i,s,r,o){super(t,e,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function ch(){let n=0,t=0,e=0,i=0;function s(r,o,a,l){n=r,t=a,e=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,d,h){let u=(o-r)/c-(a-r)/(c+d)+(a-o)/d,p=(a-o)/d-(l-o)/(d+h)+(l-a)/h;u*=d,p*=d,s(o,a,u,p)},calc:function(r){let o=r*r,a=o*r;return n+t*r+e*o+i*a}}}var ma=new P,_c=new ch,Mc=new ch,bc=new ch,Mo=class extends ei{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new P){let i=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,d;this.closed||a>0?c=s[(a-1)%r]:(ma.subVectors(s[0],s[1]).add(s[0]),c=ma);let h=s[a%r],u=s[(a+1)%r];if(this.closed||a+2<r?d=s[(a+2)%r]:(ma.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=ma),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(h),p),y=Math.pow(h.distanceToSquared(u),p),m=Math.pow(u.distanceToSquared(d),p);y<1e-4&&(y=1),g<1e-4&&(g=y),m<1e-4&&(m=y),_c.initNonuniformCatmullRom(c.x,h.x,u.x,d.x,g,y,m),Mc.initNonuniformCatmullRom(c.y,h.y,u.y,d.y,g,y,m),bc.initNonuniformCatmullRom(c.z,h.z,u.z,d.z,g,y,m)}else this.curveType==="catmullrom"&&(_c.initCatmullRom(c.x,h.x,u.x,d.x,this.tension),Mc.initCatmullRom(c.y,h.y,u.y,d.y,this.tension),bc.initCatmullRom(c.z,h.z,u.z,d.z,this.tension));return i.set(_c.calc(l),Mc.calc(l),bc.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new P().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Lf(n,t,e,i,s){let r=(i-t)*.5,o=(s-e)*.5,a=n*n,l=n*a;return(2*e-2*i+r+o)*l+(-3*e+3*i-2*r-o)*a+r*n+e}function Tv(n,t){let e=1-n;return e*e*t}function Av(n,t){return 2*(1-n)*n*t}function Rv(n,t){return n*n*t}function po(n,t,e,i){return Tv(n,t)+Av(n,e)+Rv(n,i)}function Cv(n,t){let e=1-n;return e*e*e*t}function Pv(n,t){let e=1-n;return 3*e*e*n*t}function Iv(n,t){return 3*(1-n)*n*n*t}function Dv(n,t){return n*n*n*t}function mo(n,t,e,i,s){return Cv(n,t)+Pv(n,e)+Iv(n,i)+Dv(n,s)}var Du=class extends ei{constructor(t=new bt,e=new bt,i=new bt,s=new bt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new bt){let i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(mo(t,s.x,r.x,o.x,a.x),mo(t,s.y,r.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Lu=class extends ei{constructor(t=new P,e=new P,i=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new P){let i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(mo(t,s.x,r.x,o.x,a.x),mo(t,s.y,r.y,o.y,a.y),mo(t,s.z,r.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Uu=class extends ei{constructor(t=new bt,e=new bt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new bt){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new bt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Nu=class extends ei{constructor(t=new P,e=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new P){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},zu=class extends ei{constructor(t=new bt,e=new bt,i=new bt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new bt){let i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(po(t,s.x,r.x,o.x),po(t,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ir=class extends ei{constructor(t=new P,e=new P,i=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new P){let i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(po(t,s.x,r.x,o.x),po(t,s.y,r.y,o.y),po(t,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Fu=class extends ei{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new bt){let i=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],d=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return i.set(Lf(a,l.x,c.x,d.x,h.x),Lf(a,l.y,c.y,d.y,h.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new bt().fromArray(s))}return this}},Lv=Object.freeze({__proto__:null,ArcCurve:Iu,CatmullRomCurve3:Mo,CubicBezierCurve:Du,CubicBezierCurve3:Lu,EllipseCurve:Va,LineCurve:Uu,LineCurve3:Nu,QuadraticBezierCurve:zu,QuadraticBezierCurve3:Ir,SplineCurve:Fu});var be=class n extends Me{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let d=[],h=[],u=[],p=[],g=0,y=[],m=i/2,f=0;_(),o===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(d),this.setAttribute("position",new me(h,3)),this.setAttribute("normal",new me(u,3)),this.setAttribute("uv",new me(p,2));function _(){let x=new P,S=new P,w=0,E=(e-t)/i;for(let C=0;C<=r;C++){let M=[],b=C/r,A=b*(e-t)+t;for(let D=0;D<=s;D++){let I=D/s,z=I*l+a,U=Math.sin(z),N=Math.cos(z);S.x=A*U,S.y=-b*i+m,S.z=A*N,h.push(S.x,S.y,S.z),x.set(U,E,N).normalize(),u.push(x.x,x.y,x.z),p.push(I,1-b),M.push(g++)}y.push(M)}for(let C=0;C<s;C++)for(let M=0;M<r;M++){let b=y[M][C],A=y[M+1][C],D=y[M+1][C+1],I=y[M][C+1];(t>0||M!==0)&&(d.push(b,A,I),w+=3),(e>0||M!==r-1)&&(d.push(A,D,I),w+=3)}c.addGroup(f,w,0),f+=w}function v(x){let S=g,w=new bt,E=new P,C=0,M=x===!0?t:e,b=x===!0?1:-1;for(let D=1;D<=s;D++)h.push(0,m*b,0),u.push(0,b,0),p.push(.5,.5),g++;let A=g;for(let D=0;D<=s;D++){let z=D/s*l+a,U=Math.cos(z),N=Math.sin(z);E.x=M*N,E.y=m*b,E.z=M*U,h.push(E.x,E.y,E.z),u.push(0,b,0),w.x=U*.5+.5,w.y=N*.5*b+.5,p.push(w.x,w.y),g++}for(let D=0;D<s;D++){let I=S+D,z=A+D;x===!0?d.push(z,z+1,I):d.push(z+1,z,I),C+=3}c.addGroup(f,C,x===!0?1:2),f+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},tn=class n extends be{constructor(t=1,e=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new n(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ou=class n extends Me{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};let r=[],o=[];a(s),c(i),d(),this.setAttribute("position",new me(r,3)),this.setAttribute("normal",new me(r.slice(),3)),this.setAttribute("uv",new me(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(_){let v=new P,x=new P,S=new P;for(let w=0;w<e.length;w+=3)p(e[w+0],v),p(e[w+1],x),p(e[w+2],S),l(v,x,S,_)}function l(_,v,x,S){let w=S+1,E=[];for(let C=0;C<=w;C++){E[C]=[];let M=_.clone().lerp(x,C/w),b=v.clone().lerp(x,C/w),A=w-C;for(let D=0;D<=A;D++)D===0&&C===w?E[C][D]=M:E[C][D]=M.clone().lerp(b,D/A)}for(let C=0;C<w;C++)for(let M=0;M<2*(w-C)-1;M++){let b=Math.floor(M/2);M%2===0?(u(E[C][b+1]),u(E[C+1][b]),u(E[C][b])):(u(E[C][b+1]),u(E[C+1][b+1]),u(E[C+1][b]))}}function c(_){let v=new P;for(let x=0;x<r.length;x+=3)v.x=r[x+0],v.y=r[x+1],v.z=r[x+2],v.normalize().multiplyScalar(_),r[x+0]=v.x,r[x+1]=v.y,r[x+2]=v.z}function d(){let _=new P;for(let v=0;v<r.length;v+=3){_.x=r[v+0],_.y=r[v+1],_.z=r[v+2];let x=m(_)/2/Math.PI+.5,S=f(_)/Math.PI+.5;o.push(x,1-S)}g(),h()}function h(){for(let _=0;_<o.length;_+=6){let v=o[_+0],x=o[_+2],S=o[_+4],w=Math.max(v,x,S),E=Math.min(v,x,S);w>.9&&E<.1&&(v<.2&&(o[_+0]+=1),x<.2&&(o[_+2]+=1),S<.2&&(o[_+4]+=1))}}function u(_){r.push(_.x,_.y,_.z)}function p(_,v){let x=_*3;v.x=t[x+0],v.y=t[x+1],v.z=t[x+2]}function g(){let _=new P,v=new P,x=new P,S=new P,w=new bt,E=new bt,C=new bt;for(let M=0,b=0;M<r.length;M+=9,b+=6){_.set(r[M+0],r[M+1],r[M+2]),v.set(r[M+3],r[M+4],r[M+5]),x.set(r[M+6],r[M+7],r[M+8]),w.set(o[b+0],o[b+1]),E.set(o[b+2],o[b+3]),C.set(o[b+4],o[b+5]),S.copy(_).add(v).add(x).divideScalar(3);let A=m(S);y(w,b+0,_,A),y(E,b+2,v,A),y(C,b+4,x,A)}}function y(_,v,x,S){S<0&&_.x===1&&(o[v]=_.x-1),x.x===0&&x.z===0&&(o[v]=S/2/Math.PI+.5)}function m(_){return Math.atan2(_.z,-_.x)}function f(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.vertices,t.indices,t.radius,t.details)}};var hs=class n extends Ou{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new n(t.radius,t.detail)}};var ze=class n extends Me{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,d=[],h=new P,u=new P,p=[],g=[],y=[],m=[];for(let f=0;f<=i;f++){let _=[],v=f/i,x=0;f===0&&o===0?x=.5/e:f===i&&l===Math.PI&&(x=-.5/e);for(let S=0;S<=e;S++){let w=S/e;h.x=-t*Math.cos(s+w*r)*Math.sin(o+v*a),h.y=t*Math.cos(o+v*a),h.z=t*Math.sin(s+w*r)*Math.sin(o+v*a),g.push(h.x,h.y,h.z),u.copy(h).normalize(),y.push(u.x,u.y,u.z),m.push(w+x,1-v),_.push(c++)}d.push(_)}for(let f=0;f<i;f++)for(let _=0;_<e;_++){let v=d[f][_+1],x=d[f][_],S=d[f+1][_],w=d[f+1][_+1];(f!==0||o>0)&&p.push(v,x,w),(f!==i-1||l<Math.PI)&&p.push(x,S,w)}this.setIndex(p),this.setAttribute("position",new me(g,3)),this.setAttribute("normal",new me(y,3)),this.setAttribute("uv",new me(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Dr=class n extends Me{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let o=[],a=[],l=[],c=[],d=new P,h=new P,u=new P;for(let p=0;p<=i;p++)for(let g=0;g<=s;g++){let y=g/s*r,m=p/i*Math.PI*2;h.x=(t+e*Math.cos(m))*Math.cos(y),h.y=(t+e*Math.cos(m))*Math.sin(y),h.z=e*Math.sin(m),a.push(h.x,h.y,h.z),d.x=t*Math.cos(y),d.y=t*Math.sin(y),u.subVectors(h,d).normalize(),l.push(u.x,u.y,u.z),c.push(g/s),c.push(p/i)}for(let p=1;p<=i;p++)for(let g=1;g<=s;g++){let y=(s+1)*p+g-1,m=(s+1)*(p-1)+g-1,f=(s+1)*(p-1)+g,_=(s+1)*p+g;o.push(y,m,_),o.push(m,f,_)}this.setIndex(o),this.setAttribute("position",new me(a,3)),this.setAttribute("normal",new me(l,3)),this.setAttribute("uv",new me(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var Ga=class n extends Me{constructor(t=new Ir(new P(-1,-1,0),new P(-1,1,0),new P(1,1,0)),e=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new P,l=new P,c=new bt,d=new P,h=[],u=[],p=[],g=[];y(),this.setIndex(g),this.setAttribute("position",new me(h,3)),this.setAttribute("normal",new me(u,3)),this.setAttribute("uv",new me(p,2));function y(){for(let v=0;v<e;v++)m(v);m(r===!1?e:0),_(),f()}function m(v){d=t.getPointAt(v/e,d);let x=o.normals[v],S=o.binormals[v];for(let w=0;w<=s;w++){let E=w/s*Math.PI*2,C=Math.sin(E),M=-Math.cos(E);l.x=M*x.x+C*S.x,l.y=M*x.y+C*S.y,l.z=M*x.z+C*S.z,l.normalize(),u.push(l.x,l.y,l.z),a.x=d.x+i*l.x,a.y=d.y+i*l.y,a.z=d.z+i*l.z,h.push(a.x,a.y,a.z)}}function f(){for(let v=1;v<=e;v++)for(let x=1;x<=s;x++){let S=(s+1)*(v-1)+(x-1),w=(s+1)*v+(x-1),E=(s+1)*v+x,C=(s+1)*(v-1)+x;g.push(S,w,C),g.push(w,E,C)}}function _(){for(let v=0;v<=e;v++)for(let x=0;x<=s;x++)c.x=v/e,c.y=x/s,p.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new n(new Lv[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var ke=class extends ti{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new rt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ah,this.normalScale=new bt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Wa=class extends ti{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ah,this.normalScale=new bt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.combine=ju,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function ga(n,t,e){return!n||!e&&n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function Uv(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Lr=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=e[++i],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}o=i,i=0;break e}break n}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ku=class extends Lr{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Cd,endingEnd:Cd}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Pd:r=t,a=2*e-i;break;case Id:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Pd:o=t,l=2*i-e;break;case Id:o=1,l=i+s[1]-s[0];break;default:o=t-1,l=e}let c=(i-e)*.5,d=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=r*d,this._offsetNext=o*d}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,d=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,p=this._weightNext,g=(i-e)/(s-e),y=g*g,m=y*g,f=-u*m+2*u*y-u*g,_=(1+u)*m+(-1.5-2*u)*y+(-.5+u)*g+1,v=(-1-p)*m+(1.5+p)*y+.5*g,x=p*m-p*y;for(let S=0;S!==a;++S)r[S]=f*o[d+S]+_*o[c+S]+v*o[l+S]+x*o[h+S];return r}},Bu=class extends Lr{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,d=(i-e)/(s-e),h=1-d;for(let u=0;u!==a;++u)r[u]=o[c+u]*h+o[l+u]*d;return r}},Hu=class extends Lr{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ni=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ga(e,this.TimeBufferType),this.values=ga(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:ga(t.times,Array),values:ga(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Hu(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Bu(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ku(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case ba:e=this.InterpolantFactoryMethodDiscrete;break;case cu:e=this.InterpolantFactoryMethodLinear;break;case Gl:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ba;case this.InterpolantFactoryMethodLinear:return cu;case this.InterpolantFactoryMethodSmooth:return Gl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t}return this}trim(t,e){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&Uv(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Gl,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],d=t[a+1];if(c!==d&&(a!==1||c!==t[0]))if(s)l=!0;else{let h=a*i,u=h-i,p=h+i;for(let g=0;g!==i;++g){let y=e[h+g];if(y!==e[u+g]||y!==e[p+g]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let h=a*i,u=o*i;for(let p=0;p!==i;++p)e[u+p]=e[h+p]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};ni.prototype.TimeBufferType=Float32Array;ni.prototype.ValueBufferType=Float32Array;ni.prototype.DefaultInterpolation=cu;var Ls=class extends ni{constructor(t,e,i){super(t,e,i)}};Ls.prototype.ValueTypeName="bool";Ls.prototype.ValueBufferType=Array;Ls.prototype.DefaultInterpolation=ba;Ls.prototype.InterpolantFactoryMethodLinear=void 0;Ls.prototype.InterpolantFactoryMethodSmooth=void 0;var Vu=class extends ni{};Vu.prototype.ValueTypeName="color";var Gu=class extends ni{};Gu.prototype.ValueTypeName="number";var Wu=class extends Lr{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(s-e),c=t*a;for(let d=c+a;c!==d;c+=4)gn.slerpFlat(r,0,o,c-a,o,c,l);return r}},Xa=class extends ni{InterpolantFactoryMethodLinear(t){return new Wu(this.times,this.values,this.getValueSize(),t)}};Xa.prototype.ValueTypeName="quaternion";Xa.prototype.InterpolantFactoryMethodSmooth=void 0;var Us=class extends ni{constructor(t,e,i){super(t,e,i)}};Us.prototype.ValueTypeName="string";Us.prototype.ValueBufferType=Array;Us.prototype.DefaultInterpolation=ba;Us.prototype.InterpolantFactoryMethodLinear=void 0;Us.prototype.InterpolantFactoryMethodSmooth=void 0;var Xu=class extends ni{};Xu.prototype.ValueTypeName="vector";var qu=class{constructor(t,e,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.itemStart=function(d){a++,r===!1&&s.onStart!==void 0&&s.onStart(d,o,a),r=!0},this.itemEnd=function(d){o++,s.onProgress!==void 0&&s.onProgress(d,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,h){return c.push(d,h),this},this.removeHandler=function(d){let h=c.indexOf(d);return h!==-1&&c.splice(h,2),this},this.getHandler=function(d){for(let h=0,u=c.length;h<u;h+=2){let p=c[h],g=c[h+1];if(p.global&&(p.lastIndex=0),p.test(d))return g}return null}}},Nv=new qu,Yu=class{constructor(t){this.manager=t!==void 0?t:Nv,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Yu.DEFAULT_MATERIAL_NAME="__DEFAULT";var bo=class extends Qe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new rt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},qa=class extends bo{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Qe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new rt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},wc=new Jt,Uf=new P,Nf=new P,Ya=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new bt(512,512),this.map=null,this.mapPass=null,this.matrix=new Jt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new xo,this._frameExtents=new bt(1,1),this._viewportCount=1,this._viewports=[new xe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,i=this.matrix;Uf.setFromMatrixPosition(t.matrixWorld),e.position.copy(Uf),Nf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Nf),e.updateMatrixWorld(),wc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(wc),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(wc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var zf=new Jt,co=new P,Ec=new P,Ku=class extends Ya{constructor(){super(new un(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new bt(4,2),this._viewportCount=6,this._viewports=[new xe(2,1,1,1),new xe(0,1,1,1),new xe(3,1,1,1),new xe(1,1,1,1),new xe(3,0,1,1),new xe(1,0,1,1)],this._cubeDirections=[new P(1,0,0),new P(-1,0,0),new P(0,0,1),new P(0,0,-1),new P(0,1,0),new P(0,-1,0)],this._cubeUps=[new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,0,1),new P(0,0,-1)]}updateMatrices(t,e=0){let i=this.camera,s=this.matrix,r=t.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),co.setFromMatrixPosition(t.matrixWorld),i.position.copy(co),Ec.copy(i.position),Ec.add(this._cubeDirections[e]),i.up.copy(this._cubeUps[e]),i.lookAt(Ec),i.updateMatrixWorld(),s.makeTranslation(-co.x,-co.y,-co.z),zf.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(zf)}},Ka=class extends bo{constructor(t,e,i=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new Ku}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},$u=class extends Ya{constructor(){super(new Da(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},$a=class extends bo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Qe.DEFAULT_UP),this.updateMatrix(),this.target=new Qe,this.shadow=new $u}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var uh="\\[\\]\\.:\\/",zv=new RegExp("["+uh+"]","g"),hh="[^"+uh+"]",Fv="[^"+uh.replace("\\.","")+"]",Ov=/((?:WC+[\/:])*)/.source.replace("WC",hh),kv=/(WCOD+)?/.source.replace("WCOD",Fv),Bv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",hh),Hv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",hh),Vv=new RegExp("^"+Ov+kv+Bv+Hv+"$"),Gv=["material","materials","bones","map"],Zu=class{constructor(t,e,i){let s=i||Le.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Le=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(zv,"")}static parseTrackName(t){let e=Vv.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Gv.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let d=0;d<t.length;d++)if(t[d].name===c){c=d;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Le.Composite=Zu;Le.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Le.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Le.prototype.GetterByBindingType=[Le.prototype._getValue_direct,Le.prototype._getValue_array,Le.prototype._getValue_arrayElement,Le.prototype._getValue_toArray];Le.prototype.SetterByBindingTypeAndVersioning=[[Le.prototype._setValue_direct,Le.prototype._setValue_direct_setNeedsUpdate,Le.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Le.prototype._setValue_array,Le.prototype._setValue_array_setNeedsUpdate,Le.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Le.prototype._setValue_arrayElement,Le.prototype._setValue_arrayElement_setNeedsUpdate,Le.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Le.prototype._setValue_fromArray,Le.prototype._setValue_fromArray_setNeedsUpdate,Le.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var NM=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var sp=["丹田引气忌贪快，收住比引气更难。","山门石灯亮着，说明夜里有执事巡山。","测灵石认三样：根、骨、心头那口气。","旧账别拖，利息会自己长。","闭关闭的是门，不是心；心不静，坐十年也白坐。","剑冢的剑不认主人，只认握剑那只手上的茧。","藏经阁的灯油按月领，抄错一页要自己贴。","炼丹先看火，再看炉，最后才看方子。","渡劫台上没有侥幸，只有平时攒下的底子。","符纸裁边要齐，最后一笔要一口气画完。","后山雾重，进去前先记好回来的路。","同门之间账目要清，人情才长久。","心事放久了不会自己散，找个机会去问一句。","寿元是沙漏里最不经用的东西，别全花在等上。","每一年做完事再翻页，账本才不会漏。","灵根只定起点，走多远看你怎么用这一世。"],Wv=[{w:"./assets/scenes/title-r33-landscape.webp",p:"./assets/scenes/title-r33-portrait.webp",f:"./assets/scenes/title-r33-landscape.jpg"},{w:"./assets/art/w7/keyart-yujian-16x9.webp",p:"./assets/art/w7/keyart-yujian-9x16.webp",f:"./assets/art/w7/keyart-yujian-16x9.jpg"},{w:"./assets/art/w7/keyart-backhill-16x9.webp",p:"./assets/art/w7/keyart-backhill-9x16.webp",f:"./assets/art/w7/keyart-backhill-16x9.jpg"}],Gn=[];function Xv(){if(!Gn.length){Gn=sp.map((e,i)=>({t:e,i}));for(let e=Gn.length-1;e>0;e--){let i=Math.floor(Math.random()*(e+1));[Gn[e],Gn[i]]=[Gn[i],Gn[e]]}let t=window.__lxWaitLastTip;t!=null&&Gn.length>1&&Gn[0].i===t&&Gn.push(Gn.shift())}let n=Gn.shift();return window.__lxWaitLastTip=n.i,n.t}var dh=!1;function qv(){if(dh||typeof document>"u")return;if(document.getElementById("lx-wait-css")){dh=!0;return}let n=document.createElement("style");n.id="lx-wait-css",n.textContent=`
  .wx-wait { position: fixed; inset: 0; z-index: 9998; overflow: hidden; background: #070b10; color: #f3ead6;
    font-family: "Lingxu Serif", "Songti SC", "STSong", "Noto Serif SC", serif; cursor: pointer; }
  .wx-wait[hidden] { display: none; }
  .wx-bg { position: absolute; inset: -2%; }
  .wx-frame { position: absolute; inset: 0; opacity: 0; transition: opacity 700ms ease; }
  .wx-frame.on { opacity: 1; animation: wxPush 9s ease-out both; }
  .wx-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .wx-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(3,6,10,.28), transparent 38%, rgba(3,5,9,.86) 100%),
    radial-gradient(ellipse at 50% 42%, transparent 36%, rgba(2,4,8,.58) 100%); }
  .wx-card { position: absolute; left: clamp(20px, 6vw, 74px); right: clamp(20px, 6vw, 74px); bottom: clamp(26px, 6vh, 64px); z-index: 3; }
  .wx-kicker { font-size: 11px; letter-spacing: .38em; color: rgba(232,201,138,.82); text-shadow: 0 2px 12px #000; }
  .wx-title { margin-top: 8px; font-size: clamp(26px, 3.4vw, 44px); letter-spacing: .2em; color: #fbf1d8; text-shadow: 0 4px 24px #000; }
  .wx-tip { margin: 14px 0 12px; min-height: 1.8em; font-family: "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 14px; letter-spacing: .08em; color: rgba(244,235,216,.9); text-shadow: 0 2px 12px #000; transition: opacity 260ms ease; }
  .wx-tip.swap { opacity: 0; }
  .wx-track { position: relative; height: 14px; }
  .wx-bar { position: absolute; left: 0; right: 0; top: 6px; height: 3px; border-radius: 3px; background: rgba(255,255,255,.16); overflow: hidden; }
  .wx-bar i { display: block; height: 100%; width: 0%; background: linear-gradient(90deg, #b98d52, #f4dfae); box-shadow: 0 0 12px rgba(240,215,154,.55); }
  .wx-runner { position: absolute; top: -10px; left: 0%; width: 22px; height: 28px; transform: translateX(-50%); color: #f6e6bf; filter: drop-shadow(0 2px 4px rgba(0,0,0,.7)); animation: wxRun .52s steps(2) infinite; }
  .wx-runner svg { width: 100%; height: 100%; display: block; }
  .wx-meta { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-family: "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 11px; letter-spacing: .14em; color: rgba(232,201,138,.72); }
  .wx-skip { position: absolute; right: clamp(16px, 4vw, 36px); top: clamp(14px, 3vh, 28px); z-index: 4; min-width: 44px; min-height: 44px; padding: 0 18px; border: 1px solid rgba(232,201,138,.4); border-radius: 999px; background: rgba(5,8,13,.5); color: #f2e6c9; font: inherit; font-size: 12.5px; letter-spacing: .18em; cursor: pointer; }
  @keyframes wxPush { from { transform: scale(1.02); } to { transform: scale(1.09); } }
  @keyframes wxRun { 0% { transform: translateX(-50%) translateY(0) rotate(-4deg); } 100% { transform: translateX(-50%) translateY(-2px) rotate(5deg); } }
  html[data-motion="reduce"] .wx-frame.on, html[data-motion="reduce"] .wx-runner, .wx-wait.reduced .wx-frame.on, .wx-wait.reduced .wx-runner { animation: none !important; }
  @media (prefers-reduced-motion: reduce) { .wx-frame.on, .wx-runner { animation: none !important; } }
  @media (max-width: 640px) {
    .wx-card { bottom: 24px; }
    .wx-title { font-size: 26px; }
    .wx-tip { font-size: 13px; min-height: 3.2em; }
  }
  `,document.head.appendChild(n),dh=!0}function Yv(){return typeof document>"u"?!1:document.documentElement.dataset.motion==="reduce"||!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}var Kv='<svg viewBox="0 0 24 30" aria-hidden="true"><circle cx="12" cy="4.5" r="2.8" fill="currentColor"/><path d="M12 8l-3 6 4 2-1 8M12 8l5 4 3-1M9 14l-4 4M13 16l4 6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',Dn=null;function rp(){if(!Dn)return;let n=Dn;Dn=null;try{clearTimeout(n.cycleT),clearInterval(n.tipT),clearInterval(n.pctT)}catch{}try{window.removeEventListener("keydown",n.onKey,!0)}catch{}n.root.classList.add("leaving"),n.root.style.opacity="0",n.root.style.transition="opacity 260ms ease",setTimeout(()=>{try{n.root.remove()}catch{}},280)}function Qa(n={}){if(typeof document>"u"){n.href&&(location.href=n.href);return}qv(),rp();let t=Math.max(0,Number(n.minMs??2400)),e=Yv(),i=document.createElement("div");i.className="wx-wait"+(e?" reduced":""),i.id="lx-wait-v2",i.setAttribute("role","status"),i.setAttribute("aria-live","polite"),i.setAttribute("aria-label","正在前往下一处"),i.dataset.minMs=String(t),i.innerHTML=`
    <div class="wx-bg" aria-hidden="true">${Wv.map((f,_)=>`<div class="wx-frame${_===0?" on":""}" data-i="${_}"><picture><source media="(orientation: portrait)" srcset="${f.p}"><source srcset="${f.w}" type="image/webp"><img src="${f.f}" alt="" decoding="async"${_===0?' fetchpriority="high"':""}></picture></div>`).join("")}</div>
    <div class="wx-shade" aria-hidden="true"></div>
    <button type="button" class="wx-skip" id="wx-skip">跳过 ›</button>
    <div class="wx-card">
      <div class="wx-kicker">${n.kicker||"灵墟 · 山途"}</div>
      <div class="wx-title">${n.title||"且向云深处"}</div>
      <div class="wx-tip" id="wx-tip">${Xv()}</div>
      <div class="wx-track" aria-hidden="true">
        <div class="wx-bar"><i id="wx-bar"></i></div>
        <div class="wx-runner" id="wx-runner">${Kv}</div>
      </div>
      <div class="wx-meta"><span id="wx-phase">${n.phase||"正在铺开前路"}</span><em id="wx-pct">0%</em></div>
    </div>`,document.body.appendChild(i);let s=[...i.querySelectorAll(".wx-frame")],r=i.querySelector("#wx-bar"),o=i.querySelector("#wx-pct"),a=i.querySelector("#wx-runner"),l=i.querySelector("#wx-tip"),c=performance.now(),d={active:!0,minMs:t,reduced:e,shownAt:c,percent:0,frame:0,skipped:!1,done:!1,endedAt:0,tip:l.textContent};window.__lxWait=d;let h=0;Dn={root:i,stats:d,cycleT:0,tipT:0,pctT:0,onKey:null,finish:null},!e&&s.length>1&&(Dn.cycleT=setInterval(()=>{s[h].classList.remove("on"),h=(h+1)%s.length,s[h].classList.add("on"),d.frame=h},Math.max(1500,Math.round(t/2))));let u=()=>{let f=performance.now()-c,_=Math.max(0,Math.min(100,Math.round(f/Math.max(1,t)*100)));d.percent=_,r.style.width=_+"%",o.textContent=_+"%",a.style.left=_+"%",f>=t&&g(!1)},p=!1,g=f=>{if(!p){p=!0,d.skipped=!!f,d.done=!0,d.endedAt=performance.now(),d.elapsedMs=Math.round(d.endedAt-d.shownAt),d.active=!1;try{clearInterval(Dn?.pctT),clearInterval(Dn?.tipT),clearInterval(Dn?.cycleT)}catch{}try{window.removeEventListener("keydown",y,!0)}catch{}Dn=null,i.style.opacity="0",i.style.transition="opacity 240ms ease",setTimeout(()=>{try{i.remove()}catch{}n.href?n.replace?location.replace(n.href):location.href=n.href:n.onDone?.()},250)}},y=f=>{[" ","Spacebar"].includes(f.key)?(f.preventDefault(),g(!0)):f.key==="Escape"&&n.skipEscape!==!1&&g(!0)};Dn.finish=g,Dn.onKey=y,i.addEventListener("click",f=>{f.preventDefault(),g(!0)}),window.addEventListener("keydown",y,!0),Dn.pctT=setInterval(u,60),u();let m=n.tips&&n.tips.length?n.tips:null;if(m){let f=0;Dn.tipT=setInterval(()=>{l&&(l.classList.add("swap"),setTimeout(()=>{f=(f+1)%m.length,l.textContent=m[f],d.tip=m[f],l.classList.remove("swap")},240))},2200)}return d}typeof window<"u"&&(window.__lxWaitApi={showWait:Qa,hideWait:rp,WAIT_TIPS:sp});var ap="w7-b5.2-wait",el=Object.freeze({title:{key:"title",art:"title",accent:"#e8c98a",ink:"#10202a",kicker:"灵墟 · 山门",title:"山门",sub:"风从石阶上来，云在脚下慢慢散。",tip:"沿石阶往上，宗门在云海尽头。"},scenes:{key:"scenes",art:"title",accent:"#e8c98a",ink:"#10202a",kicker:"灵墟 · 仙途",title:"山门",sub:"第一笔落在这里，往后各凭灵根。",tip:"先看画，再落第一笔。"},yujian:{key:"yujian",art:"yujian",accent:"#f0d79a",ink:"#0b1a24",kicker:"御剑云游",title:"御剑穿云",sub:"山海在脚下，巨构在云中。",tip:"风从剑脊两侧过，别急着落。"},backhill:{key:"backhill",art:"backhill",accent:"#f0d79a",ink:"#0d1a18",kicker:"后山秘境",title:"三界门 · 心渊塔",sub:"三道门径并立，风从门里各走各的。",tip:"走近石坊，推门即入。"}}),tl="./assets/art/w7/";function lp(n){let t=n==="yujian"||n==="backhill"?n:"title";return{jpg16:`${tl}keyart-${t}-16x9.jpg`,webp16:`${tl}keyart-${t}-16x9.webp`,jpg9:`${tl}keyart-${t}-9x16.jpg`,webp9:`${tl}keyart-${t}-9x16.webp`}}function $v(){try{let n=JSON.parse(localStorage.getItem("lingxu.settings.v1")||"{}");return n&&typeof n=="object"?n:{}}catch{return{}}}function zr(n){let t=$v(),e=typeof document<"u"?document.documentElement:null,i=null;try{i=new URLSearchParams(location.search)}catch{}let s=!!(i&&(i.get("lite")==="1"||i.get("lowq")==="1"||i.get("q")==="low")),r=!!(i&&i.get("full")==="1"),o=!!(n&&n.reduced)||!!t.reduceMotion||!!(e&&e.dataset.motion==="reduce")||typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,a=!1,l="";try{let u=navigator.connection||navigator.mozConnection||navigator.webkitConnection;u&&(u.saveData?(a=!0,l="save-data"):/^(slow-2g|2g|3g)$/.test(String(u.effectiveType||""))&&(a=!0,l=`net-${u.effectiveType}`))}catch{}let c=String(t.quality||"").toLowerCase()==="low",d=!r&&(s||c||a||!!(n&&n.lite));return{lite:d,reduced:o,reason:s?"forced-lite":c?"quality-low":l||(d?"lite":"")}}var fh=!1;function Zv(){if(fh||typeof document>"u")return;if(document.getElementById("lx-w7b5-style")){fh=!0;return}let n=`
  .lx-tr { position: fixed; inset: 0; z-index: 9990; overflow: hidden; background: transparent;
    font-family: "Lingxu Serif", "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif;
    color: #f2e6c9; cursor: pointer; -webkit-tap-highlight-color: transparent;
    --x: 50%; --y: 50%; }
  .lx-tr[hidden] { display: none; }
  .lx-tr-art { position: absolute; inset: -2%; background-size: cover; background-position: center;
    clip-path: circle(0% at var(--x) var(--y));
    animation: lxTrInk 760ms cubic-bezier(.22,.72,.2,1) forwards;
    will-change: clip-path, transform, opacity; }
  .lx-tr-art picture, .lx-tr-art img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .lx-tr-art img { transform: scale(1.06); animation: lxTrPush 1100ms cubic-bezier(.2,.7,.2,1) forwards; }
  .lx-tr.lite { background: radial-gradient(ellipse at 50% 44%, #10202a, #04060a 72%); }
  .lx-tr.lite .lx-tr-art { clip-path: none; opacity: 0; animation: lxTrLiteIn 140ms ease forwards; }
  .lx-tr.lite .lx-tr-art img { animation: none; }
  .lx-tr-wash { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: screen; opacity: 0;
    background:
      radial-gradient(38% 34% at 18% 78%, color-mix(in srgb, var(--lx-accent, #e8c98a) 22%, transparent), transparent 72%),
      radial-gradient(46% 38% at 82% 22%, rgba(120, 196, 190, .18), transparent 74%),
      radial-gradient(58% 46% at 50% 108%, rgba(6, 10, 14, .72), transparent 78%);
    animation: lxTrWash 760ms ease forwards; }
  .lx-tr-shade { position: absolute; inset: 0; pointer-events: none; opacity: 0;
    animation: lxTrShade 760ms ease forwards;
    background:
      radial-gradient(ellipse at 50% 46%, rgba(4,7,11,.08) 0%, rgba(4,7,11,.44) 68%, rgba(3,5,9,.84) 100%),
      linear-gradient(180deg, rgba(3,6,10,.46), transparent 28%, transparent 62%, rgba(3,5,9,.62)); }
  .lx-tr-card { position: absolute; left: clamp(22px, 7vw, 92px); bottom: clamp(44px, 15vh, 150px);
    max-width: min(560px, 82vw); z-index: 2; pointer-events: none;
    animation: lxTrCard 520ms cubic-bezier(.2,.7,.2,1) 120ms both; }
  .lx-tr-kicker { font-size: 11px; letter-spacing: .42em; text-indent: .42em; color: rgba(232,201,138,.82);
    text-shadow: 0 2px 14px rgba(0,0,0,.85); }
  .lx-tr-title { margin-top: 12px; font-size: clamp(34px, 5.4vw, 68px); font-weight: 400;
    letter-spacing: .22em; text-indent: .22em; color: #fbf1d8;
    text-shadow: 0 4px 28px rgba(0,0,0,.8), 0 0 42px rgba(232,201,138,.18); }
  .lx-tr-ink { margin: 16px 0 12px; width: min(220px, 48vw); height: 2px;
    background: linear-gradient(90deg, rgba(232,201,138,.9), rgba(232,201,138,.15) 72%, transparent);
    transform-origin: left center; animation: lxTrInkLine 560ms cubic-bezier(.2,.7,.2,1) 180ms both; }
  .lx-tr-sub { font-family: "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif;
    font-size: 13px; line-height: 1.9; letter-spacing: .14em; color: rgba(238,228,206,.82);
    text-shadow: 0 2px 12px rgba(0,0,0,.9); }
  .lx-tr-hint { margin-top: 16px; font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
    font-size: 10.5px; letter-spacing: .24em; color: rgba(232,201,138,.46); }
  .lx-tr.still .lx-tr-art { clip-path: none !important; animation: none !important; }
  .lx-tr.still .lx-tr-art img { animation: none !important; transform: none !important; }
  .lx-tr.still .lx-tr-wash, .lx-tr.still .lx-tr-shade, .lx-tr.still .lx-tr-card, .lx-tr.still .lx-tr-ink { animation: none !important; }
  .lx-tr.still .lx-tr-wash { opacity: .55; }
  .lx-tr.still .lx-tr-shade { opacity: 1; }
  .lx-tr.still .lx-tr-card { opacity: 1; transform: none; }
  .lx-tr.lite .lx-tr-card { bottom: 50%; transform: translateY(50%); animation: lxTrCardLite 260ms ease both; }
  .lx-tr.lite .lx-tr-title { font-size: clamp(30px, 6vw, 44px); }
  .lx-tr.lite .lx-tr-wash { animation: none; opacity: .5; }
  .lx-tr.lite .lx-tr-ink { animation: none; }
  @keyframes lxTrInk {
    0% { clip-path: circle(0% at var(--x) var(--y)); opacity: .95; }
    55% { clip-path: circle(86% at var(--x) var(--y)); opacity: 1; }
    100% { clip-path: circle(155% at var(--x) var(--y)); opacity: 1; }
  }
  @keyframes lxTrLiteIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes lxTrShade { from { opacity: 0; } 50% { opacity: .85; } to { opacity: 1; } }
  @keyframes lxTrPush { from { transform: scale(1.08); } to { transform: scale(1.015); } }
  @keyframes lxTrWash { from { opacity: 0; } 40% { opacity: .95; } to { opacity: .55; } }
  @keyframes lxTrCard { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  @keyframes lxTrCardLite { from { opacity: 0; transform: translateY(calc(50% + 10px)); } to { opacity: 1; transform: translateY(50%); } }
  @media (max-width: 700px) {
    .lx-tr-card { left: 20px; right: 20px; bottom: clamp(34px, 12vh, 96px); max-width: none; }
    .lx-tr-title { font-size: clamp(30px, 9vw, 46px); letter-spacing: .16em; text-indent: .16em; }
    .lx-tr-kicker { font-size: 10px; letter-spacing: .3em; text-indent: .3em; }
    .lx-tr-sub { font-size: 12px; letter-spacing: .08em; }
  }
  @media (prefers-reduced-motion: reduce) {
    .lx-tr-art, .lx-tr-art img, .lx-tr-wash, .lx-tr-card, .lx-tr-ink { animation-duration: 1ms !important; }
  }
  `,t=document.createElement("style");t.id="lx-w7b5-style",t.textContent=n,document.head.appendChild(t),fh=!0}var op=new Set;function Jv(n){if(typeof document>"u"||!n)return;let t=el[n];if(!t)return;let e=zr();if(e.lite||e.reduced)return;let i=lp(t.art),s=i.webp16;if(!op.has(s)){op.add(s);try{let r=new Image;r.decoding="async",r.src=i.webp16}catch{}}}var En={active:!1,key:"",startedAt:0,duration:0,lite:!1,skipped:!1,done:!1},nl=null;function jv(n,t){return t?"":`<picture><source media="(max-aspect-ratio: 3/4)" srcset="${n.webp9}" type="image/webp"><source media="(max-aspect-ratio: 3/4)" srcset="${n.jpg9}" type="image/jpeg"><source srcset="${n.webp16}" type="image/webp"><img src="${n.jpg16}" alt="" decoding="async"></picture>`}function cp(n,t,e={}){if(typeof document>"u"){location.href=n;return}let i=el[t]||el.title,s=zr(e);if(s.reduced){En={active:!1,key:i.key,startedAt:performance.now(),duration:0,lite:!0,skipped:!1,done:!0},window.__lxTransition=En,e.replace?location.replace(n):location.href=n;return}if(En.active)return;if(!e.preview&&!e.hold){let f=performance.now();En={active:!0,key:i.key,startedAt:f,duration:Math.max(2400,Number(e.minMs)||2400),lite:s.lite,skipped:!1,done:!1,wait:!0},window.__lxTransition=En;try{document.dispatchEvent(new CustomEvent("lx:transition-start",{detail:{...En}}))}catch{}Qa({href:n,replace:e.replace,minMs:Number(e.minMs)||2400,kicker:i.kicker,title:i.title,phase:`前往 · ${i.title}`});return}Zv();let r=s.lite||!!e.lite,o=!!e.preview,a=o?Math.max(600,Math.min(5e3,Number(e.duration)||1600)):r?320:Math.max(600,Math.min(1100,Number(e.duration)||760)),l=document.createElement("div");l.className="lx-tr"+(r?" lite":"")+(e.still?" still":""),l.setAttribute("role","status"),l.setAttribute("aria-live","polite"),l.setAttribute("aria-label",`前往 ${i.title}`),l.style.setProperty("--lx-accent",i.accent),l.style.setProperty("--x",e.x!=null?`${Math.round(e.x)}px`:"50%"),l.style.setProperty("--y",e.y!=null?`${Math.round(e.y)}px`:"50%");let c=lp(i.art);l.innerHTML=`
    <div class="lx-tr-art" style="background:${r?`radial-gradient(ellipse at 50% 44%, ${i.ink}, #04060a 72%)`:"#0a1016"}">${jv(c,r)}</div>
    <div class="lx-tr-wash"></div>
    <div class="lx-tr-shade"></div>
    <div class="lx-tr-card">
      <div class="lx-tr-kicker">${i.kicker}</div>
      <div class="lx-tr-title">${i.title}</div>
      <div class="lx-tr-ink"></div>
      <div class="lx-tr-sub">${i.sub}</div>
      <div class="lx-tr-hint">${r?"轻量过场 · 轻点即达":"轻点任意处 · 立即前往"}</div>
    </div>`,document.body.appendChild(l);let d=performance.now();En={active:!0,key:i.key,startedAt:d,duration:a,lite:r,skipped:!1,done:!1},window.__lxTransition=En;try{document.dispatchEvent(new CustomEvent("lx:transition-start",{detail:{...En}}))}catch{}let h=!1,u=0,p=()=>{window.removeEventListener("keydown",m,!0),l.removeEventListener("pointerdown",y,!0),clearTimeout(u)},g=f=>{if(!h){h=!0,En.skipped=!!f,En.done=!0,En.active=!1,En.endedAt=performance.now(),p();try{document.dispatchEvent(new CustomEvent("lx:transition-end",{detail:{...En}}))}catch{}if(nl=null,e.onDone&&e.onDone(),o){try{l.remove()}catch{}return}e.replace?location.replace(n):location.href=n}};nl=()=>g(!0);let y=f=>{f&&f.type==="keydown"&&f.key==="Tab"||(f&&f.preventDefault&&f.type==="pointerdown"&&f.preventDefault(),g(!0))},m=f=>{f.key!=="Tab"&&g(!0)};l.addEventListener("pointerdown",y,!0),window.addEventListener("keydown",m,!0),e.hold||(u=setTimeout(()=>g(!1),a))}function ph(n={}){let t=typeof window<"u"?window.__lxLoading:null,e=t&&t.real&&Number.isFinite(t.startedAt)?t.startedAt:performance.now(),i={real:!0,version:ap,startedAt:e,finishedAt:0,doneWeight:0,totalWeight:0,percent:0,phase:n.phase||"",lite:!!n.lite,tasks:[],finished:!1},s=new Map,r={root:n.root||null,bar:n.bar||null,pct:n.pct||null,phase:n.phaseEl||null,tip:n.tipEl||null};function o(){let p=i.totalWeight>0?Math.max(0,Math.min(100,Math.round(i.doneWeight/i.totalWeight*100))):0;i.percent=p,r.bar&&(r.bar.style.width=`${p}%`),r.pct&&(r.pct.textContent=`${p}%`),r.phase&&i.phase&&(r.phase.textContent=i.phase),r.root&&(r.root.dataset.percent=String(p))}function a(p,g,y=1){if(s.has(p))return s.get(p);let m={id:p,label:g||p,weight:Math.max(.01,Number(y)||1),done:!1,started:!1};return s.set(p,m),i.tasks.push(m),i.totalWeight+=m.weight,o(),m}function l(p){let g=s.get(p);g&&(g.started=!0,i.phase=g.label,o())}function c(p){let g=s.get(p);!g||g.done||(g.done=!0,g.doneAt=performance.now(),i.doneWeight+=g.weight,i.phase=g.label,o())}function d(p){let g=s.get(p);!g||g.done||(g.failed=!0,c(p))}function h(p){i.phase=String(p||""),o()}function u(){i.finished||(i.finished=!0,i.finishedAt=performance.now(),i.elapsedMs=Math.round(i.finishedAt-i.startedAt),o(),r.root&&r.root.classList.add("done"),window.__lxLoading=i)}return o(),window.__lxLoading=i,{state:i,register:a,start:l,complete:c,fail:d,setPhase:h,finish:u,paint:o}}function Qv(n,t={}){return cp("#",n,Object.assign({still:!0},t,{preview:!0,hold:!0}))}function t_(){nl&&nl()}function e_(n={}){if(typeof document>"u"){n.onSwap?.(),n.onDone?.();return}let t=zr(n);if(t.reduced||!!n.reduced){n.onSwap?.(),n.onDone?.(),window.__lxSceneTransition={active:!1,lite:!0,reduced:!0,duration:0,skipped:!1,done:!0};return}let i={active:!0,lite:t.lite,reduced:!1,duration:Math.max(2400,Number(n.minMs)||2400),name:n.name||"",startedAt:performance.now(),swapped:!1,skipped:!1,done:!1};window.__lxSceneTransition=i;try{document.dispatchEvent(new CustomEvent("lx:scene-transition-start",{detail:{...i}}))}catch{}Qa({minMs:Number(n.minMs)||2400,kicker:n.kicker||"灵墟 · 换景",title:n.name||"云深不知处",phase:n.sub||"正在铺开眼前此景",skipEscape:!0,onDone(){if(!i.done){i.swapped=!0,i.done=!0,i.active=!1,i.endedAt=performance.now();try{n.onSwap?.()}catch(s){console.error("[w7b5] onSwap",s)}try{document.dispatchEvent(new CustomEvent("lx:scene-transition-end",{detail:{...i}}))}catch{}try{n.onDone?.()}catch(s){console.error("[w7b5] onDone",s)}}}})}typeof window<"u"&&(window.__lxW7B5=Object.assign(window.__lxW7B5||{},{version:ap,destinations:el,detectMode:zr,createLoader:ph,transitionTo:cp,previewTransition:Qv,cancelTransition:t_,playSceneTransition:e_,prewarmDestination:Jv}));var sn=Math.PI*2,n_=new Set;function Ae(n=1){let t=n>>>0||1;return function(){t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var le=(n,t,e)=>n<t?t:n>e?e:n,Qt=(n,t,e)=>n+(t-n)*e,$e=(n,t,e)=>{let i=le((e-n)/(t-n),0,1);return i*i*(3-2*i)};function il(n,t,e=0){let i=Math.sin(n*127.1+t*311.7+e*74.7)*43758.5453;return i-Math.floor(i)}function i_(n,t,e=0){let i=Math.floor(n),s=Math.floor(t),r=n-i,o=t-s,a=r*r*(3-2*r),l=o*o*(3-2*o),c=il(i,s,e),d=il(i+1,s,e),h=il(i,s+1,e),u=il(i+1,s+1,e);return c+(d-c)*a+(h-c)*l+(c-d-h+u)*a*l}function Ke(n,t,e=4,i=0){let s=.5,r=0,o=0;for(let a=0;a<e;a++)r+=s*i_(n,t,i+a*13.7),o+=s,n*=2.03,t*=2.01,s*=.5;return r/o}function Fr(n,t,e=0){let i=0,s=[[1,2,.55],[2,3,.3],[4,5,.18],[7,6,.1],[11,9,.05]];for(let[r,o,a]of s)i+=a*Math.sin(sn*(r*n+o*t)+e*1.7+1.9*Math.sin(sn*(o*n-r*t)+e));return i/1.18}function Wn(n,t){let e=document.createElement("canvas");return e.width=n,e.height=t,e}function ii(n,t,e){let i=Wn(n,t),s=i.getContext("2d"),r=s.createImageData(n,t),o=r.data,a=0;for(let l=0;l<t;l++)for(let c=0;c<n;c++){let d=e(c/(n-1||1),l/(t-1||1),c,l);o[a++]=le(d[0],0,255),o[a++]=le(d[1],0,255),o[a++]=le(d[2],0,255),o[a++]=d.length>3?le(d[3]*255,0,255):255}return s.putImageData(r,0,0),i}function De(n,{wrap:t="repeat",shared:e=!0,aniso:i=4}={}){let s=new Vn(n);return s.colorSpace=Ue,t==="clamp"?s.wrapS=s.wrapT=di:t==="x"?(s.wrapS=pi,s.wrapT=di):s.wrapS=s.wrapT=pi,s.anisotropy=i,s.needsUpdate=!0,e&&n_.add(s),s}var gh='"Lingxu Serif", "Noto Serif SC", "Songti SC", "STSong", "SimSun", "NSimSun", serif';function yh(n,t,e,i,s,r,o="rgba(26,32,31,0.42)",a=1.2){let l=e,c=i,d=r;n.strokeStyle=o,n.lineWidth=a,n.beginPath(),n.moveTo(l,c);let h=4+Math.floor(t()*5);for(let u=0;u<h;u++)d+=(t()-.5)*1.1,l+=Math.cos(d)*(s/h),c+=Math.sin(d)*(s/h),n.lineTo(l,c);n.stroke()}function s_(n=256,t=256,e=3){return ii(n,t,(i,s,r,o)=>{let a=Ke(r/46,o/46,4,e),l=Ke(r/6,o/6,2,e+11),c=Ke(r/90+5,o/90+2,3,e+23),d=.76+(a-.5)*.34+(l-.5)*.13+(c-.5)*.18;return[174*d,178*d,168*d]})}function r_(n){let t=n.getContext("2d"),e=Ae(77);for(let i=0;i<7;i++)yh(t,e,e()*n.width,e()*n.height,30+e()*60,e()*sn,"rgba(24,30,29,0.36)",1+e());for(let i=0;i<9;i++){let s=t.createRadialGradient(0,0,0,0,0,20+e()*34);s.addColorStop(0,"rgba(86,104,62,0.24)"),s.addColorStop(1,"rgba(86,104,62,0)"),t.save(),t.translate(e()*n.width,e()*n.height),t.fillStyle=s,t.fillRect(-60,-60,120,120),t.restore()}return n}function o_(n=512,t=512,e=7){let i=Wn(n,t),s=i.getContext("2d"),r=4,o=n/r,a=Ae(e*31+5);for(let l=0;l<r;l++)for(let c=0;c<r;c++){let d=.8+(a()-.5)*.18,h=[146*d,150*d,140*d];s.fillStyle=`rgb(${h[0]|0},${h[1]|0},${h[2]|0})`,s.fillRect(c*o,l*o,o,o);for(let u=0;u<900;u++){let p=c*o+a()*o,g=l*o+a()*o,y=.05+a()*.12;s.fillStyle=a()>.48?`rgba(235,232,215,${y})`:`rgba(24,30,28,${y})`;let m=.6+a()*1.6;s.fillRect(p,g,m,m)}for(let u=0;u<3;u++){let p=c*o+a()*o,g=l*o+a()*o,y=14+a()*34,m=s.createRadialGradient(p,g,0,p,g,y),f=a()>.4;m.addColorStop(0,f?"rgba(38,46,42,0.20)":"rgba(210,206,188,0.16)"),m.addColorStop(1,"rgba(0,0,0,0)"),s.fillStyle=m,s.fillRect(p-y,g-y,y*2,y*2)}a()>.35&&yh(s,a,c*o+a()*o,l*o+a()*o,20+a()*40,a()*sn,"rgba(22,28,27,0.38)",1+a()*.8)}s.strokeStyle="rgba(18,23,22,0.82)";for(let l=0;l<=r;l++)s.lineWidth=5,s.beginPath(),s.moveTo(0,l*o),s.lineTo(n,l*o),s.stroke(),s.beginPath(),s.moveTo(l*o,0),s.lineTo(l*o,t),s.stroke();s.strokeStyle="rgba(228,224,206,0.16)",s.lineWidth=1.2;for(let l=0;l<=r;l++)for(let c of[-3,0])s.beginPath(),s.moveTo(0,l*o+3+c),s.lineTo(n,l*o+3+c),s.stroke(),s.beginPath(),s.moveTo(l*o+3+c,0),s.lineTo(l*o+3+c,t),s.stroke();for(let l=0;l<42;l++){let c=a()>.5,d=Math.round(a()*r)*o+(a()-.5)*5,h=a()*(c?t:n),u=s.createRadialGradient(0,0,0,0,0,10+a()*22);u.addColorStop(0,`rgba(74,96,56,${.22+a()*.25})`),u.addColorStop(1,"rgba(74,96,56,0)"),s.save(),s.translate(c?d:h,c?h:d),s.fillStyle=u,s.fillRect(-40,-40,80,80),s.restore()}return i}function a_(n=512,t=512,e=11){let i=ii(n,t,(o,a,l,c)=>{let d=Ke(l/30,c/90,4,e)*.6+Ke(l/90,c/26,3,e+7)*.4,h=Ke(l/13,c/13,3,e+31),u=.52+(d-.5)*.62+(h-.5)*.22,p=.04*Ke(l/70,c/70,2,e+44)-.02;return[112*u*(1+p),118*u,114*u*(1-p)]}),s=i.getContext("2d"),r=Ae(e*17+3);for(let o=0;o<16;o++){let a=r()*n,l=r()*t*.5,c=s.createLinearGradient(a,l,a+(r()-.5)*20,l+80+r()*120);c.addColorStop(0,"rgba(14,20,20,0.42)"),c.addColorStop(1,"rgba(14,20,20,0)"),s.strokeStyle=c,s.lineWidth=1+r()*2.4,s.beginPath(),s.moveTo(a,l),s.bezierCurveTo(a+(r()-.5)*16,l+30,a+(r()-.5)*22,l+70,a+(r()-.5)*28,l+110+r()*80),s.stroke()}for(let o=0;o<12;o++){let a=s.createRadialGradient(0,0,0,0,0,24+r()*46);a.addColorStop(0,`rgba(66,88,54,${.16+r()*.18})`),a.addColorStop(1,"rgba(66,88,54,0)"),s.save(),s.translate(r()*n,r()*t),s.fillStyle=a,s.fillRect(-80,-80,160,160),s.restore()}for(let o=0;o<10;o++)yh(s,r,r()*n,r()*t,30+r()*70,r()*sn,"rgba(8,12,12,0.55)",1+r()*1.6);return i}function l_(n=256,t=512,e=5){return ii(n,t,(i,s,r,o)=>{let a=.16*Fr(i*2,s*1,e)+.06*Fr(i*4,s*2,e+9),l=.5+.5*Math.sin(sn*(i*9+a*4)),c=.5+.5*Math.sin(sn*(i*31+a*9+.3)),d=Ke(r/26,o/40,2,e+3),h=.68+l*.26+(c-.5)*.1+(d-.5)*.16;return d>.72&&(h*=.82),[176*h,132*h,92*h]})}function c_(n=256,t=256,e=9){let i=ii(n,t,(l,c,d,h)=>{let p=.72+(Ke(d/30,h/30,3,e)-.5)*.3;return[62*p,74*p,78*p]}),s=i.getContext("2d"),r=Ae(e*7+1),o=8,a=n/o;for(let l=0;l<o;l++){let c=l*a,d=s.createLinearGradient(c,0,c+a,0);d.addColorStop(0,"rgba(10,14,15,0.62)"),d.addColorStop(.38,"rgba(182,196,196,0.22)"),d.addColorStop(.55,"rgba(182,196,196,0.10)"),d.addColorStop(.82,"rgba(8,12,13,0.55)"),d.addColorStop(1,"rgba(8,12,13,0.7)"),s.fillStyle=d,s.fillRect(c,0,a,t)}for(let l=0;l<t;l+=32){let c=s.createLinearGradient(0,l,0,l+32);c.addColorStop(0,"rgba(8,11,12,0.62)"),c.addColorStop(.16,"rgba(8,11,12,0.3)"),c.addColorStop(.34,"rgba(200,210,206,0.10)"),c.addColorStop(1,"rgba(8,11,12,0.12)"),s.fillStyle=c,s.fillRect(0,l,n,32)}for(let l=0;l<26;l++){let c=s.createRadialGradient(0,0,0,0,0,6+r()*16);c.addColorStop(0,`rgba(84,104,60,${.18+r()*.24})`),c.addColorStop(1,"rgba(84,104,60,0)"),s.save(),s.translate(r()*n,r()*t),s.fillStyle=c,s.fillRect(-30,-30,60,60),s.restore()}return i}function u_(n=128,t=256,e=13){return ii(n,t,(i,s,r,o)=>{let a=Fr(i*5,s*1.2,e)*.5+.5,l=Fr(i*13+.2,s*2.5,e+5)*.5+.5,c=.42+a*.42+(l-.5)*.26,d=.06*a;return[118*c*(1+d),104*c,84*c]})}function h_(n=256,t=21){let e=Wn(n,n),i=e.getContext("2d"),s=Ae(t),r=["#1d3a32","#27493d","#335a48","#466b53","#5b7d5f"],o=[[.5,.5,1],[.28,.36,.62],[.72,.38,.6],[.38,.72,.56],[.68,.7,.58],[.18,.62,.45],[.84,.62,.42]];for(let[a,l,c]of o){let d=55+Math.floor(s()*25);for(let h=0;h<d;h++){let u=s()*sn,p=(.12+s()*.24)*n*c,g=a*n+(s()-.5)*14*c,y=l*n+(s()-.5)*14*c,m=(s()-.5)*.7,f=g+Math.cos(u)*p,_=y+Math.sin(u)*p,v=(g+f)/2+Math.cos(u+1.3+m)*p*.16,x=(y+_)/2+Math.sin(u+1.3+m)*p*.16;i.strokeStyle=r[Math.floor(s()*r.length)],i.lineWidth=1.1+s()*1.6,i.lineCap="round",i.beginPath(),i.moveTo(g,y),i.quadraticCurveTo(v,x,f,_),i.stroke()}}return e}function d_(n=256,t=31){let e=Wn(n,n),i=e.getContext("2d"),s=Ae(t),r=["#1f3c2c","#2a4c36","#355c40","#456d4a","#567c54","#3c5a3a"],o=[[.5,.5,1],[.27,.35,.66],[.72,.4,.64],[.36,.74,.6],[.7,.72,.58],[.16,.66,.46],[.84,.62,.44],[.5,.2,.5]];for(let[a,l,c]of o)for(let d=0;d<34;d++){let h=s()*sn,u=Math.sqrt(s())*.22*n*c,p=a*n+Math.cos(h)*u,g=l*n+Math.sin(h)*u*.8,y=s()*sn,m=(.035+s()*.05)*n*c;i.fillStyle=r[Math.floor(s()*r.length)],i.beginPath(),i.ellipse(p,g,m,m*(.34+s()*.16),y,0,sn),i.fill()}return e}function f_(n=128,t=41){let e=Wn(n,n),i=e.getContext("2d"),s=Ae(t),r=["#294638","#355746","#456a50","#54775a","#3a5a44"];for(let o=0;o<46;o++){let a=.2*n+s()*.6*n,l=(.3+s()*.58)*n,c=(s()-.5)*.5*n;i.strokeStyle=r[Math.floor(s()*r.length)],i.lineWidth=1.4+s()*1.6,i.lineCap="round",i.beginPath(),i.moveTo(a,n),i.quadraticCurveTo(a+c*.3,n-l*.55,a+c,n-l),i.stroke()}return e}function p_(n=256,t=51){return ii(n,n,(e,i)=>{let s=(e-.5)*2,r=(i-.5)*2,o=Math.sqrt(s*s+r*r*1.5),a=Ke(e*4.2+3,i*4.2+7,4,t),l=Ke(e*9+1,i*9+2,3,t+5),c=$e(.92,.18,o+(a-.5)*.5);return c*=.38+.62*$e(.28,.78,a*.7+l*.3),c=le(c*1.12,0,1),[255,255,255,c]})}function m_(n=128){return ii(n,n,(t,e)=>{let i=(t-.5)*2,s=(e-.5)*2,r=Math.min(1,Math.sqrt(i*i+s*s)),o=Math.pow(Math.max(0,1-r),2.6)+Math.pow(Math.max(0,1-r*2.4),1.6)*.5;return[255,255,255,le(o,0,1)]})}function g_(n=128){return ii(n,n,(t,e)=>{let i=(t-.5)*2,s=(e-.5)*2,r=Math.sqrt(i*i+s*s),o=Math.pow(Math.max(0,1-r*2.2),2.2),a=Math.exp(-Math.abs(i)*16)*Math.pow(Math.max(0,1-Math.abs(s)),3)+Math.exp(-Math.abs(s)*16)*Math.pow(Math.max(0,1-Math.abs(i)),3),l=Math.exp(-Math.abs(i-s)*22)*Math.pow(Math.max(0,1-Math.abs(i+s)*.9),4)+Math.exp(-Math.abs(i+s)*22)*Math.pow(Math.max(0,1-Math.abs(i-s)*.9),4);return[255,255,255,le(o+a*.65+l*.22,0,1)]})}function y_(n=64,t=256){return ii(n,t,(e,i)=>{let s=(e-.5)*2,r=Math.exp(-s*s*5.2),o=Math.pow(i,1.9)*$e(1,.86,i)+0;return[255,255,255,le(r*(.2+.8*o),0,1)]})}function mh(n=128,t=192,{warm:e=!0,seed:i=5,dense:s=!1}={}){let r=Wn(n,t),o=r.getContext("2d");if(e){let p=o.createRadialGradient(n*.5,t*.44,4,n*.5,t*.5,n*.78);p.addColorStop(0,"#fff0c8"),p.addColorStop(.45,"#ffd995"),p.addColorStop(.82,"#e8a960"),p.addColorStop(1,"#b57a3e"),o.fillStyle=p}else{let p=o.createLinearGradient(0,0,0,t);p.addColorStop(0,"#d8cba8"),p.addColorStop(1,"#8a7a5e"),o.fillStyle=p}o.fillRect(0,0,n,t);let a=Ae(i);for(let p=0;p<160;p++)o.fillStyle=`rgba(${a()>.5?"255,240,210":"70,40,20"},${.04+a()*.06})`,o.fillRect(a()*n,a()*t,1+a()*3,1+a()*2);o.strokeStyle="#231812",o.lineCap="square";let l=Math.max(4,n*.045),c=()=>{o.lineWidth=l*1.8,o.strokeRect(l*.7,l*.7,n-l*1.4,t-l*1.4)};o.lineWidth=l;let d=s?4:3,h=s?6:5;for(let p=1;p<d;p++){let g=n*p/d;o.beginPath(),o.moveTo(g,0),o.lineTo(g,t),o.stroke()}for(let p=1;p<h;p++){let g=t*p/h;o.beginPath(),o.moveTo(0,g),o.lineTo(n,g),o.stroke()}c(),o.lineWidth=l*.6;let u=Math.min(n,t)*.16;for(let[p,g,y,m]of[[0,0,1,1],[n,0,-1,1],[0,t,1,-1],[n,t,-1,-1]])o.strokeRect(p+y*u*.55,g+m*u*.55,y*u*.7,m*u*.9);return r}function up(n,{w:t=512,h:e=176,size:i,sub:s="",seed:r=3}={}){let o=Wn(t,e),a=o.getContext("2d"),l=a.createLinearGradient(0,0,0,e);l.addColorStop(0,"#2a2018"),l.addColorStop(.5,"#1b1510"),l.addColorStop(1,"#120e0b"),a.fillStyle=l,a.fillRect(0,0,t,e);let c=Ae(r);for(let _=0;_<60;_++){a.strokeStyle=`rgba(${c()>.5?"120,90,55":"0,0,0"},${.04+c()*.08})`,a.lineWidth=1+c()*2,a.beginPath();let v=c()*e;a.moveTo(0,v),a.bezierCurveTo(t*.33,v+(c()-.5)*14,t*.66,v+(c()-.5)*14,t,v+(c()-.5)*8),a.stroke()}let d=a.createLinearGradient(0,0,0,e);d.addColorStop(0,"#f4dfa8"),d.addColorStop(.45,"#c9a86a"),d.addColorStop(1,"#8f7442"),a.strokeStyle=d,a.lineWidth=Math.max(3,e*.03),a.strokeRect(e*.06,e*.07,t-e*.12,e-e*.14),a.lineWidth=Math.max(1.5,e*.012),a.strokeStyle="rgba(201,168,106,0.65)",a.strokeRect(e*.115,e*.13,t-e*.23,e-e*.26),a.fillStyle="rgba(201,168,106,0.55)";for(let[_,v,x,S]of[[0,0,1,1],[t,0,-1,1],[0,e,1,-1],[t,e,-1,-1]])a.beginPath(),a.arc(_+x*e*.32,v+S*e*.32,e*.035,0,sn),a.fill();let h=[...n],u=t*.78,p=i||Math.min(e*.56,u/Math.max(h.length,1)*.92);a.font=`700 ${p}px ${gh}`,a.textAlign="center",a.textBaseline="middle";let g=p*.16,y=h.length*p+(h.length-1)*g,m=(t-y)/2+p/2,f=e*(s?.46:.5);for(let _ of h){a.save(),a.shadowColor="rgba(0,0,0,0.75)",a.shadowBlur=p*.14,a.shadowOffsetY=p*.05;let v=a.createLinearGradient(0,f-p*.52,0,f+p*.52);v.addColorStop(0,"#fff2c8"),v.addColorStop(.42,"#f0d79a"),v.addColorStop(.72,"#c9a86a"),v.addColorStop(1,"#9b7d48"),a.fillStyle=v,a.fillText(_,m,f),a.restore(),a.strokeStyle="rgba(60,40,18,0.55)",a.lineWidth=1.2,a.strokeText(_,m,f),m+=p+g}return s&&(a.font=`500 ${p*.26}px ${gh}`,a.fillStyle="rgba(201,168,106,0.85)",a.textAlign="center",a.fillText(s,t/2,e*.82)),o}function hp(n,{w:t=128,h:e=384,bg:i="#7b332b",bg2:s="#5a231e",fg:r="#f0d79a",seed:o=4}={}){let a=Wn(t,e),l=a.getContext("2d"),c=l.createLinearGradient(0,0,t,0);c.addColorStop(0,s),c.addColorStop(.22,i),c.addColorStop(.5,i),c.addColorStop(.78,i),c.addColorStop(1,s),l.fillStyle=c,l.fillRect(0,0,t,e);let d=l.getImageData(0,0,t,e),h=d.data;for(let m=0;m<e;m++)for(let f=0;f<t;f++){let _=(m*t+f)*4,v=.86+.24*Fr(f/t*2,m/e*6,o)+.08*Fr(f/t*8,m/e*3,o+5);h[_]=le(h[_]*v,0,255),h[_+1]=le(h[_+1]*v,0,255),h[_+2]=le(h[_+2]*v,0,255);let x=.7+.3*Math.sin(Math.PI*m/e);h[_]*=x,h[_+1]*=x,h[_+2]*=x}l.putImageData(d,0,0),l.fillStyle="rgba(201,168,106,0.9)",l.fillRect(t*.08,e*.025,t*.84,5),l.fillRect(t*.08,e*.955,t*.84,5),l.strokeStyle="rgba(201,168,106,0.45)",l.lineWidth=2,l.strokeRect(t*.12,e*.055,t*.76,e*.89);let u=[...n],p=Math.min(t*.6,e*.66/u.length);l.font=`700 ${p}px ${gh}`,l.textAlign="center",l.textBaseline="middle",l.shadowColor="rgba(0,0,0,0.5)",l.shadowBlur=4,l.fillStyle=r;let g=u.length*p*1.12,y=e*.12+(e*.76-g)/2+p*.56;for(let m of u)l.fillText(m,t/2,y),y+=p*1.12;l.shadowBlur=0,l.fillStyle="rgba(201,168,106,0.65)";for(let m=t*.14;m<t*.9;m+=t*.1)l.fillRect(m,e*.96,2.5,e*.035);return a}function dp({w:n=2048,h:t=512,seed:e=1,peaks:i=5,height:s=.72,base:r=.9,colorTop:o="#8ea6b0",colorBot:a="#6b8592",trees:l=!0,treeColor:c="#3d5760",fade:d=.55}={}){let h=Wn(n,t),u=h.getContext("2d"),p=Ae(e*101+7),g=(v,x,S,w=1.45)=>Math.pow(1-Math.abs(Math.sin(Math.PI*(v*x+S))),w),y=v=>{let x=g(v,i,.13+e*.07,1.6)*.62,S=g(v,i*2+1,.41+e*.11,1.5)*.26,w=g(v,i*3+2,.73+e*.17,1.4)*.12,E=x+S+w;return le(.18+E*.82,0,1)},m=v=>t*(r-y(v)*s),f=(v,x,S,w=1,E=c)=>{u.beginPath(),u.moveTo(0,t);for(let M=0;M<=n;M+=2)u.lineTo(M,v(M/n));u.lineTo(n,t),u.closePath();let C=u.createLinearGradient(0,0,0,t);if(C.addColorStop(0,x),C.addColorStop(1,S),u.globalAlpha=w,u.fillStyle=C,u.fill(),l){u.fillStyle=E;for(let M=0;M<n;M+=7+Math.floor(p()*12)){let b=M/n,A=v(b);if(A>t*.78)continue;let D=6+p()*14,I=2+p()*3.4;u.globalAlpha=w*(.55+p()*.35),u.beginPath(),u.moveTo(M,A+2),u.lineTo(M-I,A-D*.45),u.lineTo(M-I*.3,A-D*.5),u.lineTo(M-I*.8,A-D),u.lineTo(M+I*.2,A-D*.55),u.lineTo(M+I*.7,A-D*.6),u.lineTo(M+I,A-D*.35),u.closePath(),u.fill()}u.globalAlpha=w}u.save(),u.globalCompositeOperation="source-atop";for(let M=0;M<90;M++){let b=p()*n,A=v(b/n)+6+p()*80;u.strokeStyle=p()>.5?"rgba(255,255,255,0.055)":"rgba(6,14,18,0.12)",u.lineWidth=1+p()*2.4,u.beginPath(),u.moveTo(b,A),u.bezierCurveTo(b+(p()-.5)*18,A+18,b+(p()-.5)*24,A+40,b+(p()-.5)*40,A+60+p()*60),u.stroke()}u.lineWidth=2.4,u.strokeStyle="rgba(255,240,214,0.22)",u.beginPath();for(let M=0;M<=n;M+=3){let b=M/n,A=v(b);b===0?u.moveTo(M,A):u.lineTo(M,A)}u.stroke(),u.restore()};f(v=>{let x=g(v,i+2,.57+e*.13,1.3)*.6+g(v,i*2+3,.21,1.5)*.4;return t*(r-(.24+x*.72)*s*.86)},o,a,.72,c),u.globalAlpha=1,f(m,o,a,1,c),u.globalCompositeOperation="destination-out";let _=u.createLinearGradient(0,t*(r-s*.04),0,t);return _.addColorStop(0,"rgba(0,0,0,0)"),_.addColorStop(d,"rgba(0,0,0,0.5)"),_.addColorStop(1,"rgba(0,0,0,1)"),u.fillStyle=_,u.fillRect(0,0,n,t),u.globalCompositeOperation="source-over",h}function fp(n=1024,{ring:t=!0,glow:e=.9,tone:i="#ffe2ad",tone2:s="#ffb878",accent:r="#e8c078"}={}){let o=Wn(n,n),a=o.getContext("2d"),l=n/2,c=n/2,d=n*.46;a.translate(l,c);let h=i;a.strokeStyle=h,a.fillStyle=h,a.shadowColor=e?s:"transparent",a.shadowBlur=n*.012*e,a.lineCap="round",a.lineJoin="round";let u=(f,_,v=1)=>{a.globalAlpha=v,a.lineWidth=_,a.beginPath(),a.arc(0,0,f,0,sn),a.stroke(),a.globalAlpha=1};u(d,n*.011),u(d*.93,n*.004,.8);for(let f=0;f<64;f++){let _=f/64*sn,v=f%8===0,x=d*(v?.86:.895),S=d*.925;a.globalAlpha=v?.95:.55,a.lineWidth=v?n*.008:n*.004,a.beginPath(),a.moveTo(Math.cos(_)*x,Math.sin(_)*x),a.lineTo(Math.cos(_)*S,Math.sin(_)*S),a.stroke()}a.globalAlpha=1;let p=[[1,1,1],[1,1,0],[1,0,1],[1,0,0],[0,1,1],[0,1,0],[0,0,1],[0,0,0]],g=sn/8,y=d*.76;for(let f=0;f<8;f++){let _=-Math.PI/2+f*g;a.save(),a.translate(Math.cos(_)*y,Math.sin(_)*y),a.rotate(_+Math.PI/2);let v=n*.115,x=n*.022,S=n*.034;for(let w=0;w<3;w++){let E=(w-1)*S;a.globalAlpha=.95,a.lineWidth=x,p[f][w]?(a.beginPath(),a.moveTo(-v/2,E),a.lineTo(v/2,E),a.stroke()):(a.beginPath(),a.moveTo(-v/2,E),a.lineTo(-v*.13,E),a.stroke(),a.beginPath(),a.moveTo(v*.13,E),a.lineTo(v/2,E),a.stroke())}a.restore()}a.globalAlpha=1,u(d*.62,n*.008,.9),u(d*.56,n*.003,.7);let m=Ae(97);for(let f=0;f<8;f++){let _=-Math.PI/2+(f+.5)*g;a.save(),a.translate(Math.cos(_)*d*.67,Math.sin(_)*d*.67),a.rotate(_+Math.PI/2),a.strokeStyle=i,a.lineWidth=n*.007,a.globalAlpha=.9,a.beginPath();let v=n*.028;a.moveTo(-v*.6,-v),a.lineTo(v*.5,-v),a.lineTo(v*.5,-v*.2),a.lineTo(-v*.3,-v*.2),a.lineTo(-v*.3,v*.5),a.lineTo(v*.6,v*.5),a.moveTo(-v*.7,v),a.lineTo(v*.2,v),m()>.4&&(a.moveTo(0,-v*.1),a.lineTo(0,v*.8)),a.stroke(),a.restore()}a.globalAlpha=1,a.lineWidth=n*.008,a.globalAlpha=.9,a.beginPath();for(let f=0;f<=100;f++){let _=f/100,v=_*sn*2.2,x=d*(.1+.3*_),S=Math.cos(v)*x,w=Math.sin(v)*x;f===0?a.moveTo(S,w):a.lineTo(S,w)}a.stroke(),a.globalAlpha=1,u(d*.2,n*.006,.9),u(d*.11,n*.005,.85),a.globalAlpha=.32,a.lineWidth=n*.004,a.beginPath();for(let f=0;f<8;f++){let _=-Math.PI/2+f*3*g%sn,v=Math.cos(_)*d*.6,x=Math.sin(_)*d*.6;f===0?a.moveTo(v,x):a.lineTo(v,x)}return a.closePath(),a.stroke(),a.globalAlpha=1,a.shadowBlur=0,o}function x_(n=64){return ii(n,n,(t,e)=>{let i=(t-.5)*2,s=(e-.5)*2,r=Math.sqrt(i*i+s*s),o=Math.pow(Math.max(0,1-r),1.8)+Math.pow(Math.max(0,1-r*2.5),2)*.7;return[255,255,255,le(o,0,1)]})}var sl=null;function _e(){if(sl)return sl;let n=r_(s_(256,256,3)),t=o_(512,512,7),e=a_(512,512,11),i=l_(256,512,5),s=c_(256,256,9),r=u_(128,256,13),o=h_(256,21),a=d_(256,31),l=f_(128,41),c=p_(256,51),d=m_(128),h=g_(128),u=y_(64,256),p=x_(64);return sl={stone:De(n,{aniso:4}),slab:De(t,{aniso:8}),cliff:De(e,{aniso:4}),wood:De(i,{aniso:4}),roof:De(s,{aniso:8}),bark:De(r,{aniso:2}),needle:De(o,{wrap:"clamp",aniso:2}),leaf:De(a,{wrap:"clamp",aniso:2}),grass:De(l,{wrap:"clamp",aniso:2}),cloud:De(c,{wrap:"clamp",aniso:1}),glow:De(d,{wrap:"clamp",aniso:1}),star:De(h,{wrap:"clamp",aniso:1}),beam:De(u,{wrap:"x",aniso:1}),spore:De(p,{wrap:"clamp",aniso:1}),latticeWarm:De(mh(128,192,{warm:!0,seed:5}),{wrap:"clamp",aniso:2}),latticeWarmTall:De(mh(128,256,{warm:!0,seed:8,dense:!0}),{wrap:"clamp",aniso:2}),latticeDim:De(mh(128,192,{warm:!1,seed:6}),{wrap:"clamp",aniso:2})},sl}var v_=new P(0,1,0),mp=new P,gp=new P,rl=new gn,ol=new Jt,pp=new yn;function Eo(n,t,e){let i=n.mats[t];return i||(i=e(),i.userData.sjKey=t,n.mats[t]=i),i}function Fe(n,t,e){return Eo(n,t,()=>new ke(e))}function zs(n,t,e){return Eo(n,t,()=>new ve(e))}function Or(n,t=10003357,e){let i=_e();return Fe(n,e||"stone_"+t,{map:i.stone,color:t,roughness:.94,metalness:.02})}function Fs(n,t=9081740,e){let i=_e();return Fe(n,e||"cliff_"+t,{map:i.cliff,color:t,roughness:.97,metalness:0})}function al(n,t=7031350,e){let i=_e();return Fe(n,e||"wood_"+t,{map:i.wood,color:t,roughness:.86,metalness:.02})}function __(n,t=16777215,e){let i=_e();return Fe(n,e||"roof_"+t,{map:i.roof,color:t,roughness:.7,metalness:.14,side:jt,shadowSide:jt})}function He(n,t="gold"){return Fe(n,t,{color:14202488,roughness:.36,metalness:.82,emissive:4862998,emissiveIntensity:.35})}function So(n,t="iron"){return Fe(n,t,{color:4870484,roughness:.52,metalness:.78,emissive:658960,emissiveIntensity:.3})}function xh(n,t="steel"){return Fe(n,t,{color:11056310,roughness:.3,metalness:.92,emissive:1713192,emissiveIntensity:.35})}function si(n,t=1841688,e){return Fe(n,e||"dark_"+t,{color:t,roughness:.9,metalness:.05})}function To(n,{p:t=[0,0,0],r:e=[0,0,0],s:i=[1,1,1]}={}){pp.set(e[0],e[1],e[2],"YXZ"),rl.setFromEuler(pp);let s=typeof i=="number"?[i,i,i]:i;return ol.compose(mp.set(t[0],t[1],t[2]),rl,gp.set(s[0],s[1],s[2])),n.applyMatrix4(ol),n}function mi(n){let t=[],e=0;for(let l of n){if(!l)continue;let c=l.index?l.toNonIndexed():l;t.push(c),e+=c.attributes.position.count}let i=new Float32Array(e*3),s=new Float32Array(e*3),r=new Float32Array(e*2),o=0;for(let l of t)i.set(l.attributes.position.array,o*3),l.attributes.normal&&s.set(l.attributes.normal.array,o*3),l.attributes.uv&&r.set(l.attributes.uv.array,o*2),o+=l.attributes.position.count;let a=new Me;return a.setAttribute("position",new Zt(i,3)),a.setAttribute("normal",new Zt(s,3)),a.setAttribute("uv",new Zt(r,2)),a.computeBoundingSphere(),a}function At(n,t,e,i=[1,1]){let s=new Ne(n,t,e);return(i[0]!==1||i[1]!==1)&&M_(s,i[0],i[1]),s}function M_(n,t,e){let i=n.attributes.uv;if(!i)return n;for(let s=0;s<i.count;s++)i.setXY(s,i.getX(s)*t,i.getY(s)*e);return i.needsUpdate=!0,n}function Ns(n,t,e,i=8,s=!1){return new be(n,t,e,i,1,s)}function tt(n,t,e,i={}){let s=new mt(t,e);return(i.x!==void 0||i.y!==void 0||i.z!==void 0)&&s.position.set(i.x||0,i.y||0,i.z||0),(i.rx||i.ry||i.rz)&&s.rotation.set(i.rx||0,i.ry||0,i.rz||0),i.s!==void 0&&(typeof i.s=="number"?s.scale.setScalar(i.s):s.scale.set(i.s[0],i.s[1],i.s[2])),s.castShadow=!!i.cast,s.receiveShadow=!!i.recv,i.order!==void 0&&(s.renderOrder=i.order),n.add(s),s}function Ve(n,t=0,e=0,i=0,s=0){let r=new ie;return r.position.set(t,e,i),r.rotation.y=s,n.add(r),r}function b_({w:n,d:t,h:e,rw:i=n*.42,lift:s=.5,seg:r=8,uSeg:o=8,tile:a=1.8,slopeTile:l=1.25}){let c=n/2*1.07,d=t/2*1.07,h=Math.max(.002,i/2),u=[],p=[],g=[],y=(w,E)=>e*(.3*w+.7*w*w)+s*Math.pow(1-w,3)*Math.pow(Math.abs(E),3),m=w=>Qt(c,h,w),f=w=>Qt(d,0,w),_=(w,E)=>{let C=u.length/3;for(let M=0;M<=r;M++){let b=M/r;for(let A=0;A<=o;A++){let D=A/o*2-1,I=w(b,D);u.push(I[0],I[1],I[2]);let z=E(b,D);p.push(z[0],z[1])}}for(let M=0;M<r;M++)for(let b=0;b<o;b++){let A=C+M*(o+1)+b,D=A+1,I=A+o+1,z=I+1;g.push(A,I,D,D,I,z)}},v=Math.hypot(d,e)/l,x=Math.hypot(c-h,e)/l;_((w,E)=>[E*m(w),y(w,E),f(w)],(w,E)=>[(E+1)/2*(c*2/a),w*v]),_((w,E)=>[-E*m(w),y(w,E),-f(w)],(w,E)=>[(E+1)/2*(c*2/a),w*v]),_((w,E)=>[-m(w),y(w,E),E*f(w)],(w,E)=>[(E+1)/2*(d*2/a),w*x]),_((w,E)=>[m(w),y(w,E),-E*f(w)],(w,E)=>[(E+1)/2*(d*2/a),w*x]);let S=new Me;return S.setAttribute("position",new me(u,3)),S.setAttribute("uv",new me(p,2)),S.setIndex(g),S.computeVertexNormals(),S}function kr(n,t,e){let{x:i=0,y:s=0,z:r=0,ry:o=0,w:a,d:l,h:c,rw:d=a*.42,lift:h=.5,tileColor:u=16777215,ridgeColor:p=4016716,gold:g=!0,finial:y=!1,shadow:m=!0,tileScale:f=1,ridgeTint:_=16777215}=e,v=Ve(t,i,s,r,o),x=_e(),S=__(n,u,"roof_"+u+"_"+f),w=b_({w:a,d:l,h:c,rw:d,lift:h,tile:Math.max(.8,1.8*f),slopeTile:Math.max(.7,1.25*f)});tt(v,w,S,{cast:m&&n.shadow});let E=Fe(n,"ridge_"+p,{color:p,roughness:.62,metalness:.2,map:x.roof,emissive:1053718,emissiveIntensity:.3}),C=a/2*1.07,M=l/2*1.07,b=le(.06+a*.011,.07,.17);if(d>.6){let A=d+.42;if(tt(v,At(A,.2+a*.008,.26),E,{y:c+.1,cast:!1}),g)for(let D of[-1,1]){tt(v,At(.16,.34+a*.008,.2),He(n),{x:D*(A/2-.04),y:c+.28,cast:!1});let I=new tn(.1,.36,4);tt(v,I,He(n),{x:D*(A/2+.02),y:c+.52,rz:D*-.35,cast:!1})}}else{let A=Ve(v,0,c+.06,0);tt(A,new ze(.2,12,10),g?He(n):E,{y:.14,s:[1,.85,1]}),tt(A,new be(.03,.1,.34,8),g?He(n):E,{y:.42}),tt(A,new ze(.075,10,8),g?He(n):E,{y:.62})}if(y&&d>.6&&(tt(v,new ze(.17,12,10),He(n),{y:c+.36,s:[1,.9,1],cast:!1}),tt(v,new tn(.09,.34,8),He(n),{y:c+.62,cast:!1})),h>.08){let A=Fe(n,"hip_"+p,{color:p,roughness:.6,metalness:.22,map:x.roof,side:jt});for(let D of[-1,1])for(let I of[-1,1]){let z=[];for(let W=0;W<=6;W++){let F=1-W/6,Y=1,Q=c*(.3*F+.7*F*F)+h*Math.pow(1-F,3)*1;z.push(new P(D*Qt(C,d/2,F),Q+.06,I*Qt(M,0,F)))}let U=new Mo(z),N=new Ga(U,12,b,5,!1);tt(v,N,A,{cast:!1}),g&&(tt(v,new ze(b*1.55,8,6),He(n),{x:D*C,y:h+.06+b,z:I*M,cast:!1}),tt(v,new tn(b*1.1,b*4.6,5),He(n),{x:D*(C+.04),y:h+.2+b*1.8,z:I*(M+.04),rx:I*-.55,rz:D*-.55,cast:!1}))}}return v}function vh(n,t,{x:e=0,y:i=0,z:s=0,ry:r=0,s:o=1,color:a=16763274,glow:l=1,stone:c=10134426}={}){let d=Ve(t,e,i,s,r);d.scale.setScalar(o);let h=Or(n,c,"lampstone"),u=si(n,2762274,"lampdark");tt(d,At(.62,.16,.62),h,{y:.08,cast:n.shadow,recv:!0}),tt(d,At(.46,.12,.46),h,{y:.22}),tt(d,At(.22,1,.22),h,{y:.76,cast:n.shadow}),tt(d,At(.5,.12,.5),h,{y:1.32});let p=zs(n,"lamp_glow_"+a,{color:a,toneMapped:!1});tt(d,At(.36,.4,.36),p,{y:1.58});for(let[y,m]of[[-1,-1],[1,-1],[-1,1],[1,1]])tt(d,At(.07,.46,.07),u,{x:y*.2,y:1.58,z:m*.2});tt(d,At(.52,.08,.52),h,{y:1.84});let g=new tn(.46,.34,4);if(tt(d,g,h,{y:2.06,ry:Math.PI/4,cast:n.shadow}),tt(d,new ze(.06,8,6),He(n),{y:2.28}),l>0){let y=_e(),m=new wn({map:y.glow,color:a,transparent:!0,opacity:.62*l,blending:ce,depthWrite:!1,toneMapped:!1}),f=new In(m);f.scale.set(2.4,2.4,1),f.position.set(0,1.6,0),f.renderOrder=6,d.add(f),n.anims.push(_=>{m.opacity=(.5+.12*Math.sin(_*2.1+e*.7+s))*l})}return d}function ll(n,t,{x:e=0,y:i=0,z:s=0,s:r=1,color:o=16759144,glow:a=1,hang:l=0,tassel:c=!0}={}){let d=Ve(t,e,i,s);d.scale.setScalar(r);let h=_e(),u=zs(n,"lantern_"+o,{color:o,toneMapped:!1});tt(d,new ze(.26,14,10),u,{s:[1,1.16,1]});let p=si(n,2825234,"lanternrib");for(let y=0;y<6;y++){let m=y/6*Math.PI*2;tt(d,new Dr(.262,.011,4,12,Math.PI),p,{rz:Math.PI/2,ry:m,s:[1,1.16,1],cast:!1})}let g=He(n);if(tt(d,Ns(.13,.17,.09,10),g,{y:.32}),tt(d,Ns(.17,.13,.09,10),g,{y:-.32}),c&&(tt(d,Ns(.014,.014,.26,5),si(n,6957602,"tassel"),{y:-.48}),tt(d,new ze(.05,8,6),si(n,9058860,"tassel2"),{y:-.64,s:[.8,1.5,.8]})),l>0&&tt(d,Ns(.012,.012,l,5),si(n,2366486,"cord"),{y:.36+l/2}),a>0){let y=new wn({map:h.glow,color:o,transparent:!0,opacity:.6*a,blending:ce,depthWrite:!1,toneMapped:!1}),m=new In(y);m.scale.set(2.6*r,2.6*r,1),m.renderOrder=6,d.add(m),n.anims.push(f=>{y.opacity=(.48+.14*Math.sin(f*2.4+e*1.3))*a})}return d}function cl(n,t,{text:e,x:i=0,y:s=0,z:r=0,w:o=2.4,h:a=.82,ry:l=0,sub:c="",frame:d=!0,rx:h=0}={}){let u=De(up(e,{w:512,h:c?200:176,sub:c}),{wrap:"clamp",shared:!1,aniso:8}),p=new ve({map:u,toneMapped:!1}),g=new ie;if(g.position.set(i,s,r),g.rotation.set(h,l,0),t.add(g),tt(g,new ue(o,a),p),d){let y=al(n,2891028,"plaque_frame");tt(g,At(o+.14,.09,.12),y,{y:a/2+.035,z:-.03}),tt(g,At(o+.14,.09,.12),y,{y:-a/2-.035,z:-.03}),tt(g,At(.09,a+.16,.12),y,{x:o/2+.035,z:-.03}),tt(g,At(.09,a+.16,.12),y,{x:-o/2-.035,z:-.03})}return g}function Os(n,t,{text:e,x:i=0,y:s=0,z:r=0,ry:o=0,h:a=6.6,w:l=.95,clothH:c=3,bg:d="#7b332b",bg2:h="#57231d",fg:u="#f0d79a",pole:p=!0,seed:g=1}={}){let y=Ve(t,i,s,r,o),m=al(n,4863271,"banner_pole"),f=Or(n,9607826,"banner_base");if(p){tt(y,At(.62,.22,.62),f,{y:.11,recv:!0,cast:n.shadow}),tt(y,At(.4,.16,.4),f,{y:.3});let b=Ns(.055,.075,a,7);tt(y,b,m,{y:a/2+.2,cast:n.shadow}),tt(y,Ns(.04,.04,l+.5,6),m,{y:a-.15,rz:Math.PI/2}),tt(y,new tn(.09,.34,6),He(n),{y:a+.42}),tt(y,new ze(.075,8,6),He(n),{y:a+.2}),y.userData.clothTop=[0,a-.18,.06]}else y.userData.clothTop=[0,0,0];let _=hp(e,{w:128,h:384,bg:d,bg2:h,fg:u,seed:g}),v=De(_,{wrap:"clamp",shared:!1,aniso:4}),x=new ke({map:v,side:jt,roughness:.94,metalness:0,emissive:16777215,emissiveMap:v,emissiveIntensity:.12}),S=new ue(l,c,4,10);S.translate(0,-c/2,0);let w=new mt(S,x),E=y.userData.clothTop;w.position.set(E[0]+0,E[1]+.02,E[2]),w.castShadow=n.shadow,y.add(w);let C=S.attributes.position.array.slice(),M=g*1.7+i*.4;return n.anims.push(b=>{let A=S.attributes.position.array;for(let D=0;D<A.length;D+=3){let I=C[D],z=C[D+1],U=C[D+2],N=-z/c,W=Math.sin(b*2+N*3.2+M)*.26*N*N+Math.sin(b*1.27+I*2.1+M*.6)*.1*N;A[D]=I+Math.sin(b*1.6+N*2.4+M)*.1*N*N,A[D+1]=z,A[D+2]=U+W}S.attributes.position.needsUpdate=!0,S.computeVertexNormals()}),y.userData.cloth=w,y}function ds(n,t,e,i,s,r=6){let o=mp.copy(e).sub(t),a=o.length();if(a<1e-4)return;let l=new be(s,i,a,r,1,!1);rl.setFromUnitVectors(v_,o.clone().normalize()),ol.compose(gp.copy(t).add(e).multiplyScalar(.5),rl,new P(1,1,1)),l.applyMatrix4(ol),n.push(l)}function Ao(n,t,{x:e=0,y:i=0,z:s=0,h:r=8,lean:o=[.2,0],seed:a=1,scale:l=1,shadow:c=!0,sparse:d=!1,color:h=16777215}={}){let u=Ae(a*77+13),p=Ve(t,e,i,s),g=[],y=[],m=.17+r*.017,f=.045,_=5,v=[];for(let D=0;D<=_;D++){let I=D/_;v.push(new P(o[0]*Math.pow(I,1.55)*r*.36+(u()-.5)*.28*(1-I*.5),I*r*.97,o[1]*Math.pow(I,1.55)*r*.36+(u()-.5)*.28*(1-I*.5)))}for(let D=0;D<_;D++){let I=v[D],z=v[D+1];ds(g,I,z,Qt(m,f,D/_),Qt(m,f,(D+1)/_),7)}for(let D=0;D<3;D++){let I=D/3*Math.PI*2+u();ds(g,new P(Math.cos(I)*m*.4,.05,Math.sin(I)*m*.4),new P(Math.cos(I)*m*2.1,-.12,Math.sin(I)*m*2.1),m*.55,m*.22,5)}let x=(D,I,z=4)=>{for(let U=0;U<z;U++){let N=u()*Math.PI*2,W=-Math.PI/2+(u()-.5)*.55+(U===0?0:(u()-.5)*.9),F=I*(.8+u()*.5),Y=F*(.68+u()*.2),Q=new ue(F,Y,1,1);To(Q,{p:[D.x+(u()-.5)*I*.55,D.y+(u()-.5)*I*.26,D.z+(u()-.5)*I*.55],r:[W,N,(u()-.5)*.5]}),y.push(Q)}},S=d?4:6;for(let D=0;D<S;D++){let I=.34+.58*(D/Math.max(1,S-1))+(u()-.5)*.08,z=D*2.35+u()*.9+a*.7,U=v[Math.min(_,Math.round(I*_))].clone();U.y=I*r*.97;let N=(1.2+u()*1.5)*(.75+r*.045),W=.25+u()*.5,F=new P(U.x+Math.cos(z)*N,U.y+N*W*.55,U.z+Math.sin(z)*N),Y=new P((U.x+F.x)/2,(U.y+F.y)/2-N*.1,(U.z+F.z)/2);ds(g,U,Y,.085*(.6+r*.045),.05*(.6+r*.045),5),ds(g,Y,F,.05*(.6+r*.045),.022,5);let Q=(1.5+u()*1)*(.72+r*.045);x(F,Q,4),u()>.45&&x(new P(Qt(U.x,F.x,.55),Qt(U.y,F.y,.55)+.15,Qt(U.z,F.z,.55)),Q*.75,3)}let w=v[_].clone();x(new P(w.x,w.y+.2,w.z),(1.6+u()*.8)*(.72+r*.045),5),x(new P(w.x+(u()-.5)*1.4,w.y-.5,w.z+(u()-.5)*1.4),1.5*(.72+r*.045),3);let E=_e(),C=Fe(n,"bark",{map:E.bark,color:9075304,roughness:.96,metalness:0}),M=Eo(n,"pineleaf",()=>new ke({map:E.needle,color:h,alphaTest:.34,side:jt,roughness:1,metalness:0,transparent:!1})),b=tt(p,mi(g),C,{cast:c&&n.shadow,recv:!1}),A=tt(p,mi(y),M,{cast:c&&n.shadow});return p.scale.setScalar(l),p.userData={tMesh:b,lMesh:A},p}function _h(n,t,{x:e=0,y:i=0,z:s=0,h:r=9,r:o=.45,seed:a=2,canopyY:l=.68,canopyR:c=1.1,leafSize:d=3.4,shadow:h=!0,roots:u=!0,lean:p=[.1,0],color:g=16777215,fog:y=!0}={}){let m=Ae(a*53+9),f=Ve(t,e,i,s),_=[],v=[],x=5,S=[];for(let z=0;z<=x;z++){let U=z/x;S.push(new P(p[0]*Math.pow(U,1.4)*r*.3+(m()-.5)*.3*(1-U*.6),U*r,p[1]*Math.pow(U,1.4)*r*.3+(m()-.5)*.3*(1-U*.6)))}for(let z=0;z<x;z++){let U=S[z],N=S[z+1];ds(_,U,N,Qt(o,o*.6,z/x),Qt(o,o*.6,(z+1)/x),8)}if(u)for(let z=0;z<5;z++){let U=z/5*Math.PI*2+m()*.6,N=o*(2.2+m()*1.4);ds(_,new P(Math.cos(U)*o*.35,o*.55,Math.sin(U)*o*.35),new P(Math.cos(U)*N,-.18,Math.sin(U)*N),o*.55,o*.2,6)}let w=S[Math.round(x*l*.9)].clone(),E=S[x],C=5,M=[];for(let z=0;z<C;z++){let U=z/C*Math.PI*2+m()*.8,N=r*(.16+m()*.14)*c,W=new P(w.x+Math.cos(U)*N,w.y+N*(.55+m()*.35),w.z+Math.sin(U)*N),F=new P((w.x+W.x)/2,(w.y+W.y)/2+.2,(w.z+W.z)/2);ds(_,w,F,o*.5,o*.32,6),ds(_,F,W,o*.32,o*.12,5),M.push(W)}M.push(new P(E.x,E.y+.3,E.z));let b=(z,U)=>{for(let N=0;N<5;N++){let W=U*(.75+m()*.55),F=new ue(W,W*(.72+m()*.3));To(F,{p:[z.x+(m()-.5)*U*.8,z.y+(m()-.5)*U*.6,z.z+(m()-.5)*U*.8],r:[-Math.PI/2+(m()-.5)*1.3,m()*Math.PI*2,(m()-.5)*.8]}),v.push(F)}};for(let z of M)b(z,d*(.8+m()*.4));b(new P(E.x,E.y-.6,E.z),d*1.1);let A=_e(),D=Fe(n,"bark2",{map:A.bark,color:9075304,roughness:.96,metalness:0}),I=Eo(n,"broadleaf",()=>new ke({map:A.leaf,color:g,alphaTest:.34,side:jt,roughness:1,metalness:0}));return tt(f,mi(_),D,{cast:h&&n.shadow}),tt(f,mi(v),I,{cast:h&&n.shadow}),f}function gi(n,t,{x:e=0,y:i=0,z:s=0,sx:r=1,sy:o=1,sz:a=1,seed:l=1,ry:c=0,color:d=9081740,shadow:h=!1,detail:u=2,mat:p,flat:g=!1}={}){let y=Ae(l*31+3),m=new hs(1,u),f=m.attributes.position,_=y()*10,v=y()*10,x=y()*5,S=y()*5;for(let E=0;E<f.count;E++){let C=f.getX(E),M=f.getY(E),b=f.getZ(E),D=.72+w_(C*1.7+x,M*1.7+_,b*1.7+v,3)*.56;C*=D,M*=D,b*=D,M<-.3&&(M=-.3+(M+.3)*.5),f.setXYZ(E,C,M,b)}m.computeVertexNormals(),m.scale(r,o,a);let w=p||Fs(n,d);return tt(t,m,w,{x:e,y:i,z:s,ry:c,cast:h,recv:!0})}function w_(n,t,e,i=3){let s=0,r=.5,o=0;for(let a=0;a<i;a++)s+=r*(.5+.5*Math.sin(n*1.7+a*2.1)*Math.cos(t*1.9+a*1.3)*Math.sin(e*1.5+a*.7)),o+=r,r*=.5,n*=1.9,t*=1.9,e*=1.9;return s/o}function Mh(n,t,{x:e=0,y:i=0,z:s=0,w:r=5,n:o=12,rise:a=.18,run:l=.42,mat:c,shadow:d=!0}={}){let h=c||Or(n,10134172,"stepstone"),u=[];for(let y=0;y<o;y++){let m=At(r,a+.02,l+.02,[r/2.2,.85]);To(m,{p:[0,(y+.5)*a,-(y+.5)*l]}),u.push(m)}let p=mi(u);return{mesh:tt(t,p,h,{x:e,y:i,z:s,cast:d&&n.shadow,recv:!0}),top:i+o*a,endZ:s-o*l}}function Ro(n,t,{x0:e,z0:i,x1:s,z1:r,y:o=0,h:a=1,mat:l,posts:c=!0,postEvery:d=1.6,thick:h=.09}={}){let u=s-e,p=r-i,g=Math.hypot(u,p),y=Math.atan2(u,p),m=Math.atan2(-p,u),f=Ve(t,e,o,i,m),_=l||al(n,5060135,"railwood");tt(f,At(g,h,h*1.1),_,{x:g/2,y:a,cast:n.shadow}),tt(f,At(g,h*.8,h),_,{x:g/2,y:a*.55}),tt(f,At(g,h*.9,h),_,{x:g/2,y:a*.18});let v=Math.max(2,Math.round(g/d));for(let x=0;x<=v;x++){let S=x/v*g;tt(f,At(h*1.5,a+.16,h*1.5),_,{x:S,y:(a+.16)/2,cast:n.shadow}),tt(f,new tn(h*1.3,.18,4),He(n),{x:S,y:a+.26,ry:Math.PI/4})}return f}function ul(n,t,{x:e=0,y:i=0,z:s=0,len:r=1.9,tilt:o=.14,tiltZ:a=0,yaw:l=0,scale:c=1,glow:d=0,giant:h=!1,stoneBase:u=!1,mat:p,runeGlow:g=0}={}){let y=Ve(t,e,i,s,l),m=p||xh(n),f=He(n),_=si(n,2760474,"swordwrap"),v=Ve(y),x=r*.76,S=h?r*.085:.085,w=h?r*.022:.022,E=At(S,x,w,[1,1]);tt(v,E,m,{y:r*.18+x/2});let C=new tn(S*.71,r*.1,4);if(tt(v,C,m,{y:r*.18+x+r*.05,ry:Math.PI/4,s:[1,1,w/S*1.1]}),tt(v,At(h?r*.24:.28,h?.22:.045,h?.2:.075),f,{y:r*.18-.02}),tt(v,Ns(h?.085:.034,h?.1:.04,r*.18,7),_,{y:r*.18-r*.09}),tt(v,new ze(h?.13:.055,8,6),f,{y:r*.18-r*.185}),g>0||h){let M=zs(n,"sword_rune",{color:16769704,toneMapped:!1,transparent:!0,opacity:.75,blending:ce,depthWrite:!1});for(let b=0;b<(h?6:3);b++){let A=r*.3+x*(b+.5)/(h?6:3)*.8;tt(v,At(S*.34,h?.42:.12,w*1.4),M,{y:A,order:4})}}if(v.rotation.x=o,v.rotation.z=a,v.position.y=-r*.16,y.scale.setScalar(c),u){let M=Fs(n,8358018,"swordstone");tt(y,new hs(.42,1),M,{y:.06,s:[1.1,.5,1],recv:!0})}if(d>0){let M=_e(),b=new wn({map:M.star,color:14216432,transparent:!0,opacity:.5*d,blending:ce,depthWrite:!1,toneMapped:!1}),A=new In(b);A.scale.setScalar((h?3.4:.85)*d*(.8+.4*E_(e+s))),A.position.set(0,r*.62,.08),A.renderOrder=5,y.add(A);let D=e*1.3+s*.7;n.anims.push(I=>{let z=.5+.5*Math.sin(I*1.7+D);b.opacity=(.12+.5*z*z)*d,A.scale.setScalar((h?3.4:.85)*d*(.7+.5*z))})}return y}function E_(n){let t=Math.sin(n*127.1+311.7)*43758.5453;return t-Math.floor(t)}function bh(n,t,{from:e,to:i,sag:s=.8,links:r=0,mat:o,radius:a=.065,thickness:l=.02,spacing:c=.16}={}){let d=new P(...e),h=new P(...i),u=d.distanceTo(h),p=r||Math.max(5,Math.round(u/c)),g=o||So(n,"chainiron"),y=d.clone().add(h).multiplyScalar(.5);y.y-=s*2;let m=new Ir(d,y,h),f=new Dr(a,l,5,10),_=new us(f,g,p),v=new Jt,x=new gn,S=new P,w=new P,E=new P,C=new P,M=new P,b=new P(0,1,0);for(let A=0;A<p;A++){let D=(A+.5)/p;m.getPoint(D,S),m.getTangent(D,w).normalize(),E.copy(w);let I=A%2===0?1:-1;M.crossVectors(E,b),M.lengthSq()<1e-4&&M.set(1,0,0),M.normalize(),I<0&&M.multiplyScalar(-1),C.crossVectors(M,E).normalize(),v.makeBasis(E.clone().multiplyScalar(1.45),C,M),v.setPosition(S),_.setMatrixAt(A,v)}return _.instanceMatrix.needsUpdate=!0,_.castShadow=!1,t.add(_),_}function Ln(n,t,{x:e=0,y:i=0,z:s=0,color:r=16761466,size:o=2,opacity:a=.5,map:l="glow",order:c=6,pulse:d=0,phase:h=0}={}){let u=_e(),p=new wn({map:u[l],color:r,transparent:!0,opacity:a,blending:ce,depthWrite:!1,toneMapped:!1}),g=new In(p);return g.position.set(e,i,s),g.scale.set(o,o,1),g.renderOrder=c,t.add(g),d&&n.anims.push(y=>{p.opacity=a*(1-d+d*(.5+.5*Math.sin(y*2.3+h)))}),g}var wh=(n,t)=>{let e=n&&n.quality?n.quality.mob:n&&n.mobile?.5:1;return e>=1?t:Math.max(e<.5?2:3,Math.round(t*e))},T_=`
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,A_=`
uniform vec3 uTop, uMid, uHorizon, uBottom, uSunColor, uCloudColor, uCloudDark, uCloudWarm, uSunDir;
uniform float uTime, uSunPow, uSunGlow, uCloudAmt, uCloudScale, uStars, uFlash, uHorizonBand;
varying vec3 vDir;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return s;
}
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uMid, smoothstep(-0.03, 0.24, h));
  col = mix(col, uTop, smoothstep(0.16, 0.66, h));
  col = mix(col, uBottom, smoothstep(0.0, -0.24, h));
  // 地平线微光带
  col += uSunColor * uHorizonBand * exp(-abs(h + 0.015) * 24.0) * 0.35;
  vec3 sd3 = normalize(uSunDir);
  float sd = max(dot(d, sd3), 0.0);
  float core = pow(sd, uSunPow);
  float halo = pow(sd, 22.0);
  float broad = pow(sd, 4.0);
  col += uSunColor * (core * 3.6 + halo * 0.55 + broad * 0.28) * uSunGlow;
  // H-05 大气散射：近日晕层 + 地平线薄霭，减少远景平涂感
  col += uSunColor * pow(sd, 64.0) * 0.16 * uSunGlow * (0.55 + 0.45 * smoothstep(-0.06, 0.28, h));
  col = mix(col, uHorizon, 0.1 * exp(-abs(h + 0.02) * 20.0));
  // 云
  vec2 cuv = d.xz / max(0.12, d.y + 0.34) * uCloudScale;
  cuv += vec2(uTime * 0.007, uTime * 0.0028);
  float n = fbm(cuv * 1.25 + 2.0);
  float n2 = fbm(cuv * 3.1 + 9.0);
  float m = n * 0.64 + n2 * 0.36;
  float lo = 0.52 - uCloudAmt * 0.17;
  float c = smoothstep(lo, lo + 0.27, m);
  c *= smoothstep(-0.01, 0.13, h);
  vec3 cc = mix(uCloudDark, uCloudColor, smoothstep(0.4, 0.92, m));
  cc = mix(cc, uCloudWarm, pow(sd, 2.2) * 0.8);
  col = mix(col, cc, c * (0.5 + 0.5 * uCloudAmt));
  // 星（在网格内取小圆点，避免整格方块）
  vec2 sp = d.xz / max(0.06, d.y + 0.14) * 44.0;
  vec2 sf = fract(sp) - 0.5;
  float st = hash21(floor(sp));
  float tw = 0.62 + 0.38 * sin(uTime * 1.6 + st * 43.0);
  float sdot = smoothstep(0.2, 0.03, length(sf));
  col += vec3(0.82, 0.9, 1.0) * sdot * smoothstep(0.975, 0.998, st) * uStars * tw * smoothstep(0.18, 0.55, h);
  // 雷光
  if (uFlash > 0.001) {
    float fn = fbm((cuv * 1.25 + 2.0) * 1.35 + 4.0);
    col += vec3(0.6, 0.72, 1.0) * uFlash * (0.12 + 0.95 * smoothstep(0.22, 0.95, fn)) * smoothstep(-0.03, 0.4, h);
  }
  // 抖动：压住天空渐变色带
  col += (hash21(gl_FragCoord.xy + fract(uTime) * 17.0) - 0.5) / 200.0;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function yp(n,t={}){let{top:e="#243a4e",mid:i="#5b7688",horizon:s="#d8c4a6",bottom:r="#8a9490",sunDir:o=[.4,.18,-.85],sunColor:a="#ffd9a8",sunGlow:l=1,sunPow:c=1400,cloudColor:d="#f2e6d0",cloudDark:h="#66727e",cloudWarm:u="#ffd0a0",cloudAmt:p=.5,cloudScale:g=1.15,stars:y=0,horizonBand:m=.6}=t,f={uTop:{value:new rt(e)},uMid:{value:new rt(i)},uHorizon:{value:new rt(s)},uBottom:{value:new rt(r)},uSunColor:{value:new rt(a)},uSunDir:{value:new P(o[0],o[1],o[2]).normalize()},uCloudColor:{value:new rt(d)},uCloudDark:{value:new rt(h)},uCloudWarm:{value:new rt(u)},uTime:{value:0},uSunPow:{value:c},uSunGlow:{value:l},uCloudAmt:{value:p},uCloudScale:{value:g},uStars:{value:y},uFlash:{value:0},uHorizonBand:{value:m}},_=new nn({uniforms:f,vertexShader:T_,fragmentShader:A_,side:en,depthWrite:!1,depthTest:!1,fog:!1}),v=new mt(new ze(320,40,24),_);return v.frustumCulled=!1,v.renderOrder=-100,v.position.copy(n.camera.position),n.scene.add(v),n.sky={mesh:v,u:f},n.anims.push(x=>{f.uTime.value=x,v.position.copy(n.camera.position)}),n.sky}function xp(n,t={}){let{radius:e=220,height:i=92,y:s=-38,seed:r=1,peaks:o=5,colorTop:a="#93aab2",colorBot:l="#6f8794",trees:c=!0,treeColor:d="#3f5964",opacity:h=1,renderOrder:u=-20,heroIndex:p=null}=t,g=dp({w:2048,h:512,seed:r,peaks:o,colorTop:a,colorBot:l,trees:c,treeColor:d,height:.8,base:.95,fade:.55}),y=De(g,{wrap:"x",shared:!1,aniso:2}),m=new be(e,e,i,64,1,!0),f=new ve({map:y,transparent:!0,depthWrite:!1,side:en,fog:!1,opacity:h,toneMapped:!0}),_=new mt(m,f);return _.position.y=s+i/2,_.renderOrder=u,_.frustumCulled=!1,n.scene.add(_),_}function hl(n,t,e={}){let{count:i=8,x:s=[-20,20],y:r=[.5,3],z:o=[-20,0],size:a=[10,22],color:l="#e2e8e2",opacity:c=.2,seed:d=1,order:h=20,drift:u=[1.2,.35],speed:p=1}=e,g=_e(),y=Ae(d*71+3),m=new wn({map:g.cloud,color:l,transparent:!0,opacity:c,depthWrite:!1,fog:!1,toneMapped:!0}),f=Ve(t),_=[],v=wh(n,i);for(let x=0;x<v;x++){let S=new In(m),w=Qt(a[0],a[1],y());S.scale.set(w,w*(.42+y()*.2),1);let E=Qt(s[0],s[1],y()),C=Qt(r[0],r[1],y()),M=Qt(o[0],o[1],y());S.position.set(E,C,M),S.renderOrder=h+Math.floor(y()*3),f.add(S),_.push({sp:S,bx:E,by:C,bz:M,ph:y()*Math.PI*2,k:.5+y()*.7})}return n.anims.push(x=>{for(let S of _)S.sp.position.x=S.bx+Math.sin(x*.07*p+S.ph)*u[0]*S.k*3,S.sp.position.y=S.by+Math.sin(x*.11*p+S.ph*1.7)*.5,S.sp.position.z=S.bz+Math.cos(x*.05*p+S.ph)*u[1]*S.k*3}),f}function vp(n,t,e={}){let{y:i=-7,spread:s=7,rMin:r=16,rMax:o=58,count:a=24,size:l=[16,34],color:c="#f2ead8",opacity:d=.42,seed:h=1,angle:u=[-Math.PI,Math.PI],plane:p=null,order:g=-5,drift:y=3}=e,m=_e(),f=Ae(h*37+11),_=Ve(t);if(p){let{y:w=i+1.5,size:E=240,opacity:C=.5,color:M=c}=p,b=m.cloud.clone();b.wrapS=b.wrapT=pi,b.repeat.set(5,5),b.needsUpdate=!0;let A=new ue(E,E,1,1),D=new ve({map:b,color:M,transparent:!0,opacity:C,depthWrite:!1,fog:!1,toneMapped:!0}),I=new mt(A,D);I.rotation.x=-Math.PI/2,I.position.y=w,I.renderOrder=g-2,_.add(I),n.anims.push(z=>{b.offset.x=z*.004%1,b.offset.y=z*.002%1})}let v=new wn({map:m.cloud,color:c,transparent:!0,opacity:d,depthWrite:!1,fog:!1,toneMapped:!0}),x=[],S=wh(n,a);for(let w=0;w<S;w++){let E=new In(v),C=Qt(u[0],u[1],f()),M=Qt(r,o,Math.pow(f(),.8)),b=Qt(l[0],l[1],f());E.scale.set(b,b*(.34+f()*.18),1);let A=Math.cos(C)*M,D=Math.sin(C)*M,I=i+(f()-.5)*s;E.position.set(A,I,D),E.renderOrder=g+Math.floor(f()*3),_.add(E),x.push({sp:E,bx:A,by:I,bz:D,ph:f()*Math.PI*2,k:.5+f()*.8})}return n.anims.push(w=>{for(let E of x)E.sp.position.x=E.bx+Math.sin(w*.045+E.ph)*y*E.k,E.sp.position.z=E.bz+Math.cos(w*.04+E.ph*1.4)*y*.6*E.k,E.sp.position.y=E.by+Math.sin(w*.09+E.ph)*.4}),_}function Co(n,t,e={}){let{count:i=40,area:s={x:[-6,6],y:[.4,3.2],z:[-6,6]},center:r=[0,0,0],color:o=16769162,size:a=.17,opacity:l=.9,speed:c=.35,rise:d=.12,seed:h=1,twinkle:u=.6,order:p=0,additive:g=!0}=e,y=_e(),m=Ae(h*43+5),f=wh(n,i),_=new Float32Array(f*3),v=new Float32Array(f*3),x=[],S=new rt(o);for(let M=0;M<f;M++){let b=r[0]+Qt(s.x[0],s.x[1],m()),A=r[1]+Qt(s.y[0],s.y[1],m()),D=r[2]+Qt(s.z[0],s.z[1],m());x.push({bx:b,by:A,bz:D,ph:m()*Math.PI*2,k:.4+m()*.8,y0:A}),_[M*3]=b,_[M*3+1]=A,_[M*3+2]=D}let w=new Me;w.setAttribute("position",new Zt(_,3)),w.setAttribute("color",new Zt(v,3));let E=new _o({map:y.spore,color:16777215,size:a,sizeAttenuation:!0,transparent:!0,opacity:l,blending:g?ce:Hn,depthWrite:!1,toneMapped:!1,vertexColors:!0}),C=new Ds(w,E);return C.frustumCulled=!1,C.renderOrder=p,t.add(C),n.anims.push(M=>{let b=w.attributes.position.array,A=w.attributes.color.array;for(let D=0;D<x.length;D++){let I=x[D];b[D*3]=I.bx+Math.sin(M*.33*I.k+I.ph)*.7+Math.sin(M*.71+I.ph*2.1)*.25,b[D*3+1]=I.by+Math.sin(M*.41*I.k+I.ph*1.7)*.4+d*Math.sin(M*.13+I.ph),b[D*3+2]=I.bz+Math.cos(M*.27*I.k+I.ph*1.3)*.7;let z=.45+.55*Math.pow(.5+.5*Math.sin(M*(.9+I.k*.8)+I.ph*3),2),U=1-u+u*z;A[D*3]=S.r*U,A[D*3+1]=S.g*U,A[D*3+2]=S.b*U}w.attributes.position.needsUpdate=!0,w.attributes.color.needsUpdate=!0}),C}var _p=`
varying vec2 vUv; varying float vDist; varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`,R_=`
uniform float uTime, uOpacity, uSpeed, uRipple, uFogDensity, uWarmAmt;
uniform vec3 uDeep, uShallow, uSky, uFog, uWarm;
varying vec2 vUv; varying float vDist; varying vec3 vWorld;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(11.3, 7.1); a *= 0.5; } return s; }
void main() {
  vec2 p = vUv * vec2(5.0, 4.0);
  float t = uTime * uSpeed;
  float n1 = fbm(p * 1.4 + vec2(t * 0.22, t * 0.08));
  float n2 = fbm(p * 2.6 - vec2(t * 0.3, -t * 0.12) + 4.0);
  float h = n1 * 0.62 + n2 * 0.38;
  vec3 col = mix(uDeep, uShallow, smoothstep(0.32, 0.78, h));
  // H-05 水面：掠射角菲涅尔映天色 + 两层细碎高光
  float fres = pow(1.0 - clamp(normalize(cameraPosition - vWorld).y, 0.0, 1.0), 3.0);
  col = mix(col, uSky * 0.92, clamp(fres * 0.42 * uRipple + 0.05, 0.0, 0.55));
  float sp = smoothstep(0.64, 0.9, fbm(p * 3.4 + vec2(t * 0.5, -t * 0.4) + 8.0));
  float glint = smoothstep(0.84, 0.99, fbm(p * 5.6 + vec2(-t * 0.42, t * 0.28) + 17.0));
  // B6：细碎星芒高光 + 近灯暖色倒影带，让水面有层次而不是一整块平色
  float glint2 = smoothstep(0.88, 0.995, fbm(p * 8.6 + vec2(t * 0.55, t * 0.37) + 29.0));
  float warmBand = smoothstep(0.52, 0.88, fbm(p * 1.7 + vec2(t * 0.16, 0.0) + 31.0));
  col += uSky * (sp * 0.55 + glint * 0.4 + glint2 * 0.55) * uRipple;
  col += uWarm * warmBand * uWarmAmt * (0.55 + 0.45 * fres);
  float f = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
  col = mix(col, uFog, f);
  gl_FragColor = vec4(col, uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function Mp(n,t,e={}){let{x:i=0,y:s=.02,z:r=0,w:o=10,d:a=8,ry:l=0,deep:c="#12343a",shallow:d="#3f6f72",sky:h="#b6cfc8",opacity:u=.86,speed:p=.6,ripple:g=1,warm:y="#ffb266",warmAmt:m=0}=e,f=n.scene.fog,_=new nn({uniforms:{uTime:{value:0},uOpacity:{value:u},uSpeed:{value:p},uRipple:{value:g},uDeep:{value:new rt(c)},uShallow:{value:new rt(d)},uSky:{value:new rt(h)},uWarm:{value:new rt(y)},uWarmAmt:{value:m},uFog:{value:f?f.color:new rt("#9aadae")},uFogDensity:{value:f&&f.isFogExp2?f.density:.01}},vertexShader:_p,fragmentShader:R_,transparent:!0,depthWrite:!1,fog:!1}),v=new mt(new ue(o,a,1,1),_);return v.rotation.x=-Math.PI/2,v.rotation.z=l,v.position.set(i,s,r),v.renderOrder=1,t.add(v),n.anims.push(x=>{_.uniforms.uTime.value=x}),v}var C_=`
uniform float uTime, uOpacity, uFogDensity;
uniform vec3 uDark, uLight, uFog;
varying vec2 vUv; varying float vDist;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(5.3, 3.1); a *= 0.5; } return s; }
void main() {
  float t = uTime;
  float n = fbm(vec2(vUv.x * 7.0 + 2.0, vUv.y * 2.0 + t * 1.35));
  float s = fbm(vec2(vUv.x * 23.0, vUv.y * 5.5 + t * 2.5));
  float streak = smoothstep(0.33, 0.78, n * 0.52 + s * 0.48);
  vec3 col = mix(uDark, uLight, streak);
  float edge = smoothstep(0.0, 0.13, vUv.x) * smoothstep(1.0, 0.87, vUv.x);
  float topFade = 0.45 + 0.55 * smoothstep(1.0, 0.78, vUv.y);
  float a = edge * (0.5 + 0.45 * streak) * topFade * uOpacity;
  float f = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
  col = mix(col, uFog, f);
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function bp(n,t,e={}){let{x:i=0,y:s=0,z:r=0,w:o=3.4,h:a=11,ry:l=0,dark:c="#4c737c",light:d="#e6f2f0",opacity:h=.95}=e,u=n.scene.fog,p=new nn({uniforms:{uTime:{value:0},uOpacity:{value:h},uDark:{value:new rt(c)},uLight:{value:new rt(d)},uFog:{value:u?u.color:new rt("#9aadae")},uFogDensity:{value:u&&u.isFogExp2?u.density:.01}},vertexShader:_p,fragmentShader:C_,transparent:!0,depthWrite:!1,side:jt,fog:!1}),g=new ue(o,a,1,1);g.translate(0,a/2,0);let y=new mt(g,p);return y.position.set(i,s,r),y.rotation.y=l,y.renderOrder=3,t.add(y),n.anims.push(m=>{p.uniforms.uTime.value=m}),y}function Eh(n,t,{id:e,label:i,x:s,y:r,z:o,color:a="#ffe4b2",phase:l=0,beam:c=!0}={}){let d=_e(),h=Ve(t,s,r,o),u=new rt(a),p=(E,C,M,b,A,D)=>{let I=new wn({map:d[E],color:C,transparent:!0,opacity:M,blending:ce,depthWrite:!1,toneMapped:!1}),z=new In(I);return z.scale.set(b,A,1),z.renderOrder=D,h.add(z),{sp:z,m:I}},g=p("glow",u,.52,1.32,1.32,7),y=p("star",new rt("#fff3d6"),.66,1.12,1.12,8),m=p("glow",new rt("#fff9ec"),.8,.42,.42,9),f=null;c&&(f=p("beam",u,.52,.92,4.2,6),f.sp.center.set(.5,.08),f.sp.position.y=0);let _=new ue(1.6,1.6),v=new ve({map:d.glow,color:u,transparent:!0,opacity:.32,blending:ce,depthWrite:!1,toneMapped:!1}),x=new mt(_,v);x.rotation.x=-Math.PI/2,x.position.y=-1.2,x.renderOrder=5,h.add(x);let S=r;n.anims.push(E=>{let C=Math.sin(E*1.05+l)*.11;h.position.y=S+C;let M=.5+.5*Math.sin(E*1.55+l*1.7);g.m.opacity=.42+.22*M,g.sp.scale.setScalar(1.22+.24*M),y.m.opacity=.48+.34*M,y.sp.scale.setScalar(.98+.36*M),y.sp.material.rotation=E*.22+l,m.m.opacity=.68+.18*M,f&&(f.m.opacity=.4+.2*M),v.opacity=.2+.14*M,x.scale.setScalar(.9+.14*M)});let w={id:e,label:i,root:h,pos:new P(s,r,o),phase:l,el:null,seen:!1,near:!1};return n.points.push(w),w}function Sh(n,t,e={}){let{x:i=0,y:s=.04,z:r=0,size:o=13,opacity:a=.85,spin:l=.025,pulse:c=.22,order:d=2,tone:h="#ffe2ad",tone2:u="#ffb878",color:p=16777215}=e,g=fp(1024,{tone:h,tone2:u,glow:.9}),y=De(g,{wrap:"clamp",shared:!1,aniso:8}),m=new ve({map:y,color:p,transparent:!0,opacity:a,blending:ce,depthWrite:!1,toneMapped:!1,side:jt}),f=new ue(o,o,1,1),_=new mt(f,m);return _.rotation.x=-Math.PI/2,_.position.set(i,s,r),_.renderOrder=d,t.add(_),n.anims.push(v=>{l&&(_.rotation.z=v*l),m.opacity=a*(1-c*.5+c*.5*Math.sin(v*1.35))}),_}function ks(n,t,{x:e=0,y:i=2,z:s=0,color:r=16757865,intensity:o=10,distance:a=12,decay:l=2,flicker:c=0,phase:d=0}={}){let h=new Ka(new rt(r),o,a,l);if(h.position.set(e,i,s),t.add(h),c){let u=o;n.anims.push(p=>{h.intensity=u*(1-c+c*(.55+.45*Math.sin(p*7.3+d)*Math.sin(p*3.1+d*1.7)))})}return h}function Ep(){let n=[];return{arr:n,add:(e,i,s,r)=>n.push(To(e,{p:i||[0,0,0],r:s||[0,0,0],s:r===void 0?1:r}))}}function Sp(n,t,{x:e=0,y:i=0,z:s=0,ry:r=0,s:o=.86,color:a=10003098}={}){let l=Ve(t,e,i,s,r);l.scale.setScalar(o);let c=Or(n,a,"lionstone"),d=si(n,2301724,"lioneye"),h=Ep(),u=(f,_=12)=>new ze(f,_,Math.max(7,_-2)),p=(f,_,v)=>new Ne(f,_,v);h.add(p(1.42,.2,1.96),[0,.1,0]),h.add(p(1.16,.52,1.66),[0,.46,0]),h.add(p(1.5,.16,2.04),[0,.8,0]);for(let f of[-1,1])for(let _ of[-1,1])h.add(u(.12,8),[f*.62,.5,_*.74],null,[1,.9,1]);let g=.88;h.add(u(.52,14),[0,g+.5,-.36],null,[.96,1.14,1.16]),h.add(u(.46,14),[0,g+.76,.06],null,[.96,1.06,1.28]),h.add(u(.44,14),[0,g+.92,.34],null,[.9,1,.96]);for(let f of[-1,1])h.add(new be(.13,.17,.8,8),[f*.27,g+.42,.52],[.14,0,f*-.05]),h.add(u(.16,10),[f*.27,g+.09,.65],null,[1.18,.66,1.36]),h.add(u(.16,10),[f*.33,g+.09,-.2],null,[1.12,.66,1.4]),h.add(new be(.17,.22,.44,8),[f*.33,g+.26,-.24],[.35,0,0]);let y=g+1.38;h.add(u(.37,16),[0,y,.35],null,[.98,.98,1.02]),h.add(u(.28,12),[0,y-.09,.67],null,[.88,.74,.84]),h.add(u(.13,10),[0,y-.01,.86],null,[1.05,.82,.7]),h.add(p(.36,.11,.22),[0,y+.13,.63],[.22,0,0]),h.add(u(.16,10),[0,y-.27,.62],null,[1.02,.74,.82]);for(let f of[-1,1])h.add(new tn(.1,.24,6),[f*.28,y+.3,.28],[.15,0,f*-.45]);for(let f=0;f<12;f++){let _=f/12*Math.PI*2;h.add(u(.16,8),[Math.cos(_)*.43,y+.12+Math.sin(_*2+.4)*.17,.1+Math.sin(_)*.34],null,[1,.92,1])}for(let f=0;f<7;f++){let _=(f/6-.5)*2.3;h.add(u(.17,8),[Math.sin(_)*.46,y-.22-Math.abs(_)*.12,.06+Math.cos(_)*.12],null,[.95,1.04,.95])}for(let f=0;f<4;f++)h.add(u(.15-f*.012,8),[.05*f,g+.86+f*.03,-.72-f*.09],null,[1,.9,1]);h.add(u(.17,12),[.27,g+.14,.76],null,[1,1,1]),tt(l,mi(h.arr),c,{cast:n.shadow,recv:!0});let m=Ep();for(let f of[-1,1])m.add(u(.052,8),[f*.17,y+.07,.69]);return tt(l,mi(m.arr),d,{}),l}function P_(n){let i=Wn(256,640),s=i.getContext("2d"),r=s.createLinearGradient(0,0,0,640);r.addColorStop(0,"#414b48"),r.addColorStop(.5,"#38423f"),r.addColorStop(1,"#2c3432"),s.fillStyle=r,s.fillRect(0,0,256,640);let o=Ae(77);for(let d=0;d<240;d++){let h=o()*256,u=o()*640,p=1+o()*8;s.fillStyle=o()>.5?`rgba(200,205,190,${.02+o()*.05})`:`rgba(10,14,12,${.05+o()*.1})`,s.beginPath(),s.arc(h,u,p,0,7),s.fill()}for(let d=0;d<26;d++){let h=o()*256,u=o()*640*.5;s.strokeStyle=`rgba(20,26,20,${.12+o()*.16})`,s.lineWidth=1+o()*2,s.beginPath(),s.moveTo(h,u),s.lineTo(h+(o()-.5)*10,u+40+o()*160),s.stroke()}for(let d=0;d<40;d++){let h=o()*256,u=640-o()*90;s.fillStyle=`rgba(70,96,58,${.15+o()*.3})`,s.beginPath(),s.arc(h,u,4+o()*14,0,7),s.fill()}let a=4,l=3;s.textAlign="center",s.textBaseline="middle",s.font='600 42px "Lingxu Serif","Noto Serif SC","Songti SC","STSong","SimSun",serif';for(let d=0;d<a;d++){let h=206-d*52;for(let u=0;u<l;u++){let p=n[(d*l+u)%n.length],g=92+u*150;s.fillStyle="rgba(8,10,9,0.85)",s.fillText(p,h+2,g+2),s.fillStyle="rgba(214,201,168,0.68)",s.fillText(p,h,g)}}s.strokeStyle="rgba(8,10,9,0.7)",s.lineWidth=2,s.beginPath(),s.moveTo(0,60),s.lineTo(60,90),s.lineTo(96,80),s.lineTo(130,120),s.stroke(),s.beginPath(),s.moveTo(210,0),s.lineTo(190,60),s.lineTo(220,100),s.stroke();let c=s.createLinearGradient(0,640*.72,0,640);return c.addColorStop(0,"rgba(0,0,0,0)"),c.addColorStop(1,"rgba(6,10,9,0.75)"),s.fillStyle=c,s.fillRect(0,0,256,640),i}function dl(n,t,{x:e=0,y:i=0,z:s=0,ry:r=0,tilt:o=.1,h:a=2.5,w:l=1.05,names:c=["陆青崖","沈无咎","柳三更","白露","顾长风","谢无衣","陈拾","阿蘅","周衍","苏晚","闻人渡","小满"],seed:d=1,text:h=!0}={}){let u=Ve(t,e,i,s,r),p=Or(n,6910831,"stele_stone"),g=Fs(n,6187365,"stele_cliff");tt(u,At(l+.62,.32,.78,[2,1]),p,{y:.16,cast:n.shadow,recv:!0}),tt(u,At(l+.34,.2,.6,[2,1]),p,{y:.42,cast:n.shadow,recv:!0});let y=Ve(u,0,.52,0);y.rotation.x=o,y.rotation.z=o*.7;let m=a*.78;if(tt(y,At(l,m,.26,[1.2,2.4]),p,{y:m/2,cast:n.shadow,recv:!0}),h){let f=De(P_(c),{wrap:"clamp",shared:!1,aniso:8}),_=new ke({map:f,roughness:.92,metalness:.02,emissive:16777215,emissiveMap:f,emissiveIntensity:.1});tt(y,new ue(l*.94,m*.96),_,{y:m/2,z:.136})}return tt(y,At(l*.86,.36,.24),g,{x:-.1,y:m+.12,z:.02,rx:.22,rz:-.16,cast:n.shadow}),tt(y,At(l*.5,.3,.22),g,{x:.24,y:m+.06,z:-.06,rx:.1,rz:.3,cast:n.shadow}),tt(u,new hs(.34,1),g,{x:.72,y:.14,z:.5,s:[1.1,.55,.9],recv:!0}),tt(u,new hs(.24,1),g,{x:-.78,y:.1,z:.42,s:[1.2,.5,.9],recv:!0}),u}var Hi=[{id:"gate_duel",zone:"gate",name:"山门试剑",foe:"守山石傀",insightId:"duel_gate",insightLabel:"山门试剑",insightText:"石傀收臂退开，山门风定。石阶云海让出一线，像在替你记下这一剑。",lingshi:8,color:"#ffb878",spot:{x:8.4,z:47.5,y:3},lines:{prep:"石傀举臂，剑脊上浮起一线金光。",hit:"石屑迸开，石傀退了半步。",miss:"石傀一臂扫空，风声擦着耳侧过去。"}},{id:"sword_duel",zone:"sword",name:"剑冢引剑",foe:"残阵剑影",insightId:"duel_sword",insightLabel:"剑冢引剑",insightText:"残阵归位，万剑低鸣。冢心那柄折剑，仿佛也替你应了一声。",lingshi:10,color:"#bcdff0",spot:{x:21.5,z:-11.5,y:3.2},lines:{prep:"残阵剑影聚形，九柄插剑同时轻颤。",hit:"剑影散了一缕，残阵重新排开。",miss:"剑影贴着肩头掠过，带起一串火星。"}},{id:"backhill_duel",zone:"backhill",name:"三界问剑",foe:"心渊剑影",insightId:"duel_backhill",insightLabel:"三界问剑",insightText:"三界门里风停了半息。心渊剑影收势，潭灯照见你的剑锋。",lingshi:12,color:"#c7efe6",spot:{x:10.4,z:-33.2,y:3},lines:{prep:"心渊剑影自潭雾里立起，三道门风一齐收声。",hit:"剑影晃了一晃，潭面灯影碎开又合。",miss:"剑影从三界门缝里穿回，冷气贴上手腕。"}}];function Th(n,t={}){return n?{id:n.id,def:n,phase:"prep",round:0,hits:0,misses:0,whiffs:0,roundT:0,elapsedMs:0,hitRounds:[!1,!1,!1],roundResults:["","",""],outcome:null,done:!1,attempts:Math.max(1,Math.round(Number(t.attempts)||1)),reduceMotion:!!t.reduceMotion,lowQ:!!t.lowQ,hitFlash:0,event:"start"}:null}function Tp(n){return!n||n.done||n.phase==="result"?{ok:!1,reason:"ended",hits:n?n.hits:0}:n.phase==="window"&&!n.hitRounds[n.round]?(n.hitRounds[n.round]=!0,n.roundResults[n.round]="hit",n.hits+=1,n.hitFlash=1,n.event="hit",{ok:!0,reason:"hit",round:n.round,hits:n.hits,outcome:null}):(n.whiffs+=1,n.event="whiff",{ok:!1,reason:n.phase==="window"?"repeat":"early",round:n.round,hits:n.hits})}function Ap(n,t){if(!n||n.done)return n;let e=Math.max(0,Number(t)||0),i=e;for(;e>0&&!n.done;){let r=(n.phase==="prep"?2e3:1200)-n.roundT;if(e<r){n.roundT+=e,n.elapsedMs+=e,e=0;break}n.roundT=0,n.elapsedMs+=r,e-=r,n.phase==="prep"?(n.phase="window",n.event="window"):(n.hitRounds[n.round]||(n.misses+=1,n.roundResults[n.round]="miss"),n.round+=1,n.round>=3?(n.round=3,n.phase="result",n.outcome=n.hits>=3?"win":"lose",n.done=!0,n.event="finish"):(n.phase="prep",n.event="next"))}return n.hitFlash=Math.max(0,n.hitFlash-i/220),n}function Rp(n){return!n||!n.def?null:Th(n.def,{reduceMotion:n.reduceMotion,lowQ:n.lowQ,attempts:(n.attempts||1)+1})}function Ah(n){if(!n)return null;let t=n.phase,e=t==="result"?3:Math.min(3,n.round+1),i=t==="prep"?Math.min(1,n.roundT/2e3):t==="window"?Math.min(1,n.roundT/1200):1;return{phase:t,round:e,total:3,inWindow:t==="window",progress:i,hits:n.hits,misses:n.misses,whiffs:n.whiffs,outcome:n.outcome,attempts:n.attempts,done:n.done,elapsedMs:Math.round(n.elapsedMs),reduced:!!(n.reduceMotion||n.lowQ),hitFlash:n.hitFlash}}var Ch=[{id:"gate",ch:"壹",name:"山门 · 云阶",sub:"石阶自云里下来，人自石阶上进去。"},{id:"sword",ch:"贰",name:"剑冢 · 万剑",sub:"千百柄剑插在土里，都在等一个能拔它们的人。"},{id:"backhill",ch:"叁",name:"后山 · 三界门",sub:"三界门径并立在山坳里，风从三道门里各走各的。"}],Un={x:0,z:-27,r:10},We={x:0,z:-58,y:-.8,rx:24,rz:12.5},Ws=[{id:"gate_arch",label:"山门牌坊",zone:"gate",text:"三十丈牌坊，匾书「灵墟」。石阶自云里下来，人自石阶上进去。"},{id:"gate_steps",label:"石阶云海",zone:"gate",text:"云海在阶下翻涌。山门之外，已是人间。"},{id:"giant_sword",label:"剑冢巨剑",zone:"sword",text:"四十二丈折剑镇于冢心，四条粗铁索锁着山骨。"},{id:"sword_array",label:"剑阵石台",zone:"sword",text:"残阵尚转，九柄插剑在土里等一个能拔它们的人。"},{id:"three_gates",label:"三界门",zone:"backhill",text:"心渊、剑狱、烬灯，三道门径并立；风从三道门里各走各的。"},{id:"heart_tower",label:"心渊塔",zone:"backhill",text:"塔立深潭之心，三层灯火照不见底。"}],Ph=320,Ih=200,fs=128,ps=96,Bs=Ph/2,Hs=Ih/2,Vs=Ph/fs,Gs=Ih/ps,Xn=fs+1,Cp=ps+1,Vi={grassA:new rt("#3f5442"),grassB:new rt("#788b5c"),rock:new rt("#747e75"),rockD:new rt("#46555a"),slab:new rt("#8f9188"),scorch:new rt("#181410"),scorchGold:new rt("#3c2a1a"),scorchCyan:new rt("#1e2d32"),bed:new rt("#243638")};function Rh(n,t,e,i,s,r,o){return(1-$e(s,s+o,Math.abs(n-e)))*(1-$e(r,r+o,Math.abs(t-i)))}function Gi(n,t,e,i,s,r){let o=s-e,a=r-i,l=le(((n-e)*o+(t-i)*a)/(o*o+a*a||1),0,1);return Math.hypot(n-(e+o*l),t-(i+a*l))}function D_(n,t,e,i,s,r,o,a){let l=(p,g,y,m)=>p*m-g*y,c=l(e-n,i-t,s-n,r-t),d=l(e-n,i-t,o-n,a-t),h=l(o-s,a-r,n-s,t-r),u=l(o-s,a-r,e-s,i-r);return(c>0&&d<0||c<0&&d>0)&&(h>0&&u<0||h<0&&u>0)?0:Math.min(Gi(n,t,s,r,o,a),Gi(e,i,s,r,o,a),Gi(s,r,n,t,e,i),Gi(o,a,n,t,e,i))}function L_(n,t){let e=Ke(n*.018,t*.018,4,11)*2.6+.3;e+=$e(48,134,Math.abs(n))*27*(.55+.45*Ke(n*.026,t*.026,3,3)),e+=$e(66,100,t)*21*(.6+.4*Ke(n*.02,t*.02,3,7)),e+=$e(68,100,-t)*34*(.55+.45*Ke(n*.024,t*.02,3,9)),e=Qt(e,.45,Rh(n,t,0,50,10,8,4)*.93),e=Qt(e,1.6,Rh(n,t,0,38.5,9,4.6,3.2)*.97);{let i=Gi(n,t,0,33,14,4),r=1.6+le((33-t)/29,0,1)*4.4;e=Qt(e,r,(1-$e(3.2,11.5,i))*.9)}{let i=Math.hypot(n-14,t+12);e=Qt(e,6,(1-$e(14,30,i))*.95);let s=Math.hypot(n-14,t+14);e+=(1-$e(3.5,12,s))*2}e=Qt(e,3,Rh(n,t,0,-34,14,8.5,3.2)*.97);{let i=Math.hypot((n-We.x)/We.rx,(t-We.z)/We.rz);e=Qt(e,-3.6,(1-$e(.72,1.18,i))*.96)}return e+=$e(65,76,-t)*19*(.72+.28*Ke(n*.03,t*.02,3,5)),e+=$e(74,100,-t)*12,e}function U_(){let n=document.createElement("canvas");n.width=128,n.height=128;let t=n.getContext("2d"),e=t.createImageData(128,128),i=Ae(91);for(let r=0;r<128;r++)for(let o=0;o<128;o++){let a=(r*128+o)*4,l=205+Math.floor((Ke(o*.09,r*.09,3,3)*.5+.5)*42+(i()-.5)*10);e.data[a]=e.data[a+1]=e.data[a+2]=le(l,150,255),e.data[a+3]=255}t.putImageData(e,0,0);let s=new Vn(n);return s.wrapS=s.wrapT=pi,s.colorSpace=Ue,s.anisotropy=4,s}function N_(){let n=document.createElement("canvas");n.width=64,n.height=96;let t=n.getContext("2d"),e=Ae(77);for(let s=0;s<9;s++){let r=8+e()*48,o=r+(e()-.5)*28,a=44+e()*46,l=2+e()*2.4,c=t.createLinearGradient(0,96,0,96-a);c.addColorStop(0,"rgba(112,112,112,0.95)"),c.addColorStop(.55,"rgba(190,190,190,0.95)"),c.addColorStop(1,"rgba(255,255,255,0.92)"),t.fillStyle=c,t.beginPath(),t.moveTo(r-l,96),t.quadraticCurveTo(r-l*.4,96-a*.55,o,96-a),t.quadraticCurveTo(r+l*.5,96-a*.5,r+l,96),t.closePath(),t.fill()}let i=new Vn(n);return i.colorSpace=Ue,i.minFilter=Di,i.magFilter=Bn,i}function z_(n,t){let e=new ue(Ph,Ih,fs,ps);e.rotateX(-Math.PI/2);let i=e.attributes.position,s=new Float32Array(Xn*Cp),r=new Int32Array(Xn*Cp);for(let f=0;f<i.count;f++){let _=i.getX(f),v=i.getZ(f),x=le(Math.round((_+Bs)/Vs),0,fs),w=le(Math.round((v+Hs)/Gs),0,ps)*Xn+x,E=L_(_,v);i.setY(f,E),s[w]=E,r[w]=f}e.computeVertexNormals();let o=new Float32Array(i.count*3),a=new rt,l=Ae(424242);for(let f=0;f<i.count;f++){let _=i.getX(f),v=i.getZ(f),x=i.getY(f),S=le(Math.round((_+Bs)/Vs),0,fs),w=le(Math.round((v+Hs)/Gs),0,ps),E=s[w*Xn+Math.max(0,S-1)],C=s[w*Xn+Math.min(fs,S+1)],M=s[Math.max(0,w-1)*Xn+S],b=s[Math.min(ps,w+1)*Xn+S],A=Math.hypot((C-E)/(2*Vs),(b-M)/(2*Gs)),D=Ke(_*.05,v*.05,3,5);a.copy(Vi.grassA).lerp(Vi.grassB,le(.5+.5*D,0,1)),a.lerp(Vi.rock,$e(.55,1.35,A+x/90)*.88),A>1.4&&a.lerp(Vi.rockD,.5),x<-.6&&a.lerp(Vi.bed,$e(-.6,-3.2,x)*.8);let I=0;Math.abs(_)<8.6&&v>33&&v<45.5&&(I=.95),Math.abs(_)<7.2&&v>=45.5&&v<58&&(I=.6),Gi(_,v,0,33,14,4)<3&&(I=Math.max(I,.68)),Math.hypot(_-14,v+12)<19&&(I=Math.max(I,.55*(1-$e(12,19,Math.hypot(_-14,v+12))))),Math.abs(_)<15&&v>-44&&v<-23&&(I=Math.max(I,.42)),Math.abs(_)<3.4&&v>-44&&v<-23&&(I=.72),Math.hypot(_-Un.x,v-Un.z)<7.2&&(I=.88),I>0&&a.lerp(Vi.slab,I);let z=.9+l()*.18;o[f*3]=a.r*z,o[f*3+1]=a.g*z,o[f*3+2]=a.b*z}e.setAttribute("color",new Zt(o,3));let c=e.attributes.color,d=o.slice(),h=s.slice(),u=new ke({vertexColors:!0,roughness:.97,metalness:0,map:U_()});u.map.repeat.set(26,18);let p=new mt(e,u);p.receiveShadow=t,p.castShadow=!1,n.add(p);function g(f,_){let v=(f+Bs)/Vs,x=(_+Hs)/Gs,S=le(Math.floor(v),0,fs-1),w=le(Math.floor(x),0,ps-1),E=le(v-S,0,1),C=le(x-w,0,1),M=s[w*Xn+S],b=s[w*Xn+S+1],A=s[(w+1)*Xn+S],D=s[(w+1)*Xn+S+1];return Qt(Qt(M,b,E),Qt(A,D,E),C)}function y(f,_,v,x,S={}){let w=S.tint==="gold"?Vi.scorchGold:S.tint==="cyan"?Vi.scorchCyan:Vi.scorch,E=v+3,C=Math.max(0,Math.floor((f-E+Bs)/Vs)),M=Math.min(fs,Math.ceil((f+E+Bs)/Vs)),b=Math.max(0,Math.floor((_-E+Hs)/Gs)),A=Math.min(ps,Math.ceil((_+E+Hs)/Gs));for(let D=b;D<=A;D++)for(let I=C;I<=M;I++){let z=D*Xn+I,U=-Bs+I*Vs,N=-Hs+D*Gs,W=Math.hypot(U-f,N-_);if(W>E)continue;let F=1-$e(0,E,W),Y=Math.pow(F,1.35);s[z]-=x*Y;let Q=r[z];if(Q===void 0)continue;i.setY(Q,s[z]);let ct=le(Y*1.3,0,1);c.setXYZ(Q,Qt(c.getX(Q),w.r,ct),Qt(c.getY(Q),w.g,ct),Qt(c.getZ(Q),w.b,ct))}i.needsUpdate=!0,c.needsUpdate=!0,e.computeVertexNormals()}function m(){s.set(h);for(let f=0;f<s.length;f++){let _=r[f];_!==void 0&&i.setY(_,s[f])}c.array.set(d),i.needsUpdate=!0,c.needsUpdate=!0,e.computeVertexNormals()}return{mesh:p,geo:e,heightAt:g,crater:y,reset:m,H:s,interior:(f,_)=>Math.abs(f)<Bs||Math.abs(_)<Hs}}function F_(n,t,e){let i=Ae(20261216),s=[],r=0;for(;s.length<6200&&r<42e3;){r++;let E=(i()*2-1)*64,C=-84+i()*154,M=t.heightAt(E,C);M<-.55||Math.abs(E)<9.2&&C>32&&C<59||Gi(E,C,0,33,14,4)<4.6||Math.hypot(E-14,C+12)<16||Math.abs(E)<16&&C>-46&&C<-22||((E-We.x)/(We.rx+2))**2+((C-We.z)/(We.rz+2))**2<1||Math.hypot(t.heightAt(E+1.5,C)-t.heightAt(E-1.5,C),t.heightAt(E,C+1.5)-t.heightAt(E,C-1.5))/3>.85||s.push([E,M,C])}let o=new ue(.95,1);o.translate(0,.5,0);let a=o.attributes.position.count;o.setAttribute("color",new Zt(new Float32Array(a*3).fill(1),3));let l=new Wa({map:N_(),alphaTest:.32,side:jt,transparent:!1,vertexColors:!0}),c={value:0},d={value:new P(0,0,0)};l.onBeforeCompile=E=>{E.uniforms.uTime=c,E.uniforms.uPlayer=d,E.vertexShader=E.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;
uniform vec3 uPlayer;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        {
          vec3 iPos = instanceMatrix[3].xyz;
          float bend = clamp(position.y, 0.0, 1.0);
          bend *= bend;
          float ph = iPos.x * 0.31 + iPos.z * 0.27;
          float w = sin(uTime * 1.6 + ph) * 0.6 + sin(uTime * 2.7 + ph * 1.7) * 0.4;
          transformed.x += bend * (0.10 + 0.17 * w);
          transformed.z += bend * (0.07 * sin(uTime * 1.2 + ph * 0.7));
          vec2 d = iPos.xz - uPlayer.xz;
          float dist = length(d);
          float push = smoothstep(8.0, 1.4, dist);
          transformed.xz += normalize(d + vec2(0.001)) * (push * 1.25 * bend);
        }`)},l.customProgramCacheKey=()=>"yj-grass";let h=new us(o,l,s.length);h.frustumCulled=!1,h.receiveShadow=e;let u=new Jt,p=new gn,g=new P,y=new P,m=new rt,f=new rt("#597047"),_=new rt("#96a468"),v=[],x=new rt("#2b231d");for(let E=0;E<s.length;E++){let[C,M,b]=s[E],A=.75+i()*.95,D=.55+i()*.9,I=i()<.5?-1:1,z=f.clone().lerp(_,i()).multiplyScalar(.8+i()*.35);v.push({x:C,h:M,z:b,sc:A,sy:D,flip:I,baseCol:z}),y.set(C,M-.04,b),g.set(A*I,D,1),u.compose(y,p.identity(),g),h.setMatrixAt(E,u),h.setColorAt(E,z)}h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0),n.add(h);function S(E,C,M){if(!(M>0))return;let b=M*M,A=!1;for(let D=0;D<v.length;D++){let I=v[D],z=I.x-E,U=I.z-C,N=z*z+U*U;if(N>b)continue;let F=Math.sqrt(N)<M*.8,Y=t.heightAt(I.x,I.z)-.04,Q=F?.15:1;y.set(I.x,Y,I.z),g.set(I.sc*I.flip*Q,I.sy*(F?.32:.9),1),u.compose(y,p.identity(),g),h.setMatrixAt(D,u),F&&h.setColorAt(D,x),A=!0}A&&(h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0))}function w(){for(let E=0;E<v.length;E++){let C=v[E];y.set(C.x,C.h-.04,C.z),g.set(C.sc*C.flip,C.sy,1),u.compose(y,p.identity(),g),h.setMatrixAt(E,u),h.setColorAt(E,C.baseCol)}h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0)}return{mesh:h,uTime:c,uPlayer:d,relevel:S,resetGrass:w}}function hn(n){return{id:n.id,label:n.label,kind:n.kind,hp:n.hp,maxHp:n.hp,radius:n.radius,center:n.center,group:n.group,alive:!0,giant:!!n.giant,cracked:!1,shake:0,phase:Math.random()*6.28,basePos:n.group.position.clone(),debris:n.debris||{count:12,size:.5,color:null}}}function Dh(n,t,e,i,s,r={}){let o=new ie;return o.position.set(e,i,s),t.add(o),vh(n,o,{x:0,y:0,z:0,s:r.s||1.08,color:r.color||16763274,glow:1}),Ln(n,o,{x:0,y:2.05,z:0,color:r.color||16765850,size:3,opacity:.34,map:"glow"}),o}function O_(n,t,e,i){let s=(y,m)=>e.heightAt(y,m),r=Fe(n,"yj_slab",{map:_e().slab,color:10989738,roughness:.95}),o=Fe(n,"yj_stone",{map:_e().stone,color:10134172,roughness:.9}),a=Fs(n,7701375,"yj_cliff"),l=Fe(n,"yj_wood",{map:_e().wood,color:9072470,roughness:.86}),c=He(n),d=1.6;tt(t,At(18.4,.5,9.6,[8,4]),r,{y:d-.25,z:38.4,recv:!0,cast:n.shadow}),Mh(n,t,{x:0,y:.4,z:44.6,w:8.6,n:6,rise:.2,run:.5,mat:r,shadow:n.shadow}),Ro(n,t,{x0:-5.6,z0:44.6,x1:-5.6,z1:41.5,y:.42,h:.92,mat:o,postEvery:1.1}),Ro(n,t,{x0:5.6,z0:44.6,x1:5.6,z1:41.5,y:.42,h:.92,mat:o,postEvery:1.1});let h=Ve(t,0,d,41.5,0),u=10.4;for(let y of[-6.8,-2.6,2.6,6.8])tt(h,At(.86,u,.86),o,{x:y,y:u/2,z:0,cast:n.shadow,recv:!0}),tt(h,At(1.3,.72,1.3),o,{x:y,y:.36,z:0,recv:!0,cast:n.shadow}),tt(h,At(1.1,.32,1.1),o,{x:y,y:u+.16,z:0}),tt(h,At(1.14,.14,1.14),c,{x:y,y:u+.4,z:0});tt(h,At(15.6,.52,.78),l,{y:u-1.05,z:0,cast:n.shadow}),tt(h,At(15.8,.1,.86),c,{y:u-.72,z:0}),tt(h,At(14.4,.4,.6),l,{y:u-3.2,z:0}),tt(h,At(14.6,.08,.66),c,{y:u-2.94,z:0}),tt(h,At(10.2,.32,.46),l,{y:u-4.2,z:0}),cl(n,h,{text:"灵墟",x:0,y:u-2.1,z:.62,w:3.1,h:1.12,sub:""}),Ln(n,h,{x:0,y:u-2.1,z:1.05,color:16767398,size:4.6,opacity:.3,map:"glow"}),ks(n,h,{x:0,y:u-1.8,z:2.4,color:16765600,intensity:10,distance:22,flicker:.16,phase:1.3}),kr(n,h,{x:0,y:u+.72,z:0,w:10.6,d:3.2,h:1.36,rw:4.1,lift:.8,tileColor:"#3b464a",ridgeColor:"#1f2528",gold:!0,finial:!0,tileScale:.86,shadow:n.shadow});for(let y of[-5.25,5.25])kr(n,h,{x:y,y:u+.16,z:0,w:4.9,d:2.5,h:.9,rw:1.9,lift:.5,tileColor:"#3b464a",ridgeColor:"#1f2528",gold:!0,finial:!0,tileScale:.8,shadow:n.shadow});for(let y of[-3.1,3.1])ll(n,h,{x:y,y:u-2.9,z:.68,s:.82,hang:.55}),Ln(n,h,{x:y,y:u-3.55,z:.72,color:16759144,size:2.2,opacity:.32,map:"glow"});for(let y of[-4.7,4.7]){let m=new ie;m.position.set(y,d,40.2),t.add(m),Sp(n,m,{x:0,y:0,z:0,ry:y<0?.22:-.22,s:1.25}),i.push(hn({id:"lion_"+(y<0?"l":"r"),label:"石狮",kind:"lion",hp:2,radius:1.7,center:new P(y,d+1.2,40.2),group:m,debris:{count:12,size:.5}}))}for(let y of[-1,1]){let m=new ie;t.add(m),Ro(n,m,{x0:y*9.1,z0:35.6,x1:y*9.1,z1:42.2,y:d,h:.98,mat:o,postEvery:1.7}),i.push(hn({id:"gate_rail_"+y,label:"石栏杆",kind:"rail",hp:2,radius:2.8,center:new P(y*9.1,d+.8,38.9),group:m,debris:{count:12,size:.42}}))}[[5.6,46.6],[-5.6,46.6],[5.9,52.4],[-5.9,52.4],[6.2,57.5],[-6.2,57.5]].forEach(([y,m],f)=>{let _=s(y,m)-.04,v=Dh(n,t,y,_,m,{s:1.06});f<4&&i.push(hn({id:"gate_lamp_"+f,label:"石灯",kind:"lamp",hp:2,radius:1.5,center:new P(y,_+1.5,m),group:v,debris:{count:14,size:.55}}))});for(let y of[-7.4,7.4]){let f=new ie;f.position.set(y,s(y,49.5)-.05,49.5),t.add(f),dl(n,f,{x:0,y:0,z:0,ry:y<0?.22:-.22,tilt:.1,h:2.8,w:1.18,seed:y<0?4:9}),i.push(hn({id:"gate_stele_"+(y<0?"l":"r"),label:"山门碑",kind:"stele",hp:2,radius:1.7,center:new P(y,s(y,49.5)+1.4,49.5),group:f,debris:{count:14,size:.55}}))}let g=[[-14.5,44,10.5,.24,3],[-16.5,38,12,-.22,7],[-17,50,8.2,.28,11],[17.2,49,8.8,-.3,13],[-21,60,7.2,.15,17],[21.5,59,7.6,-.15,19],[-12.5,28,10.5,.18,23],[31,23,11.5,-.18,29],[-27,37,9.2,.3,31],[30,36,9.6,-.3,37],[24,68,7.2,.2,41],[-24,69,7.6,-.2,43]];for(let[y,m,f,_,v]of g)Ao(n,t,{x:y,y:s(y,m)-.12,z:m,h:f,lean:[_,_*.5],seed:v,shadow:n.shadow});_h(n,t,{x:-19,y:s(-19,33)-.1,z:33,h:9.6,r:.5,seed:5,canopyR:1.2,leafSize:3.8,shadow:n.shadow}),_h(n,t,{x:29,y:s(29,30)-.1,z:30,h:10.2,r:.55,seed:8,canopyR:1.25,leafSize:3.8,shadow:n.shadow});for(let[y,m,f,_]of[[-15,38,2.6,1.7],[15.5,42,3,1.9],[-13.5,57,2,1.3],[14,58,2.4,1.6],[-19,31,3.5,2.4],[19.5,29,3.8,2.6],[-29,48,3.4,2.1],[30,50,3.8,2.3]])gi(n,t,{x:y,y:s(y,m)-.2,z:m,sx:f,sy:_,sz:f*.9,seed:y*7+m*3|0||3,color:9081740,shadow:n.shadow,detail:2});return Os(n,t,{text:"问道",x:-8.6,y:s(-8.6,47.8),z:47.8,ry:.1,h:7,w:.95,clothH:3,seed:3}),Os(n,t,{text:"登仙",x:8.6,y:s(8.6,47.8),z:47.8,ry:-.1,h:7,w:.95,clothH:3,seed:5}),{TOP:d}}function k_(n,t,e,i,s){let r=(x,S)=>e.heightAt(x,S),o=Fe(n,"yj_slab",{map:_e().slab,color:10989738,roughness:.95}),a=Fe(n,"yj_stone",{map:_e().stone,color:10134172,roughness:.9}),l=So(n),c=xh(n),d=14,h=-14,u=r(d,h)+.6;gi(n,t,{x:d,y:u-.4,z:h,sx:7.5,sy:2.8,sz:6.5,seed:21,color:8224888,shadow:n.shadow,detail:3});let p=new ie;p.position.set(0,0,0),t.add(p);let g=new ke({color:12833494,roughness:.34,metalness:.55,emissive:3494492,emissiveIntensity:.55});ul(n,p,{x:d,y:u+.8,z:h,len:42,tilt:.06,tiltZ:.02,yaw:.42,scale:1,glow:1,giant:!0,mat:g,runeGlow:1}),Sh(n,t,{x:d,y:r(d,-13)+.14,z:-13,size:27,opacity:.32,spin:.02,pulse:.22,tone:"#ffd7a2",tone2:"#c98a52"}),Ln(n,t,{x:d,y:u+17,z:h+1.5,color:16767400,size:13,opacity:.26,map:"star"}),ks(n,t,{x:d,y:u+9,z:h+5,color:16765850,intensity:16,distance:42,flicker:.16,phase:2.1});let y=hn({id:"giant_sword",label:"镇冢巨剑",kind:"giant",hp:12,radius:7,center:new P(d,u+6,h),group:p,giant:!0,debris:{count:20,size:.9}});i.push(y),s&&s.push(y),[[-7,-2,2.6],[35,-5,2.8],[-18,-26,3],[43,-30,2.8]].forEach(([x,S,w],E)=>{let C=r(x,S);gi(n,t,{x,y:C+.2,z:S,sx:4.6,sy:3*w,sz:4.2,seed:x*3+S|0||5,color:7632751,shadow:n.shadow,detail:3});let M=new ie;t.add(M),bh(n,M,{from:[d+(x<d?-.9:.9),u+15+(S<h?3:7),h+(S<h?-.8:.8)],to:[x,C+4.2*w,S],sag:2.7,mat:l,radius:.09,thickness:.03,spacing:.22});let b=hn({id:"chain_"+E,label:"锁山铁链",kind:"chain",hp:1,radius:2,center:new P((d+x)/2,(u+15+C+4.2*w)/2,(h+S)/2),group:M,debris:{count:18,size:.5}});b.line={x1:d,z1:h,x2:x,z2:S},i.push(b)}),[[5,2],[23,0],[6.5,-7],[22,-8],[1,-12],[27,-15],[8.5,-21],[20.5,-22],[-1,-22]].forEach(([x,S],w)=>{let E=r(x,S)+.25,C=new ie;C.position.set(x,E,S),t.add(C);let M=4.6+w%3*.5;ul(n,C,{x:0,y:0,z:0,len:M,tilt:.16+w%4*.045,tiltZ:(w%3-1)*.07,yaw:w*.9,scale:1,glow:0,mat:c,runeGlow:0}),gi(n,C,{x:0,y:-.1,z:0,sx:.9,sy:.45,sz:.8,seed:w+5,color:8619132,shadow:n.shadow}),i.push(hn({id:"sword_"+w,label:"插剑",kind:"sword",hp:2,radius:2,center:new P(x,E+1.9,S),group:C,debris:{count:12,size:.42}}))});for(let[x,S,w]of[[-5,-8,.9],[33,-10,1],[-9,-23,1.05],[37,-28,.95],[14,-31,1.1],[4,-36,.9],[24,-38,1],[-2,8,.85],[30,10,.9],[9,-1,.62],[19,-2.5,.66]])ul(n,t,{x,y:r(x,S)-.1,z:S,len:5.8*w,tilt:.2+(x+S)%5*.02,tiltZ:(x-S)%3*.03,yaw:x*.6+S*.3,glow:0,mat:c,runeGlow:0});[[3.5,7,.3],[24.5,6,-.3],[-2,-16,.4],[29,-18,-.42],[7,-27,.18],[21,-28,-.2],[-4,0,.12],[32,-2,-.16]].forEach(([x,S,w],E)=>{let C=r(x,S)-.06,M=new ie;M.position.set(x,C,S),t.add(M),dl(n,M,{x:0,y:0,z:0,ry:w,tilt:.1+E%3*.04,h:2.5+E%2*.55,w:1.06,seed:3+E*2}),i.push(hn({id:"sword_stele_"+E,label:"剑碑",kind:"stele",hp:2,radius:1.7,center:new P(x,C+1.35,S),group:M,debris:{count:14,size:.52}}))}),[[-2.5,4,6.2,3],[31,2,6.6,5]].forEach(([x,S,w,E],C)=>{let M=r(x,S)-.1,b=new ie;b.position.set(x,M,S),t.add(b),Ao(n,b,{x:0,y:0,z:0,h:w,lean:[.25,.1],seed:E,sparse:!0,color:13222578,shadow:n.shadow}),i.push(hn({id:"deadpine_"+C,label:"枯松",kind:"tree",hp:2,radius:1.7,center:new P(x,M+2,S),group:b,debris:{count:12,size:.44}}))});for(let[x,S]of[[7.5,12.5],[21,12.5]]){let w=r(x,S)-.03,E=Dh(n,t,x,w,S,{s:1});i.push(hn({id:"sword_lamp_"+(x<14?"l":"r"),label:"石灯",kind:"lamp",hp:2,radius:1.5,center:new P(x,w+1.5,S),group:E,debris:{count:12,size:.5}}))}for(let x of[-1,1]){let S=new ie;t.add(S),Ro(n,S,{x0:14+x*6,z0:7.5,x1:14+x*16,z1:8.6,y:r(14+x*12,8)+.05,h:1,mat:a,postEvery:2}),i.push(hn({id:"sword_rail_"+x,label:"石栏杆",kind:"rail",hp:2,radius:3.2,center:new P(14+x*11,r(14+x*11,8)+.9,8.1),group:S,debris:{count:12,size:.42}}))}for(let[x,S,w,E]of[[-12,16,6.5,3],[42,16,7,5],[-16,-36,6,9],[44,-38,6.4,13],[-10,-28,5.6,17],[38,-2,5.8,19],[-18,4,6.8,23],[46,2,7,29],[-6,-4,4.8,31],[34,12,5,37]])Ao(n,t,{x,y:r(x,S)-.1,z:S,h:w,lean:[.25,.1],seed:E,sparse:!0,color:13222578,shadow:n.shadow});for(let[x,S,w,E]of[[-8,28,2.8,1.6],[36,29,2.4,1.4],[-20,-8,3.8,2.4],[48,-16,4,2.5],[-14,-34,3.8,2.4],[42,-36,3.6,2.2]])gi(n,t,{x,y:r(x,S)-.2,z:S,sx:w,sy:E,sz:w*.9,seed:x*5+S*7|0||7,color:8158582,shadow:n.shadow,detail:2});Os(n,t,{text:"剑冢",x:4.4,y:r(4.4,16.5),z:16.5,ry:.12,h:6,w:.9,clothH:2.6,bg:"#4a3b32",bg2:"#332822",fg:"#e8d5a6",seed:3}),Os(n,t,{text:"万剑",x:23.6,y:r(23.6,16.5),z:16.5,ry:-.12,h:6,w:.9,clothH:2.6,bg:"#4a3b32",bg2:"#332822",fg:"#e8d5a6",seed:5})}function B_(n,t,e,i,s,{text:r,accent:o,accentCss:a},l){let c=new ie;c.position.set(e,i,s),t.add(c);let d=Fe(n,"yj_stone",{map:_e().stone,color:10134172,roughness:.9}),h=si(n,1843750,"yj_dark"),u=Fe(n,"yj_wood",{map:_e().wood,color:9072470,roughness:.86}),p=He(n);tt(c,At(4.6,.46,2.6),d,{y:.23,z:.5,recv:!0,cast:n.shadow}),tt(c,At(3.9,.26,1),d,{y:.13,z:1.85,recv:!0});for(let m of[-1.78,1.78])tt(c,At(.56,4.8,.56),d,{x:m,y:2.78,z:0,cast:n.shadow,recv:!0}),tt(c,At(.8,.38,.8),d,{x:m,y:5.3,z:0}),tt(c,At(.72,.11,.72),p,{x:m,y:5.54,z:0});tt(c,At(3.3,4.3,.38),h,{y:2.6,z:-.24}),tt(c,At(4.5,.44,.62),u,{y:4.92,z:0,cast:n.shadow}),tt(c,At(4.6,.09,.68),p,{y:5.16,z:0});let g=new ve({color:o,transparent:!0,opacity:.42,blending:ce,depthWrite:!1,side:jt,toneMapped:!1});for(let m of[-.86,.86]){let f=new mt(new ue(1.56,4.1),g);f.position.set(m,2.55,0),c.add(f)}let y=new mt(new ue(.14,4),new ve({color:a,transparent:!0,opacity:.85,blending:ce,depthWrite:!1,toneMapped:!1}));y.position.set(0,2.55,.06),c.add(y),cl(n,c,{text:r,x:0,y:4.46,z:.38,w:1.66,h:.58}),kr(n,c,{x:0,y:5.6,z:0,w:5.2,d:2.3,h:.88,rw:2.05,lift:.46,tileColor:"#333c40",ridgeColor:"#1b2124",gold:!0,finial:!0,tileScale:.72,shadow:n.shadow});for(let m of[-2.5,2.5])ll(n,c,{x:m,y:3.65,z:.55,s:.66,color:o,hang:.5}),Ln(n,c,{x:m,y:3.25,z:.6,color:o,size:2,opacity:.34,map:"glow"});return Ln(n,c,{x:0,y:2.5,z:.34,color:o,size:4.8,opacity:.24,map:"glow"}),l.push(hn({id:"gate_"+r,label:r+"门",kind:"giant",hp:6,radius:3,center:new P(e,i+2.9,s),group:c,giant:!0,debris:{count:18,size:.62}})),c}function H_(n,t,e,i,s){let r=(M,b)=>e.heightAt(M,b),o=Fe(n,"yj_stone",{map:_e().stone,color:10134172,roughness:.9}),a=Fe(n,"yj_slab",{map:_e().slab,color:10989738,roughness:.95}),l=Fs(n,6187879,"yj_cliff"),c=He(n),d=So(n),h=3,u=[{x:-7.4,text:"心渊",accent:8380624,accentCss:"#9ff2e4"},{x:0,text:"剑狱",accent:10471423,accentCss:"#c2dcff"},{x:7.4,text:"烬灯",accent:16758122,accentCss:"#ffc98a"}];for(let M of u){let b=B_(n,t,M.x,h,-41.5,M,i);s.push(i[i.length-1]),Mh(n,t,{x:M.x,y:h-.1,z:-37.5,w:3.8,n:3,rise:.14,run:.46,mat:a,shadow:n.shadow})}cl(n,t,{text:"三界门径",x:0,y:h+7.4,z:-42.7,w:2.8,h:.78}),ks(n,t,{x:0,y:h+3.4,z:-38.6,color:12183260,intensity:9,distance:22,flicker:.2,phase:1.1});let p=0,g=-58,y=-1.4;tt(t,At(10.4,3.8,10.4,[4,4]),l,{x:p,y:y-1.6,z:g,recv:!0,cast:n.shadow}),tt(t,At(9.2,.6,9.2,[4,4]),a,{x:p,y:y+.3,z:g,recv:!0,cast:n.shadow});let m=Ve(t,p,y+.6,g,0),f=zs(n,"yj_win",{color:16768166,toneMapped:!1,transparent:!0,opacity:.9}),_=0,v=[{w:6.8,h:5.8},{w:5.4,h:5},{w:4.2,h:4.4}];for(let M=0;M<v.length;M++){let{w:b,h:A}=v[M];tt(m,At(b,A,b),o,{y:_+A/2,recv:!0,cast:n.shadow}),tt(m,At(b*.6,A*.66,b+.08),si(n,1383199,"yj_tower_dark"),{y:_+A*.52,z:0}),tt(m,At(M%2?.5:.62,1.1,.1),f,{y:_+A*.58,z:b/2+.04,order:4}),tt(m,At(.1,1,M%2?.5:.6),f,{x:b/2+.04,y:_+A*.58,z:0,order:4}),kr(n,m,{x:0,y:_+A+.08,z:0,w:b+2.4,d:b+2.4,h:1.06,rw:(b+2.4)*.4,lift:.6,tileColor:"#333c40",ridgeColor:"#1b2124",gold:!0,finial:M===v.length-1,tileScale:.82,shadow:n.shadow}),_+=A+.42}tt(m,new be(.3,.42,2.6,8),c,{y:_+1.3}),tt(m,new ze(.44,12,10),c,{y:_+2.9}),Ln(n,m,{x:0,y:_+2.4,z:0,color:16769200,size:8.5,opacity:.4,map:"glow"}),Ln(n,m,{x:0,y:_+2.4,z:0,color:16771524,size:3.4,opacity:.55,map:"star"}),ks(n,m,{x:0,y:_+1.5,z:2.6,color:16768174,intensity:16,distance:36,flicker:.2,phase:4.2});let x=hn({id:"heart_tower",label:"心渊塔",kind:"giant",hp:10,radius:5.5,center:new P(p,y+12,g),group:m,giant:!0,debris:{count:30,size:1}});i.push(x),s.push(x);let S=Mp(n,t,{x:We.x,y:We.y,z:We.z,w:56,d:32,deep:863024,shallow:2054744,sky:5931144,opacity:.86,speed:.6,ripple:.55});for(let[M,b,A,D]of[[-17,-45,2.8,1.6],[17,-46,3,1.7],[-22,-57,3.8,2.3],[22,-59,3.6,2.1],[-12,-67,4.4,2.9],[13,-68,4.2,2.7],[-26,-40,3,1.9],[27,-42,3.2,2.1]])gi(n,t,{x:M,y:Math.max(r(M,b),-2.4)-.3,z:b,sx:A,sy:D,sz:A*.9,seed:M*3+b*5|0||11,color:6713966,shadow:n.shadow,detail:3});[[-11,-53],[11,-54]].forEach(([M,b],A)=>{let D=Math.max(r(M,b),-2.2);gi(n,t,{x:M,y:D-.2,z:b,sx:3.4,sy:2.6,sz:3,seed:M*7+b|0||13,color:6582123,shadow:n.shadow,detail:2});let I=new ie;t.add(I),bh(n,I,{from:[p+(M<0?-2.6:2.6),y+8.2,g+1.5],to:[M,D+3.4,b],sag:1.6,mat:d,radius:.07,thickness:.026,spacing:.2});let z=hn({id:"tower_chain_"+A,label:"塔索",kind:"chain",hp:1,radius:2,center:new P((p+M)/2,y+6,(g+b)/2),group:I,debris:{count:14,size:.46}});z.line={x1:p,z1:g,x2:M,z2:b},i.push(z)}),bp(n,t,{x:18,y:-.8,z:-66.2,w:5.6,h:20.5,dark:"#3e666f",light:"#e2f0ee",opacity:.92}),Ln(n,t,{x:18,y:.1,z:-65.2,color:12575974,size:9,opacity:.28,map:"glow"});for(let[M,b,A,D]of[[12,-65.6,3.4,2.6],[24,-65.8,3.8,2.9]])gi(n,t,{x:M,y:Math.max(r(M,b),-2.2)-.4,z:b,sx:A,sy:D,sz:A*.9,seed:M*3+b|0||23,color:6253931,shadow:n.shadow,detail:3});let w=Un.x,E=Un.z,C=3;tt(t,At(10.6,.7,10.6,[4,4]),a,{x:w,y:C-.36,z:E,recv:!0,cast:n.shadow}),Sh(n,t,{x:w,y:C+.04,z:E,size:8,opacity:.3,spin:.03,pulse:.2,tone:"#cfe4da",tone2:"#7fae9f"});for(let M of[-5.2,5.2])vh(n,t,{x:M,y:C,z:E+3.8,s:1}),Ln(n,t,{x:M,y:C+2,z:E+3.8,color:16766626,size:2.6,opacity:.32,map:"glow"});for(let[M,b]of[[-6.6,-24.5],[6.6,-24.5]])tt(t,At(.66,4.8,.66),o,{x:M,y:C+2.4,z:b,cast:n.shadow}),tt(t,At(.88,.28,.88),c,{x:M,y:C+4.9,z:b}),ll(n,t,{x:M,y:C+4.1,z:b+.6,s:.62,color:16763274,hang:.42});ks(n,t,{x:0,y:C+3.2,z:E,color:16766116,intensity:5,distance:16,flicker:.2,phase:.7});for(let M=0;M<6;M++){let b=-31.5-M*1.7;tt(t,At(3.4-M*.16,.16,1.35),a,{x:0,y:C+.03,z:b,recv:!0})}for(let[M,b]of[[-5.2,-38.6],[5.2,-38.6]]){let A=Dh(n,t,M,h-.02,b,{s:1,color:16763274});i.push(hn({id:"blamp_"+(M<0?"l":"r"),label:"旧灯",kind:"lamp",hp:2,radius:1.4,center:new P(M,h+1.5,b),group:A,debris:{count:12,size:.5}}))}for(let[M,b,A,D]of[[-11.5,-34,.24,14],[11.8,-35,-.22,18]]){let I=r(M,b)-.05,z=new ie;z.position.set(M,I,b),t.add(z),dl(n,z,{x:0,y:0,z:0,ry:A,tilt:.12,h:2.5,w:1.05,seed:D}),i.push(hn({id:"bh_stele_"+(M<0?"l":"r"),label:"旧碑",kind:"stele",hp:2,radius:1.7,center:new P(M,I+1.3,b),group:z,debris:{count:12,size:.5}}))}for(let[M,b,A,D,I]of[[-16,-29,8.4,.22,3],[16.5,-30,8.6,-.22,7],[-20,-37,7.2,.25,11],[21,-38,7.4,-.25,13],[-17,-47,7.8,.15,17],[18,-47,8,-.15,19],[-30,-31,9.2,.3,23],[31,-32,9.4,-.3,29],[-24,-55,6.2,.1,31],[25,-56,6.4,-.1,37],[-34,-45,7.4,.2,41],[35,-46,7.6,-.2,43]])Ao(n,t,{x:M,y:Math.max(r(M,b),-1.2)-.12,z:b,h:A,lean:[D,D*.5],seed:I,shadow:n.shadow});for(let[M,b,A,D]of[[-12,-29,2.4,1.5],[12.5,-29,2.6,1.6],[-14,-41,2.8,1.8],[14,-42,3,1.9],[-21,-47,2.6,1.7],[22,-48,2.8,1.8]])gi(n,t,{x:M,y:Math.max(r(M,b),-1.5)-.2,z:b,sx:A,sy:D,sz:A*.9,seed:M*5+b*3|0||17,color:6976881,shadow:n.shadow,detail:2});return Os(n,t,{text:"后山",x:-9.4,y:r(-9.4,-28.5),z:-28.5,ry:.1,h:6.2,w:.9,clothH:2.7,bg:"#2f4b52",bg2:"#203439",fg:"#e8d9b0",seed:3}),Os(n,t,{text:"秘境",x:9.4,y:r(9.4,-28.5),z:-28.5,ry:-.1,h:6.2,w:.9,clothH:2.7,bg:"#2f4b52",bg2:"#203439",fg:"#e8d9b0",seed:6}),{landing:{x:w,y:C,z:E,r:Un.r},water:S,tower:m}}function V_(n,t){let e={sky:{top:"#162a3a",mid:"#35566a",horizon:"#dcc8a2",bottom:"#5d6e6c",sunDir:[.52,.16,-.66],sunColor:"#ffd8a4",sunGlow:.95,sunPow:10,cloudColor:"#8ea8af",cloudDark:"#3a5560",cloudWarm:"#f2d3aa",cloudAmt:.55,cloudScale:1.35,stars:.2,horizonBand:.38},fog:["#aebfbb",.0055],expo:1.03,hemi:[12572898,3817524,.92],sun:[16769208,2.3],sunOff:[48,42,34],rings:[{radius:280,height:110,y:-58,seed:11,colorTop:"#5f7f86",colorBot:"#2c4652",opacity:.78,renderOrder:-60,peaks:9},{radius:200,height:74,y:-40,seed:23,colorTop:"#45666e",colorBot:"#243c46",opacity:.85,renderOrder:-58,peaks:8},{radius:132,height:48,y:-24,seed:37,colorTop:"#2f4d54",colorBot:"#1b2c32",opacity:.92,renderOrder:-56,peaks:7}],cloud:{y:-8,spread:150,rMin:34,rMax:150,count:22,size:[70,130],color:14214624,opacity:.44,seed:9,plane:{y:-12,size:560,opacity:.5,color:13819866}},mist:[{count:12,x:[-40,40],y:[2.5,7],z:[30,62],size:[24,38],color:"#d9e5e0",opacity:.13,seed:3},{count:10,x:[-46,46],y:[2.5,9],z:[-70,-40],size:[26,42],color:"#cfe2e2",opacity:.16,seed:7},{count:8,x:[-40,40],y:[5,12],z:[-24,16],size:[30,46],color:"#cdd8d2",opacity:.09,seed:11}],motes:{count:100,area:{x:[-48,48],y:[-17,17],z:[-48,48]},center:[0,14,0],color:16770752,size:2.2,opacity:.5,speed:1.2,rise:.6,seed:5}};t.fog=new za(new rt(e.fog[0]),e.fog[1]),t.background=new rt(e.sky.bottom||"#000"),yp(n,e.sky);for(let r of e.rings)xp(n,r);vp(n,t,e.cloud);for(let r of e.mist)hl(n,t,r);Co(n,t,e.motes);let i=new qa(e.hemi[0],e.hemi[1],e.hemi[2]);t.add(i);let s=new $a(e.sun[0],e.sun[1]);if(s.position.set(e.sunOff[0],e.sunOff[1],e.sunOff[2]),s.castShadow=!!n.shadow,s.castShadow){s.shadow.mapSize.set(1024,1024);let r=s.shadow.camera;r.left=-52,r.right=52,r.top=52,r.bottom=-52,r.near=1,r.far=190,s.shadow.bias=-8e-4,s.shadow.normalBias=.06}return t.add(s),t.add(s.target),{fog:t.fog,expo:e.expo,hemi:i,sun:s,sunOff:new P(...e.sunOff)}}function Pp(n,t,e){if(!n||n.length<2)return null;let i=[],s=!1,r=!1;for(let l of n){let c=l.mesh;if(!(!c.geometry||!c.geometry.attributes.position||!c.geometry.attributes.position.count))try{let d=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();c.updateMatrixWorld(!0);let h=e?new Jt().multiplyMatrices(e,c.matrixWorld):c.matrixWorld;d.applyMatrix4(h),i.push(d),s=s||c.castShadow,r=r||c.receiveShadow}catch{}}if(i.length<2)return null;let o=mi(i),a=new mt(o,n[0].mat);return a.castShadow=s&&!!t.shadow,a.receiveShadow=r,{mesh:a,entries:n}}function G_(n,t,e,i,s){let r=c=>{if(!c.isMesh||c.isInstancedMesh||c.isSkinnedMesh||Array.isArray(c.material))return!1;let d=c.material;return!(!d||d.transparent||d.isShaderMaterial||d.blending!==Hn||d.opacity<.98||c.userData&&c.userData.noBatch||!c.geometry||!c.geometry.attributes.position||!c.geometry.attributes.position.count)},o=new Set(s.map(c=>c.group));for(let c of s){let d=c.group;if(!d)continue;d.updateMatrixWorld(!0);let h=new Jt().copy(d.matrixWorld).invert(),u=new Map;d.traverse(p=>{if(!r(p))return;let g=p.material.uuid,y=u.get(g);y||(y=[],u.set(g,y)),y.push({mesh:p,mat:p.material})});for(let p of u.values()){let g=Pp(p,t,h);if(g){for(let y of g.entries)y.mesh.parent&&y.mesh.parent.remove(y.mesh);d.add(g.mesh)}}}n.updateMatrixWorld(!0);let a=new Map;for(let c of s){if(!c.group)continue;let d=h=>{h.userData&&(h.userData._yjBreakable=!0)};d(c.group),c.group.traverse(d)}let l=c=>{let d=c;for(;d&&d!==n;){if(d.userData&&d.userData._yjBreakable||o.has(d))return!0;d=d.parent}return!1};n.traverse(c=>{if(!r(c)||c===e||c===i||c.material.vertexColors||l(c))return;let d=c.material.uuid,h=a.get(d);h||(h=[],a.set(d,h)),h.push({mesh:c,mat:c.material})});for(let c of a.values()){let d=Pp(c,t,null);if(d){for(let h of d.entries)h.mesh.parent&&h.mesh.parent.remove(h.mesh);n.add(d.mesh)}}}async function Ip({renderer:n,scene:t,camera:e,mobile:i=!1,shadow:s=!0,onStage:r=null,yieldToPaint:o=!0}){let a=t||new Pr,l=performance.now(),c={},d=U=>{let N=performance.now();c[U]=Math.round(N-l)},h=()=>new Promise(U=>{typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>setTimeout(U,0)):setTimeout(U,0)}),u=async(U,N)=>{r&&r({phase:U,status:"start"}),o&&await h();let W=N();return d(U),r&&r({phase:U,status:"done",timings:{...c}}),W},p={scene:a,camera:e,renderer:n,shadow:s,mobile:i,mats:{},anims:[],points:[],sky:null,flash:null},g=await u("terrain",()=>z_(a,s)),y=await u("env",()=>V_(p,a)),m=[],f=[];await u("gate",()=>O_(p,a,g,m)),await u("sword",()=>k_(p,a,g,m,f));let _=await u("backhill",()=>H_(p,a,g,m,f)),v=await u("grass",()=>F_(a,g,s));await u("batch",()=>G_(a,p,g.mesh,_.water,m)),r&&r({phase:"points",status:"start"}),o&&await h();let x=(U,N)=>g.heightAt(U,N),S={gate_arch:{x:0,y:x(0,44)+4.6,z:44.8,color:"#ffe1b0"},gate_steps:{x:-8.2,y:x(-8.2,47)+3.1,z:47,color:"#ffe8c0"},giant_sword:{x:14,y:x(14,-4)+6.4,z:-4.4,color:"#ffd49a"},sword_array:{x:5,y:x(5,-9)+2.5,z:-9,color:"#bcdfe8"},three_gates:{x:0,y:3+4.8,z:-36.6,color:"#c7efe6"},heart_tower:{x:0,y:5,z:-45.6,color:"#ffe0b4"}},w=Ws.map((U,N)=>{let W=S[U.id],F=Eh(p,a,{id:U.id,label:U.label,x:W.x,y:W.y,z:W.z,color:W.color,phase:N*.9});return F.text=U.text,F.zone=U.zone,F});d("points"),r&&r({phase:"points",status:"done",timings:{...c}});let E=Hi.map((U,N)=>{let W=x(U.spot.x,U.spot.z),F=Eh(p,a,{id:U.id,label:U.name,x:U.spot.x,y:W+(U.spot.y||3),z:U.spot.z,color:U.color,phase:N*1.3+.4});return p.points.pop(),F.zone=U.zone,F.duel=U.id,F.duelDef=U,F.groundY=W,F});function C(U,N,W,F){for(let Y of p.anims)Y(N);if(v.uTime.value=N,F&&v.uPlayer.value.copy(F),y.sun){let Y=F?F.x:0,Q=F?F.y:0,ct=F?F.z:0;y.sun.position.set(y.sunOff.x+Y,y.sunOff.y+Q*.35,y.sunOff.z+ct),y.sun.target.position.set(Y,Q,ct),y.sun.target.updateMatrixWorld()}for(let Y of m)if(Y.giant){if(Y.shake>.001){Y.shake=Math.max(0,Y.shake-U*3);let Q=Y.group;Q.position.set(Y.basePos.x+Math.sin(N*47+Y.phase)*.24*Y.shake,Y.basePos.y+Math.sin(N*39+Y.phase)*.1*Y.shake,Y.basePos.z+Math.cos(N*53+Y.phase)*.2*Y.shake),Q.rotation.z=Math.sin(N*41+Y.phase)*.014*Y.shake}else Y.shake===0&&(Y.group.position.x!==Y.basePos.x||Y.group.rotation.z!==0)&&Y._shaken&&(Y.group.position.copy(Y.basePos),Y.group.rotation.z=0,Y.shake=0,Y._shaken=!1);Y.shake>0&&(Y._shaken=!0)}}function M(U,N,W,F){if(U.alive){if(U.giant){U.hp-=N,U.shake=Math.min(1.8,U.shake+.45+N*.12),W.push({type:"shake",b:U,power:N}),U.hp<=0&&!U.cracked&&(U.cracked=!0,W.push({type:"crack",b:U,power:N}));return}U.hp-=N,U.hp<=0?(U.alive=!1,U.group.visible=!1,W.push({type:"break",b:U,power:N})):(U.shake=.6,W.push({type:"hit",b:U,power:N}))}}function b(U,N,W,F,Y,Q={}){let ct=[];for(let Mt of m){if(!Mt.alive||Mt.kind==="chain"&&Q.skipChains)continue;let Lt=F+Mt.radius;if(Mt.line){if(Gi(U,W,Mt.line.x1,Mt.line.z1,Mt.line.x2,Mt.line.z2)>Lt)continue}else{let $=Mt.center.x-U,it=Mt.center.z-W;if($*$+it*it>Lt*Lt)continue;if(!Mt.giant){let yt=Mt.center.y-N;if(Math.abs(yt)>Math.max(9,F+5))continue}}M(Mt,Y,ct,Q)}return ct}function A(U,N,W,F,Y,Q,ct={}){let Mt=[];for(let Lt of m){if(!Lt.alive)continue;let $=Gi(Lt.center.x,Lt.center.z,U,N,W,F);Lt.line&&($=Math.min($,D_(U,N,W,F,Lt.line.x1,Lt.line.z1,Lt.line.x2,Lt.line.z2))),!($>Y+Math.min(Lt.radius,4.5))&&M(Lt,Q,Mt,ct)}return Mt}function D(){g.reset(),v.resetGrass();for(let U of m)U.alive=!0,U.hp=U.maxHp,U.cracked=!1,U.shake=0,U._shaken=!1,U.group.visible=!0,U.group.position.copy(U.basePos),U.group.rotation.z=0}let I={x:0,y:g.heightAt(0,48)+1.5,z:48,yaw:0,pitch:-.06},z={gate:{x:0,y:g.heightAt(0,69)+8.5,z:69,yaw:0,pitch:-.05},sword:{x:14,y:g.heightAt(14,38)+11,z:38,yaw:0,pitch:.06},backhill:{x:0,y:g.heightAt(0,-22)+9.5,z:-22,yaw:0,pitch:.02}};return{scene:a,ctx:p,terrain:g,grass:v,env:y,spawn:I,teleports:z,points:w,duels:E,breakables:m,giantRef:f,landing:_.landing,water:We,waterMesh:_.water,tower:_.tower,timings:c,update:C,damageAt:b,damageLine:A,resetWorld:D}}var Dp=new P(0,1,0),dn=new P,rb=new P,W_=new P,Lh=class{constructor(t,{nodes:e=14,width:i=.2,length:s=3,color:r=11680302,opacity:o=.95,taper:a=.35,phase:l=0}){this.nodes=e,this.width=i,this.seg=s/(e-1),this.taper=a,this.phase=l,this.pts=[],this.prev=[];for(let u=0;u<e;u++)this.pts.push(new P),this.prev.push(new P);this.init=!1;let c=e*2;this.pos=new Float32Array(c*3),this.col=new Float32Array(c*3),this.geo=new Me,this.geo.setAttribute("position",new Zt(this.pos,3).setUsage(xn)),this.geo.setAttribute("color",new Zt(this.col,3).setUsage(xn));let d=[];for(let u=0;u<e-1;u++){let p=u*2,g=p+1,y=p+2,m=p+3;d.push(p,g,y,g,m,y)}this.geo.setIndex(d),this.base=new rt(r);let h=new ve({vertexColors:!0,side:jt,transparent:!0,opacity:o,depthWrite:!1});this.mesh=new mt(this.geo,h),this.mesh.frustumCulled=!1,this.mesh.renderOrder=12,t.add(this.mesh)}reset(t,e){for(let i=0;i<this.nodes;i++)this.pts[i].copy(t).addScaledVector(e,-this.seg*i),this.pts[i].y+=Math.sin(i*.5)*.05,this.prev[i].copy(this.pts[i]);this.init=!0}step(t,e,i,s,r,o){this.init||this.reset(e,i);let a=this.pts,l=this.prev,c=this.nodes,d=Math.pow(.955,t*60),h=t*t,u=-i.x*s*.42,p=-i.z*s*.42;for(let m=1;m<c;m++){let f=a[m],_=l[m],v=f.x,x=f.y,S=f.z,w=(v-_.x)*d,E=(x-_.y)*d,C=(S-_.z)*d,M=r*2.5+m*.55+this.phase,b=o+Math.sin(M)*1.8+u,A=-3.2+Math.sin(M*1.4+1.1)*1.4,D=Math.cos(M*.86)*1.4+p;_.set(v,x,S),f.set(v+w+b*h,x+E+A*h,S+C+D*h)}a[0].copy(e),l[0].copy(e);for(let m=1;m<c;m++){let f=a[m],_=a[m-1];dn.subVectors(f,_);let v=dn.length()||1e-4,x=this.seg/v;f.copy(_).addScaledVector(dn,x)}let g=this.pos,y=this.col;for(let m=0;m<c;m++){let f=a[m],_=a[Math.max(0,m-1)],v=a[Math.min(c-1,m+1)];dn.subVectors(v,_),dn.lengthSq()<1e-8&&dn.set(0,0,-1),dn.cross(Dp),dn.lengthSq()<1e-8&&dn.set(1,0,0),dn.normalize();let x=m/(c-1),S=this.width*.5*(1-(1-this.taper)*x),w=m*6;g[w]=f.x+dn.x*S,g[w+1]=f.y+dn.y*S,g[w+2]=f.z+dn.z*S,g[w+3]=f.x-dn.x*S,g[w+4]=f.y-dn.y*S,g[w+5]=f.z-dn.z*S;let E=1-.62*x;for(let C=0;C<2;C++){let M=w+C*3;y[M]=this.base.r*E,y[M+1]=this.base.g*E,y[M+2]=this.base.b*E}}this.geo.attributes.position.needsUpdate=!0,this.geo.attributes.color.needsUpdate=!0}},fl=class{constructor(t,{max:e=18,color:i=12579583}={}){this.max=e,this.base=new rt(i),this.samples=[],this.pos=new Float32Array(e*2*3),this.col=new Float32Array(e*2*3),this.geo=new Me,this.geo.setAttribute("position",new Zt(this.pos,3).setUsage(xn)),this.geo.setAttribute("color",new Zt(this.col,3).setUsage(xn));let s=[];for(let o=0;o<e-1;o++){let a=o*2,l=a+1,c=a+2,d=a+3;s.push(a,l,c,l,d,c)}this.geo.setIndex(s),this.geo.setDrawRange(0,0);let r=new ve({vertexColors:!0,transparent:!0,opacity:.9,blending:ce,side:jt,depthWrite:!1,toneMapped:!1});this.mesh=new mt(this.geo,r),this.mesh.frustumCulled=!1,this.mesh.renderOrder=14,t.add(this.mesh)}push(t,e,i,s=null){for(this.samples.push({b:t.clone(),t:e.clone(),time:i,c:s?new rt(s):null});this.samples.length>this.max;)this.samples.shift()}update(t,e=1){let i=this.samples;for(;i.length&&t-i[0].time>.3;)i.shift();let s=i.length;if(s<2){this.geo.setDrawRange(0,0);return}for(let r=0;r<s;r++){let o=i[r],a=r/(s-1)*(1-(t-o.time)/.3),l=r*6;this.pos[l]=o.b.x,this.pos[l+1]=o.b.y,this.pos[l+2]=o.b.z,this.pos[l+3]=o.t.x,this.pos[l+4]=o.t.y,this.pos[l+5]=o.t.z;let c=o.c||this.base,d=Math.max(.05,a)*e;for(let h=0;h<2;h++){let u=l+h*3;this.col[u]=c.r*d,this.col[u+1]=c.g*d,this.col[u+2]=c.b*d}}this.geo.setDrawRange(0,(s-1)*6),this.geo.attributes.position.needsUpdate=!0,this.geo.attributes.color.needsUpdate=!0}},pl=class{constructor(t){this.scene=t,this.root=new ie,this.root.rotation.order="YXZ",t.add(this.root),this.body=new ie,this.root.add(this.body);let e=(N,W={})=>new ke({color:N,roughness:.82,metalness:.05,...W}),i=e(2503741,{roughness:.9}),s=e(3821401,{roughness:.88}),r=e(13621458,{roughness:.86}),o=e(14202488,{roughness:.38,metalness:.8,emissive:3811858,emissiveIntensity:.4}),a=e(1448736,{roughness:.8}),l=e(14927008,{roughness:.75}),c=e(1185049,{roughness:.55,metalness:.1}),d=e(11023659,{roughness:.8}),h=(N,W,F,Y,Q,ct)=>{let Mt=new P(...W),Lt=new P(...F),$=new P().subVectors(Lt,Mt),it=$.length(),yt=new be(Q,Y,it,7,1),at=new mt(yt,ct);return at.position.copy(Mt).addScaledVector($,.5),at.quaternion.setFromUnitVectors(Dp,$.normalize()),N.add(at),at},u=(N,W,F,Y,Q,ct,Mt=1)=>{let Lt=new mt(new ze(Q,10,8),ct);return Lt.position.set(W,F,Y),Lt.scale.y=Mt,N.add(Lt),Lt};h(this.body,[0,.04,.02],[0,.74,-.06],.3,.24,i);let p=new mt(new be(.27,.31,.4,10,1,!0),s);p.position.set(0,.5,-.05),this.body.add(p),h(this.body,[.1,.76,-.16],[-.08,.36,-.2],.055,.07,r),h(this.body,[-.09,.76,-.15],[.09,.38,-.2],.045,.055,r);let g=new mt(new be(.3,.32,.14,12),d);g.position.set(0,.14,0),this.body.add(g);let y=new mt(new be(.315,.325,.045,12),o);y.position.set(0,.19,0),this.body.add(y);let m=new be(.31,.62,.82,10,1,!0),f=new mt(m,i);f.material=i.clone(),f.material.side=jt,f.position.set(0,-.28,.06),f.rotation.x=-.16,this.body.add(f);let _=new mt(new be(.29,.5,.62,10,1,!0),r.clone());_.material.side=jt,_.material.transparent=!0,_.material.opacity=.55,_.position.set(0,-.22,.04),_.rotation.x=-.12,this.body.add(_);for(let N=0;N<8;N++){let W=N/8*Math.PI*2,F=Math.cos(W)*.5,Y=Math.sin(W)*.34+.02;if(Y>.12&&Math.abs(F)<.22)continue;let Q=new mt(new Ne(.07,.1,.04),o);Q.position.set(F,-.64,Y+.12),Q.rotation.y=-W,this.body.add(Q)}u(this.body,.36,.72,-.02,.17,s,.9),u(this.body,-.36,.72,-.02,.17,s,.9),h(this.body,[.38,.68,-.04],[.52,.44,-.3],.11,.09,i),h(this.body,[.52,.44,-.3],[.44,.56,-.6],.085,.07,s);let v=new mt(new be(.12,.16,.22,8,1,!0),r.clone());v.material.side=jt,v.position.set(.46,.52,-.52),v.rotation.x=.9,v.rotation.z=.3,this.body.add(v),u(this.body,.42,.57,-.64,.07,l,.9),h(this.body,[-.38,.68,-.04],[-.52,.5,.06],.11,.09,i),h(this.body,[-.52,.5,.06],[-.3,.82,-.26],.085,.065,s);let x=new mt(new be(.1,.15,.24,8,1,!0),r.clone());x.material.side=jt,x.position.set(-.36,.72,-.18),x.rotation.set(-.9,0,-.5),this.body.add(x),u(this.body,-.27,.86,-.29,.065,l,.9),h(this.body,[-.26,.88,-.3],[-.2,1,-.42],.022,.018,l),h(this.body,[-.28,.87,-.3],[-.24,.98,-.44],.022,.018,l),h(this.body,[.17,-.02,.02],[.24,-.36,-.34],.13,.1,a),h(this.body,[.24,-.36,-.34],[.16,-.74,.02],.1,.075,a),h(this.body,[-.17,-.02,.02],[-.2,-.42,-.22],.13,.1,a),h(this.body,[-.2,-.42,-.22],[-.28,-.84,.1],.1,.075,a);let S=new mt(new Ne(.15,.13,.34),a);S.position.set(.16,-.78,.06),S.rotation.x=-.25,this.body.add(S);let w=new mt(new Ne(.15,.13,.34),a);w.position.set(-.28,-.88,.14),w.rotation.x=-.35,this.body.add(w),h(this.body,[.2,-.26,-.18],[.24,-.38,-.33],.105,.095,o),h(this.body,[0,.76,-.05],[0,.92,-.06],.09,.08,l),u(this.body,0,1.04,-.07,.195,l,1.02),u(this.body,0,1.08,.02,.205,c,.98);let E=new mt(new ze(.2,10,8,0,Math.PI*2,0,Math.PI*.55),c);E.position.set(0,1.1,-.03),E.rotation.x=-.12,this.body.add(E),h(this.body,[.16,1.06,-.1],[.2,.82,-.14],.035,.022,c),h(this.body,[-.16,1.06,-.1],[-.2,.84,-.14],.035,.022,c),u(this.body,0,1.26,.06,.095,c,.9),h(this.body,[0,1.26,.12],[.02,1.02,.46],.06,.035,c),h(this.body,[.02,1.02,.46],[.03,.6,.72],.035,.016,c);let C=new mt(new be(.014,.014,.34,6),o);C.position.set(0,1.28,.05),C.rotation.z=Math.PI/2,C.rotation.y=.3,this.body.add(C),this.sword=new ie,this.sword.position.set(.42,.6,-.66),this.sword.rotation.set(.1,.06,.08),this.body.add(this.sword);let M=new ke({color:14675698,roughness:.22,metalness:.85,emissive:8378598,emissiveIntensity:.9}),b=new mt(new Ne(.085,.03,1.52),M);b.position.z=-.92,this.sword.add(b);let A=new mt(new tn(.062,.24,4),M);A.rotation.x=-Math.PI/2,A.rotation.y=Math.PI/4,A.position.z=-1.8,this.sword.add(A);let D=new mt(new Ne(.3,.07,.09),o);D.position.z=-.16,this.sword.add(D);let I=new mt(new be(.038,.044,.32,8),a);I.rotation.x=Math.PI/2,I.position.z=.02,this.sword.add(I);let z=new mt(new ze(.06,8,6),o);z.position.z=.2,this.sword.add(z),this.bladeMat=M,this.ribbons=[{def:{nodes:16,width:.24,length:3.4,color:11023659,phase:.3},anchor:[-.24,.12,.26],rb:null},{def:{nodes:15,width:.2,length:3.2,color:9124400,phase:1.7},anchor:[.06,.08,.28],rb:null},{def:{nodes:14,width:.12,length:2.9,color:15328210,phase:2.8},anchor:[0,1.24,.18],rb:null},{def:{nodes:14,width:.3,length:3.1,color:7314076,phase:4.1},anchor:[-.34,.7,.16],rb:null},{def:{nodes:14,width:.28,length:2.9,color:8826539,phase:5.2},anchor:[.34,.7,.16],rb:null}];for(let N of this.ribbons)N.rb=new Lh(t,N.def);this.wing={open:0,mats:[],root:new ie,arcs:[]},this.wing.root.position.set(0,.82,.24),this.body.add(this.wing.root);let U=()=>new ve({color:9431295,transparent:!0,opacity:0,blending:ce,depthWrite:!1,side:jt,toneMapped:!1});for(let N of[-1,1]){let W=new ie;W.position.set(N*.12,0,0),W.userData.side=N,this.wing.root.add(W);let F=U();this.wing.mats.push(F);let Y=6;for(let yt=0;yt<Y;yt++){let at=yt/(Y-1),Nt=1+1.3*Math.sin(at*Math.PI*.62+.2),Ht=new ue(.15+.11*(1-at),Nt,1,4);Ht.translate(0,Nt/2,0);let Wt=new mt(Ht,F),Re=.42+.92*at;Wt.rotation.set(.62+.22*at,.13*N*(1-at),N*Re),Wt.position.set(N*.04,-.1*at,.02-.05*at),W.add(Wt)}let Q=new ue(.95,1.4,1,2);Q.translate(0,.7,0);let ct=new mt(Q,F);ct.rotation.set(.64,.12*N,N*.72),ct.scale.set(.62,1,1),W.add(ct);let Mt=new mt(new ze(.12,8,6),F);Mt.position.set(N*.08,.05,.02),W.add(Mt);let Lt=new vo({color:11465471,transparent:!0,opacity:0,blending:ce,depthWrite:!1,toneMapped:!1}),$=new Me;$.setAttribute("position",new Zt(new Float32Array(15),3));let it=new Ha($,Lt);it.frustumCulled=!1,W.add(it),this.wing.arcs.push({arc:it,arcMat:Lt,side:N}),this.wing[N<0?"left":"right"]=W,W.visible=!1}this.trail=new fl(t,{max:18,color:12579583}),this.trailGold=new fl(t,{max:18,color:16767136}),this._anchor=new P,this._fwd=new P(0,0,-1),this._turn=0,this._arcT=0}swordPoints(){this.root.updateMatrixWorld(!0);let t=new P(0,0,-.25).applyMatrix4(this.sword.matrixWorld),e=new P(0,0,-1.85).applyMatrix4(this.sword.matrixWorld);return{base:t,tip:e}}update(t,e,i){let{pos:s,yaw:r,pitch:o=0,roll:a=0,speed:l=0,sprint:c=!1,trailOn:d=!0,trailColor:h=null,turn:u=0}=i;this.root.position.copy(s),this.root.rotation.set(o*.62,-r,a),this.body.position.y=Math.sin(e*2.2)*.07,this.body.rotation.x=-.04+Math.sin(e*1.7)*.03-Math.min(.28,l*.006),this.body.rotation.z=Math.sin(e*1.9)*.035+u*.22,this.body.rotation.y=Math.sin(e*1.3)*.025,this._turn=u,this.root.updateMatrixWorld(!0);let p=W_.set(Math.sin(r),0,-Math.cos(r)),g=Math.sin(e*.7)*2.4+1.2;for(let x of this.ribbons)this._anchor.set(x.anchor[0],x.anchor[1],x.anchor[2]),this.body.localToWorld(this._anchor),x.rb.step(t,this._anchor,p,l,e,g);let y=c?1:0,m=y>this.wing.open?5.2:3.4;this.wing.open+=(y-this.wing.open)*Math.min(1,t*m*1.6);let f=this.wing.open,_=f>.02;for(let x of[this.wing.left,this.wing.right]){if(!x)continue;x.visible=_;let S=x.userData.side,w=.32+.72*f;x.scale.set(w,w,w),x.rotation.z=S*(-.55*(1-f)),x.rotation.x=.35*(1-f)}for(let x of this.wing.mats)x.opacity=.55*f;this._arcT+=t;let v=this._arcT>.055;v&&(this._arcT=0);for(let x of this.wing.arcs)if(x.arc.visible=f>.15,x.arcMat.opacity=.85*f,v&&f>.15){let S=x.arc.geometry.attributes.position.array;for(let w=0;w<5;w++){let E=w/4;S[w*3]=x.side*(.2+E*2.2)+(Math.random()-.5)*.35*(w?1:0),S[w*3+1]=.1+E*1.6+(Math.random()-.5)*.32*(w?1:0),S[w*3+2]=-.1-E*.8+(Math.random()-.5)*.3*(w?1:0)}x.arc.geometry.attributes.position.needsUpdate=!0}if(this.bladeMat.emissiveIntensity=.8+.5*(c?1:0)+.25*Math.sin(e*3.1),d){let{base:x,tip:S}=this.swordPoints(),w=h==="gold"?this.trailGold:this.trail,E=h==="gold"?this.trail:this.trailGold;w.push(x,S,e),E.update(e,.35)}else this.trail.update(e,.5),this.trailGold.update(e,.5)}};var Uh="lingxu.settings.v1";var Lp="lingxu:audio-settings",ms=Object.freeze({sound:!0,bgm:!0,volume:70,musicVolume:100,sfxVolume:100}),Up="lingxu.audio.v1",Nh=Object.freeze({volume:60,muted:!1});function X_(){let n={};try{let t=JSON.parse(localStorage.getItem(Up)||"{}");t&&typeof t=="object"&&!Array.isArray(t)&&(n=t)}catch{}return{volume:Xs(n.volume??Nh.volume,Nh.volume),muted:n.muted===!0}}function Xs(n,t){let e=Number(n);return Number.isFinite(e)?Math.max(0,Math.min(100,e)):t}function q_(){let n={};try{let t=JSON.parse(localStorage.getItem(Uh)||"{}");t&&typeof t=="object"&&(n=t)}catch{}return{...n,sound:n.sound!==!1,bgm:n.bgm!==!1,volume:Xs(n.volume??ms.volume,ms.volume),musicVolume:Xs(n.musicVolume??ms.musicVolume,ms.musicVolume),sfxVolume:Xs(n.sfxVolume??ms.sfxVolume,ms.sfxVolume)}}function zh(n=q_(),t=X_()){let e=t.muted?0:n.sound?Xs(n.volume,ms.volume)/100:0;return{master:e,music:n.bgm?e*Xs(n.musicVolume,ms.musicVolume)/100:0,sfx:e*Xs(t.volume,Nh.volume)/100}}function Np(n){if(typeof window>"u")return()=>{};let t=e=>{(!e||e.key===Uh||e.key===Up||e.key==null)&&n()};return window.addEventListener(Lp,n),window.addEventListener("storage",t),()=>{window.removeEventListener(Lp,n),window.removeEventListener("storage",t)}}function kh(n,t,e){let i=document.createElement("canvas");i.width=n,i.height=t,e(i.getContext("2d"),n,t);let s=new Vn(i);return s.colorSpace=Ue,s}var qn={};function zp(){return qn.glow||(qn.glow=kh(64,64,(n,t,e)=>{let i=n.createRadialGradient(t/2,e/2,0,t/2,e/2,t/2);i.addColorStop(0,"rgba(255,255,255,1)"),i.addColorStop(.35,"rgba(255,255,255,0.55)"),i.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=i,n.fillRect(0,0,t,e)})),qn.glow}function Y_(){return qn.ring||(qn.ring=kh(256,256,(n,t,e)=>{n.clearRect(0,0,t,e);let i=n.createRadialGradient(t/2,e/2,t*.28,t/2,e/2,t*.5);i.addColorStop(0,"rgba(255,255,255,0)"),i.addColorStop(.72,"rgba(255,255,255,0.12)"),i.addColorStop(.86,"rgba(255,255,255,0.95)"),i.addColorStop(.93,"rgba(255,255,255,0.35)"),i.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=i,n.fillRect(0,0,t,e)})),qn.ring}function K_(){return qn.streak||(qn.streak=kh(32,128,(n,t,e)=>{let i=n.createLinearGradient(0,0,0,e);i.addColorStop(0,"rgba(255,255,255,0)"),i.addColorStop(.25,"rgba(255,255,255,0.9)"),i.addColorStop(.7,"rgba(255,255,255,0.55)"),i.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=i,n.fillRect(0,0,t,e);let s=n.createLinearGradient(0,0,t,0);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(.5,"rgba(0,0,0,1)"),s.addColorStop(1,"rgba(0,0,0,0)"),n.globalCompositeOperation="destination-in",n.fillStyle=s,n.fillRect(0,0,t,e)})),qn.streak}var Fp=new Jt,Op=new gn,kp=new yn,Bp=new P,Hp=new P,Fh=new P,Oh=new P,ml=new P,$_=new P(0,0,1),gl=class{constructor(t){this.scene=t,this.time=0,this.maxP=900,this.parts=[];let e=new Me;this.pPos=new Float32Array(this.maxP*3),this.pCol=new Float32Array(this.maxP*3),this.pSize=new Float32Array(this.maxP),this.pAlpha=new Float32Array(this.maxP),e.setAttribute("position",new Zt(this.pPos,3).setUsage(xn)),e.setAttribute("aColor",new Zt(this.pCol,3).setUsage(xn)),e.setAttribute("aSize",new Zt(this.pSize,1).setUsage(xn)),e.setAttribute("aAlpha",new Zt(this.pAlpha,1).setUsage(xn)),e.setDrawRange(0,0);let i=new nn({uniforms:{},vertexShader:`
        attribute vec3 aColor; attribute float aSize; attribute float aAlpha;
        varying vec3 vC; varying float vA;
        void main() {
          vC = aColor; vA = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (220.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`
        varying vec3 vC; varying float vA;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          float a = smoothstep(0.5, 0.06, d);
          gl_FragColor = vec4(vC, a * vA);
        }`,transparent:!0,depthWrite:!1,depthTest:!0,blending:ce});this.points=new Ds(e,i),this.points.frustumCulled=!1,this.points.renderOrder=30,t.add(this.points),this.maxDust=420,this.dusts=[];let s=new Me;this.dPos=new Float32Array(this.maxDust*3),this.dCol=new Float32Array(this.maxDust*3),this.dSize=new Float32Array(this.maxDust),this.dAlpha=new Float32Array(this.maxDust),s.setAttribute("position",new Zt(this.dPos,3).setUsage(xn)),s.setAttribute("aColor",new Zt(this.dCol,3).setUsage(xn)),s.setAttribute("aSize",new Zt(this.dSize,1).setUsage(xn)),s.setAttribute("aAlpha",new Zt(this.dAlpha,1).setUsage(xn)),s.setDrawRange(0,0);let r=new nn({uniforms:{uTex:{value:zp()}},vertexShader:`
        attribute vec3 aColor; attribute float aSize; attribute float aAlpha;
        varying vec3 vC; varying float vA;
        void main() {
          vC = aColor; vA = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (190.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`
        uniform sampler2D uTex;
        varying vec3 vC; varying float vA;
        void main() {
          float a = texture2D(uTex, gl_PointCoord).a;
          gl_FragColor = vec4(vC, a * vA * 0.42);
        }`,transparent:!0,depthWrite:!1,depthTest:!0,blending:Hn});this.dustPoints=new Ds(s,r),this.dustPoints.frustumCulled=!1,this.dustPoints.renderOrder=29,t.add(this.dustPoints),this.maxD=96,this.debris=[];let o=new Ne(1,1,1),a=new ke({color:8226431,roughness:.96,metalness:.02,flatShading:!0});this.dMesh=new us(o,a,this.maxD),this.dMesh.instanceMatrix.setUsage(xn),this.dMesh.frustumCulled=!1,this.dMesh.castShadow=!1,this.dMesh.count=0,t.add(this.dMesh),this.rings=[];let l=new ue(1,1);for(let u=0;u<10;u++){let p=new ve({map:Y_(),color:16770744,transparent:!0,opacity:0,blending:ce,depthWrite:!1,side:jt,toneMapped:!1}),g=new mt(l,p);g.rotation.x=-Math.PI/2,g.visible=!1,g.renderOrder=26,t.add(g),this.rings.push({mesh:g,mat:p,t:0,dur:.5,r0:1,r1:8,alpha:.8})}this.flashes=[];for(let u=0;u<12;u++){let p=new wn({map:zp(),color:16773324,transparent:!0,opacity:0,blending:ce,depthWrite:!1,toneMapped:!1}),g=new In(p);g.visible=!1,g.renderOrder=28,t.add(g),this.flashes.push({sp:g,t:0,dur:.3,size:6,alpha:.9})}this.beams=[];let c=new ue(1,1);for(let u=0;u<26;u++){let p=new ve({map:K_(),color:14677759,transparent:!0,opacity:0,blending:ce,depthWrite:!1,side:jt,toneMapped:!1}),g=new mt(c,p);g.visible=!1,g.renderOrder=27,t.add(g),this.beams.push({mesh:g,mat:p,t:0,dur:.4,alpha:.9,w:.6,h:18})}this.lines=[];let d=new Ne(1,1,1);for(let u=0;u<8;u++){let p=new ve({color:14677759,transparent:!0,opacity:0,blending:ce,depthWrite:!1,toneMapped:!1}),g=new mt(d,p);g.visible=!1,g.renderOrder=27,t.add(g),this.lines.push({mesh:g,mat:p,t:0,dur:.32,alpha:.95,w:.3,h:.3})}this.rainSwords=[];let h=new tn(.16,2.6,4);h.rotateX(Math.PI);for(let u=0;u<16;u++){let p=new ve({color:14677247,transparent:!0,opacity:0,blending:ce,depthWrite:!1,toneMapped:!1}),g=new mt(h,p);g.visible=!1,g.renderOrder=27,t.add(g),this.rainSwords.push({mesh:g,mat:p,t:0,dur:.4,alpha:.9})}}emit(t,e,i,s,r,o,a={}){if(this.parts.length>=this.maxP)return;let{life:l=.8,size:c=6,color:d=[1,1,1],alpha:h=1,grav:u=-7,drag:p=1.2}=a;this.parts.push({x:t,y:e,z:i,vx:s,vy:r,vz:o,t:0,life:l,size:c,color:d,alpha:h,grav:u,drag:p})}burst(t,e,i,s={}){let{count:r=22,speed:o=9,up:a=3,spread:l=1,size:c=5,color:d=[1,.82,.55],life:h=.75,grav:u=-8,drag:p=1.6,alpha:g=1,dir:y=null}=s;for(let m=0;m<r;m++){let f=Math.random()*Math.PI*2,_=Math.sqrt(Math.random()),v=o*(.35+Math.random()*.9),x=Math.cos(f)*_*v*l,S=Math.sin(f)*_*v*l,w=a*(.3+Math.random())+(Math.random()-.3)*3;y&&(x+=y.x*v,w+=y.y*v*.6,S+=y.z*v),this.emit(t+(Math.random()-.5)*.6,e+Math.random()*.7,i+(Math.random()-.5)*.6,x,w,S,{life:h*(.6+Math.random()*.8),size:c*(.6+Math.random()*.9),color:d,alpha:g*(.55+Math.random()*.45),grav:u,drag:p})}}dustAt(t,e,i,s={}){let{count:r=12,spread:o=2.2,size:a=14,color:l=[.65,.61,.54],life:c=1.6,rise:d=1.4,alpha:h=.75}=s;for(let u=0;u<r;u++){this.dusts.length>=this.maxDust&&this.dusts.shift();let p=Math.random()*Math.PI*2,g=Math.random()*o;this.dusts.push({x:t+Math.cos(p)*g,y:e+.3+Math.random()*.8,z:i+Math.sin(p)*g,vx:Math.cos(p)*(.5+Math.random())*1.6,vy:(.4+Math.random())*d*.7,vz:Math.sin(p)*(.5+Math.random())*1.6,t:0,life:c*(.6+Math.random()*.7),size:a*(.55+Math.random()*.8),color:l,alpha:h*(.55+Math.random()*.45)})}}debrisAt(t,e,i,s={}){let{count:r=10,speed:o=8,size:a=.5,up:l=7,dir:c=null}=s;for(let d=0;d<r;d++){this.debris.length>=this.maxD&&this.debris.shift();let h=Math.random()*Math.PI*2,u=Math.sqrt(Math.random()),p=Math.cos(h)*u*o,g=Math.sin(h)*u*o,y=l*(.5+Math.random()*.9);c&&(p+=c.x*o*1.2,y+=c.y*o*.5,g+=c.z*o*1.2),this.debris.push({x:t+(Math.random()-.5)*2.2,y:e+.4+Math.random()*.8,z:i+(Math.random()-.5)*2.2,vx:p,vy:y,vz:g,rx:Math.random()*6,ry:Math.random()*6,rz:Math.random()*6,ax:(Math.random()-.5)*9,ay:(Math.random()-.5)*9,az:(Math.random()-.5)*9,sx:a*(.5+Math.random()),sy:a*(.35+Math.random()*.7),sz:a*(.5+Math.random()),t:0,life:1.2+Math.random()*1})}}ring(t,e,i,s={}){let{r0:r=1,r1:o=9,dur:a=.55,alpha:l=.85,color:c=16769712}=s;for(let d of this.rings)if(!d.mesh.visible)return d.mesh.position.set(t,e,i),d.mesh.scale.setScalar(r*2),d.mat.color.set(c),d.t=0,d.dur=a,d.r0=r,d.r1=o,d.alpha=l,d.mesh.visible=!0,!0;return!1}flash(t,e,i,s={}){let{size:r=7,dur:o=.28,alpha:a=.9,color:l=16773324}=s;for(let c of this.flashes)if(!c.sp.visible)return c.sp.position.set(t,e,i),c.sp.material.color.set(l),c.sp.scale.setScalar(r),c.t=0,c.dur=o,c.size=r,c.alpha=a,c.sp.visible=!0,!0;return!1}beam(t,e,i,s,r={}){let{w:o=.55,dur:a=.35,alpha:l=.85,color:c=14677759}=r;for(let d of this.beams)if(!d.mesh.visible)return d.mesh.position.set(t,(e+i)/2,s),d.mat.color.set(c),d.w=o,d.h=Math.abs(i-e),d.t=0,d.dur=a,d.alpha=l,d.mesh.visible=!0,!0;return!1}line(t,e,i={}){let{w:s=.35,h:r=.35,dur:o=.32,alpha:a=.95,color:l=14677759}=i;for(let c of this.lines){if(c.mesh.visible)continue;Fh.copy(t),Oh.copy(e),c.mesh.position.addVectors(Fh,Oh).multiplyScalar(.5),ml.subVectors(Oh,Fh);let d=Math.max(.01,ml.length());return ml.normalize(),c.mesh.quaternion.setFromUnitVectors($_,ml),c.mesh.scale.set(s,r,d),c.mat.color.set(l),c.t=0,c.dur=o,c.alpha=a,c.w=s,c.h=r,c.mesh.visible=!0,!0}return!1}rainSword(t,e,i,s={}){let{dur:r=.4,alpha:o=.9,color:a=14677247,tilt:l=0}=s;for(let c of this.rainSwords)if(!c.mesh.visible)return c.mesh.position.set(t,e,i),c.mesh.rotation.set(Math.PI,0,l),c.mesh.scale.setScalar(1),c.mat.color.set(a),c.t=0,c.dur=r,c.alpha=o,c.mesh.visible=!0,!0;return!1}update(t,e){this.time+=t;let i=this.parts,s=0;for(let h=0;h<i.length;h++){let u=i[h];if(u.t+=t,u.t>=u.life)continue;u.vy+=u.grav*t;let p=Math.exp(-u.drag*t);u.vx*=p,u.vz*=p,u.x+=u.vx*t,u.y+=u.vy*t,u.z+=u.vz*t;let g=u.t/u.life,y=u.alpha*(1-g*g)*(g<.12?g/.12:1);this.pPos[s*3]=u.x,this.pPos[s*3+1]=u.y,this.pPos[s*3+2]=u.z,this.pCol[s*3]=u.color[0],this.pCol[s*3+1]=u.color[1],this.pCol[s*3+2]=u.color[2],this.pSize[s]=u.size*(.6+.6*(1-g)),this.pAlpha[s]=y,i[s]=u,s++}i.length=s;let r=this.points.geometry;r.setDrawRange(0,s),r.attributes.position.needsUpdate=!0,r.attributes.aColor.needsUpdate=!0,r.attributes.aSize.needsUpdate=!0,r.attributes.aAlpha.needsUpdate=!0;let o=this.dusts,a=0;for(let h=0;h<o.length;h++){let u=o[h];if(u.t+=t,u.t>=u.life)continue;let p=Math.exp(-1.4*t);u.vx*=p,u.vz*=p,u.x+=u.vx*t,u.y+=u.vy*t,u.z+=u.vz*t;let g=u.t/u.life,y=u.alpha*Math.sin(Math.min(1,g)*Math.PI)*(g<.15?g/.15:1);this.dPos[a*3]=u.x,this.dPos[a*3+1]=u.y,this.dPos[a*3+2]=u.z,this.dCol[a*3]=u.color[0],this.dCol[a*3+1]=u.color[1],this.dCol[a*3+2]=u.color[2],this.dSize[a]=u.size*(.7+1.1*g),this.dAlpha[a]=y,o[a]=u,a++}o.length=a;let l=this.dustPoints.geometry;l.setDrawRange(0,a),l.attributes.position.needsUpdate=!0,l.attributes.aColor.needsUpdate=!0,l.attributes.aSize.needsUpdate=!0,l.attributes.aAlpha.needsUpdate=!0;let c=this.debris;for(let h=c.length-1;h>=0;h--){let u=c[h];u.t+=t,u.vy-=22*t,u.x+=u.vx*t,u.y+=u.vy*t,u.z+=u.vz*t,u.rx+=u.ax*t,u.ry+=u.ay*t,u.rz+=u.az*t,u.t>u.life&&c.splice(h,1)}let d=0;for(let h=0;h<c.length;h++){let u=c[h],p=Math.min(1,(u.life-u.t)/.35);kp.set(u.rx,u.ry,u.rz),Op.setFromEuler(kp),Bp.set(u.sx*p,u.sy*p,u.sz*p),Hp.set(u.x,Math.max(-20,u.y),u.z),Fp.compose(Hp,Op,Bp),this.dMesh.setMatrixAt(d,Fp),d++}this.dMesh.count=d,this.dMesh.instanceMatrix.needsUpdate=!0;for(let h of this.rings){if(!h.mesh.visible)continue;h.t+=t;let u=Math.min(1,h.t/h.dur),p=1-(1-u)*(1-u),g=h.r0+(h.r1-h.r0)*p;h.mesh.scale.setScalar(g*2),h.mat.opacity=h.alpha*(1-u)*(1-u),u>=1&&(h.mesh.visible=!1)}for(let h of this.flashes){if(!h.sp.visible)continue;h.t+=t;let u=Math.min(1,h.t/h.dur);h.sp.material.opacity=h.alpha*(1-u)*(1-u),h.sp.scale.setScalar(h.size*(.7+.7*u)),u>=1&&(h.sp.visible=!1)}for(let h of this.beams){if(!h.mesh.visible)continue;h.t+=t;let u=Math.min(1,h.t/h.dur),p=.75+.5*u;h.mesh.scale.set(h.w*p,h.h,1),h.mat.opacity=h.alpha*(1-u)*(1-u),e&&h.mesh.quaternion.copy(e.quaternion),u>=1&&(h.mesh.visible=!1)}for(let h of this.lines){if(!h.mesh.visible)continue;h.t+=t;let u=Math.min(1,h.t/h.dur),p=1-u;h.mat.opacity=h.alpha*p*p,h.mesh.scale.x=h.w*(.5+.8*p),h.mesh.scale.y=h.h*(.5+.8*p),u>=1&&(h.mesh.visible=!1)}for(let h of this.rainSwords){if(!h.mesh.visible)continue;h.t+=t;let u=Math.min(1,h.t/h.dur);h.mat.opacity=h.alpha*(1-u)*(1-u),h.mesh.position.y-=t*34,u>=1&&(h.mesh.visible=!1)}}},Vp={yj_nine:"./assets/voice/sfx/sfx-yj-nine.ogg",yj_slash:"./assets/voice/sfx/sfx-yj-slash.ogg",yj_rain:"./assets/voice/sfx/sfx-yj-rain.ogg",yj_seal:"./assets/voice/sfx/sfx-yj-seal.ogg",yj_allsword:"./assets/voice/sfx/sfx-yj-allsword.ogg",yj_break:"./assets/voice/sfx/sfx-yj-break.ogg",yj_pickup:"./assets/voice/sfx/sfx-yj-pickup.ogg",yj_insight:"./assets/voice/sfx/sfx-yj-insight.ogg"},yl=class{constructor(){this.ac=null,this.on=!0,this.master=null,this.noiseBuf=null,this._unsub=null,this.buffers=new Map,this.loading=new Set,this.failed=new Set,this.last=null}_applyGain(){this.master&&(this.master.gain.value=this.on?.5*zh().sfx:0)}enable(){if(this.on)try{if(this.ac){this.ac.state==="suspended"&&this.ac.resume&&this.ac.resume(),this._applyGain();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ac=new t,this.master=this.ac.createGain(),this.master.gain.value=.5*zh().sfx,this.master.connect(this.ac.destination),this._unsub=Np(()=>this._applyGain());let e=Math.floor(this.ac.sampleRate*1.2),i=this.ac.createBuffer(1,e,this.ac.sampleRate),s=i.getChannelData(0);for(let r=0;r<e;r++)s[r]=Math.random()*2-1;this.noiseBuf=i;for(let r of Object.keys(Vp))this._loadFile(r)}catch{}}_loadFile(t){let e=Vp[t];if(!(!this.ac||!e||this.buffers.has(t)||this.loading.has(t)||this.failed.has(t))){if(typeof fetch!="function"){this.failed.add(t);return}this.loading.add(t),fetch(e,{cache:"force-cache"}).then(i=>{if(!i.ok)throw new Error("http "+i.status);return i.arrayBuffer()}).then(i=>new Promise((s,r)=>{try{let o=this.ac.decodeAudioData(i,s,r);o&&o.then&&o.then(s,r)}catch(o){r(o)}})).then(i=>{this.buffers.set(t,i)}).catch(()=>{this.failed.add(t)}).finally(()=>{this.loading.delete(t)})}}_playFile(t){let e=this.buffers.get(t);if(!e)return this._loadFile(t),!1;try{let i=this.ac.currentTime,s=this.ac.createBufferSource();s.buffer=e;let r=this.ac.createGain();return r.gain.value=1,s.connect(r).connect(this.master),s.start(i),s.stop(i+e.duration+.02),this.last=t,!0}catch{return!1}}debugState(){return{on:this.on,context:this.ac?this.ac.state:"none",loaded:[...this.buffers.keys()],failed:[...this.failed],loading:[...this.loading],last:this.last}}toggle(){return this.on=!this.on,this._applyGain(),this.on&&this.enable(),this.on}_noise({dur:t=.3,type:e="bandpass",f0:i=800,f1:s=300,q:r=.9,gain:o=.3,delay:a=0}){try{let l=this.ac;if(!l||!this.on||!this.noiseBuf)return;let c=l.currentTime+a,d=l.createBufferSource();d.buffer=this.noiseBuf,d.loop=!0;let h=l.createBiquadFilter();h.type=e,h.Q.value=r,h.frequency.setValueAtTime(i,c),h.frequency.exponentialRampToValueAtTime(Math.max(30,s),c+t);let u=l.createGain();u.gain.setValueAtTime(1e-4,c),u.gain.exponentialRampToValueAtTime(o,c+Math.min(.04,t*.2)),u.gain.exponentialRampToValueAtTime(1e-4,c+t),d.connect(h).connect(u).connect(this.master),d.start(c),d.stop(c+t+.05)}catch{}}_tone({freq:t=440,freq2:e=null,dur:i=.25,type:s="sine",gain:r=.2,delay:o=0}){try{let a=this.ac;if(!a||!this.on)return;let l=a.currentTime+o,c=a.createOscillator();c.type=s,c.frequency.setValueAtTime(t,l),e&&c.frequency.exponentialRampToValueAtTime(Math.max(30,e),l+i);let d=a.createGain();d.gain.setValueAtTime(1e-4,l),d.gain.exponentialRampToValueAtTime(r,l+.012),d.gain.exponentialRampToValueAtTime(1e-4,l+i),c.connect(d).connect(this.master),c.start(l),c.stop(l+i+.05)}catch{}}skill(t){let e="yj_"+t;this._playFile(e)||(this.last="fallback:"+e,t==="nine"?this.slash():t==="slash"?this.slash():t==="rain"?this.rain():t==="seal"?this.seal():t==="allsword"&&this.thunder())}breakObj(t=!1){this._playFile("yj_break")||(this.last="fallback:yj_break",this.boom(t?1.1:.35))}pickup(){this._playFile("yj_pickup")||(this.last="fallback:yj_pickup",this.collect())}insight(){this._playFile("yj_insight")||(this.last="fallback:yj_insight",this.chime())}slash(){this._noise({dur:.22,type:"bandpass",f0:2600,f1:500,q:1.6,gain:.26}),this._tone({freq:1800,freq2:900,dur:.12,type:"triangle",gain:.08})}whoosh(){this._noise({dur:.34,type:"bandpass",f0:500,f1:1800,q:.8,gain:.22})}clink(){this._tone({freq:2400,freq2:1500,dur:.18,type:"triangle",gain:.16}),this._noise({dur:.1,type:"highpass",f0:3200,f1:4200,q:.5,gain:.12})}boom(t=1){this._noise({dur:.55+.3*t,type:"lowpass",f0:320+200*t,f1:60,q:.6,gain:.42+.15*t}),this._tone({freq:120,freq2:34,dur:.55+.2*t,type:"sine",gain:.32+.1*t}),this._noise({dur:.2,type:"bandpass",f0:1800,f1:700,q:.7,gain:.2})}thunder(){this._noise({dur:1.1,type:"lowpass",f0:900,f1:80,q:.8,gain:.36,delay:.04}),this._tone({freq:70,freq2:30,dur:.9,type:"sine",gain:.3,delay:.02}),this._noise({dur:.18,type:"highpass",f0:2400,f1:1800,q:.5,gain:.2})}splash(){this._noise({dur:.5,type:"bandpass",f0:900,f1:240,q:.7,gain:.3}),this._noise({dur:.22,type:"highpass",f0:2200,f1:1500,q:.5,gain:.16})}dash(){this._noise({dur:.4,type:"bandpass",f0:380,f1:2400,q:.9,gain:.26})}seal(){this._tone({freq:320,freq2:180,dur:.6,type:"sine",gain:.22}),this._noise({dur:.5,type:"lowpass",f0:700,f1:120,q:.7,gain:.3})}chime(){this._tone({freq:880,dur:.9,type:"sine",gain:.12}),this._tone({freq:1320,dur:.8,type:"sine",gain:.07,delay:.06})}collect(){this.chime(),this._tone({freq:660,dur:.7,type:"triangle",gain:.09,delay:.04}),this._tone({freq:1760,dur:.5,type:"sine",gain:.05,delay:.12})}rain(){for(let t=0;t<4;t++)this._noise({dur:.12,type:"highpass",f0:2600+t*300,f1:1400,q:.6,gain:.14,delay:.04+t*.13}),this._tone({freq:1900+t*220,freq2:1100,dur:.09,type:"triangle",gain:.06,delay:.05+t*.13})}land(){this._tone({freq:196,freq2:98,dur:1.2,type:"sine",gain:.16}),this._tone({freq:293.66,dur:1.4,type:"sine",gain:.08,delay:.08}),this._noise({dur:.8,type:"lowpass",f0:500,f1:90,q:.5,gain:.16})}};var Bh=["top","mid","horizon","bottom","sunColor","cloudColor","cloudDark","cloudWarm","cloudAmt","cloudScale","sunGlow","sunPow","stars","horizonBand"],Hh={top:"uTop",mid:"uMid",horizon:"uHorizon",bottom:"uBottom",sunColor:"uSunColor",cloudColor:"uCloudColor",cloudDark:"uCloudDark",cloudWarm:"uCloudWarm",cloudAmt:"uCloudAmt",cloudScale:"uCloudScale",sunGlow:"uSunGlow",sunPow:"uSunPow",stars:"uStars",horizonBand:"uHorizonBand"},gs=[{id:"gate",index:1,zone:"gate",kicker:"机位 01 / 03 · 山门",title:"山门 · 云阶",sub:"石阶自云里下来，人自石阶上进去。",camera:{pos:[1,4.6,57.5],target:[-.4,7.5,41.6],fov:48},portrait:{pos:[1.6,5,68],target:[-.3,7.7,41.6],fov:60},lightFocus:[0,7,41.5],env:{exposure:1.16,fogColor:"#c7d4cc",fogDensity:.0044,background:"#5f716c",sunColor:"#ffd2a0",sunIntensity:2.75,sunOff:[52,40,36],hemiSky:"#d6e6e8",hemiGround:"#4a4334",hemiIntensity:1.02,sky:{top:"#102a3b",mid:"#355c6c",horizon:"#f0cfa0",bottom:"#5f716c",sunDir:[.56,.15,-.62],sunColor:"#ffd49a",sunGlow:1.15,sunPow:10,cloudColor:"#a7c0c2",cloudDark:"#3f5a63",cloudWarm:"#ffd3a0",cloudAmt:.58,cloudScale:1.25,stars:.12,horizonBand:.46}},mist:[{count:8,x:[-10,10],y:[.6,3.4],z:[39,54],size:[16,30],color:"#e6d7b8",opacity:.1,seed:31}],motes:[{count:84,center:[0,6,42],area:{x:[-13,13],y:[-5,10],z:[-10,10]},color:16767392,size:.2,opacity:.85,speed:.35,rise:.12,seed:41}]},{id:"sword",index:2,zone:"sword",kicker:"机位 02 / 03 · 剑冢",title:"剑冢 · 万剑",sub:"千百柄剑插在土里，都在等一个能拔它们的人。",camera:{pos:[6.5,8.5,30],target:[14,23,-14],fov:55},portrait:{pos:[8,10.5,33],target:[14,24,-14],fov:60},lightFocus:[14,10,-14],env:{exposure:1.06,fogColor:"#9db7bd",fogDensity:.0062,background:"#3e5158",sunColor:"#d6e8ef",sunIntensity:2,sunOff:[40,44,-30],hemiSky:"#c2dce6",hemiGround:"#2c3a40",hemiIntensity:1.05,sky:{top:"#0b1e2e",mid:"#284658",horizon:"#d8b58a",bottom:"#3e5158",sunDir:[.42,.2,-.68],sunColor:"#ffd2a0",sunGlow:.78,sunPow:11,cloudColor:"#7f99a2",cloudDark:"#2a3f4a",cloudWarm:"#e6c39a",cloudAmt:.62,cloudScale:1.3,stars:.3,horizonBand:.4}},mist:[{count:10,x:[-12,12],y:[.6,4.2],z:[-22,2],size:[20,34],color:"#bfd6dc",opacity:.11,seed:57}],motes:[{count:90,center:[14,16,-14],area:{x:[-18,18],y:[-12,20],z:[-16,14]},color:12576498,size:.22,opacity:.8,speed:.45,rise:.2,seed:67},{count:34,center:[14,3,-13],area:{x:[-10,10],y:[-1,4],z:[-8,8]},color:16761466,size:.24,opacity:.8,speed:.4,rise:.18,seed:71}]},{id:"backhill",index:3,zone:"backhill",kicker:"机位 03 / 03 · 后山",title:"后山 · 三界门",sub:"三界门径并立在山坳里，风从三道门里各走各的。",camera:{pos:[2.5,8,-20.5],target:[-.3,5.8,-45],fov:52},portrait:{pos:[2.2,8.6,-15.5],target:[-.2,6.6,-45],fov:77},lightFocus:[0,6,-42],env:{exposure:1.08,fogColor:"#8ea9ac",fogDensity:.0072,background:"#22383d",sunColor:"#bcd6e0",sunIntensity:1.8,sunOff:[-34,34,18],hemiSky:"#8fc0cc",hemiGround:"#24343a",hemiIntensity:1.12,sky:{top:"#071824",mid:"#1d3d4a",horizon:"#c79b6c",bottom:"#22383d",sunDir:[-.45,.16,-.62],sunColor:"#ffd0a0",sunGlow:.9,sunPow:10,cloudColor:"#6d8f98",cloudDark:"#1f333b",cloudWarm:"#e8b98a",cloudAmt:.55,cloudScale:1.3,stars:.45,horizonBand:.34}},mist:[{count:10,x:[-18,18],y:[-1.5,4],z:[-66,-40],size:[22,38],color:"#b8d8dc",opacity:.14,seed:81},{count:6,x:[-12,12],y:[2,5],z:[-43,-30],size:[16,28],color:"#cfe2de",opacity:.09,seed:83}],motes:[{count:52,center:[0,5,-41],area:{x:[-14,14],y:[-4,7],z:[-8,4]},color:10479836,size:.2,opacity:.8,speed:.4,rise:.16,seed:87},{count:42,center:[0,12,-56],area:{x:[-10,10],y:[-6,12],z:[-10,6]},color:16763274,size:.22,opacity:.85,speed:.4,rise:.18,seed:89}]}];function Wi(n){return gs.find(t=>t.id===n)||null}function Z_({world:n,renderer:t,scene:e}){let i=n.ctx&&n.ctx.sky?n.ctx.sky.u:null,s={};if(i){for(let r of Bh){let o=i[Hh[r]];o&&(o.value&&o.value.isColor?s[r]=o.value.clone():s[r]=o.value)}s.sunDir=i.uSunDir?i.uSunDir.value.clone():null}return{exposure:t.toneMappingExposure,fogColor:e.fog?e.fog.color.clone():new rt("#000000"),fogDensity:e.fog?e.fog.density:0,background:e.background&&e.background.isColor?e.background.clone():new rt("#000000"),sunColor:n.env.sun.color.clone(),sunIntensity:n.env.sun.intensity,sunOff:n.env.sunOff.clone(),hemiSky:n.env.hemi.color.clone(),hemiGround:n.env.hemi.groundColor.clone(),hemiIntensity:n.env.hemi.intensity,sky:s}}function J_(n,{world:t,renderer:e,scene:i}){e.toneMappingExposure=n.exposure,i.fog&&(i.fog.color.copy(n.fogColor),i.fog.density=n.fogDensity),i.background&&i.background.isColor&&i.background.copy(n.background),t.env.sun.color.copy(n.sunColor),t.env.sun.intensity=n.sunIntensity,t.env.sunOff.copy(n.sunOff),t.env.hemi.color.copy(n.hemiSky),t.env.hemi.groundColor.copy(n.hemiGround),t.env.hemi.intensity=n.hemiIntensity;let s=t.ctx&&t.ctx.sky?t.ctx.sky.u:null;if(s){for(let r of Bh){let o=s[Hh[r]];!o||n.sky[r]===void 0||(o.value&&o.value.isColor?o.value.copy(n.sky[r]):o.value=n.sky[r])}s.uSunDir&&n.sky.sunDir&&s.uSunDir.value.copy(n.sky.sunDir)}}function j_(n,t){let e={};for(let i of gs){let s=new ie;s.name=`yj-shot-fx-${i.id}`,s.visible=!1,t.add(s);for(let r of i.mist||[])hl(n.ctx,s,r);for(let r of i.motes||[])Co(n.ctx,s,r);e[i.id]=s}return e}function Vh(n){let{world:t,renderer:e,scene:i}=n,s=Z_(n),r=j_(t,i);function o(c){let d=Wi(c);if(!d)return!1;let h=d.env;e.toneMappingExposure=h.exposure,i.fog&&(i.fog.color.set(h.fogColor),i.fog.density=h.fogDensity),i.background&&i.background.isColor&&i.background.set(h.background),t.env.sun.color.set(h.sunColor),t.env.sun.intensity=h.sunIntensity,t.env.sunOff.set(h.sunOff[0],h.sunOff[1],h.sunOff[2]),t.env.hemi.color.set(h.hemiSky),t.env.hemi.groundColor.set(h.hemiGround),t.env.hemi.intensity=h.hemiIntensity;let u=t.ctx&&t.ctx.sky?t.ctx.sky.u:null;if(u){for(let p of Bh){let g=u[Hh[p]];!g||h.sky[p]===void 0||(g.value&&g.value.isColor?g.value.set(h.sky[p]):g.value=h.sky[p])}u.uSunDir&&h.sky.sunDir&&u.uSunDir.value.set(h.sky.sunDir[0],h.sky.sunDir[1],h.sky.sunDir[2]).normalize()}for(let p of Object.keys(r))r[p].visible=p===c;return!0}function a(){J_(s,n);for(let c of Object.keys(r))r[c].visible=!1}function l(c,d){if(!c||!t.env||!t.env.sun)return;let h=c.lightFocus||c.camera.target;t.env.sun.position.set(t.env.sunOff.x+h[0],t.env.sunOff.y+h[1]*.35,t.env.sunOff.z+h[2]),t.env.sun.target.position.set(h[0],h[1],h[2]),t.env.sun.target.updateMatrixWorld()}return{base:s,groups:r,apply:o,restore:a,setFocus:l}}var Wh="lingxu.yujian.v1",Gp=[{id:"gate_arch",label:"山门牌坊",zone:"gate"},{id:"gate_steps",label:"石阶云海",zone:"gate"},{id:"giant_sword",label:"剑冢巨剑",zone:"sword"},{id:"sword_array",label:"剑阵石台",zone:"sword"},{id:"three_gates",label:"三界门",zone:"backhill"},{id:"heart_tower",label:"心渊塔",zone:"backhill"}],Wp=Hi.map(n=>({id:n.insightId,label:n.insightLabel,zone:n.zone,lingshi:n.lingshi})),pb=Object.fromEntries([...Gp,...Wp].map(n=>[n.id,n.label]));var Gh=new Set(["__proto__","constructor","prototype"]),Br=n=>!!n&&typeof n=="object"&&!Array.isArray(n);function Xp(){try{return globalThis.localStorage||null}catch{return null}}function qs(n){let t={v:1,seen:{},cgShown:!1,routes:[],best:{},landing:null,claimed:"",claimedSeen:{},duelSeen:{},trips:0};if(!Br(n))return t;if(Br(n.seen))for(let[e,i]of Object.entries(n.seen))!Gh.has(e)&&i&&(t.seen[e]=!0);if(Br(n.duelSeen))for(let[e,i]of Object.entries(n.duelSeen))!Gh.has(e)&&i&&(t.duelSeen[e]=!0);if(t.cgShown=!!n.cgShown,Array.isArray(n.routes)&&(t.routes=[...new Set(n.routes.filter(e=>typeof e=="string"&&e))].slice(0,8)),Br(n.best)&&(t.best={...n.best}),Br(n.landing)&&(t.landing={id:String(n.landing.id||""),at:Math.max(0,Number(n.landing.at)||0),seen:Array.isArray(n.landing.seen)?n.landing.seen.filter(e=>typeof e=="string"):[],routes:Array.isArray(n.landing.routes)?n.landing.routes.filter(e=>typeof e=="string"):[],broken:Math.max(0,Math.round(Number(n.landing.broken)||0)),duel:Array.isArray(n.landing.duel)?n.landing.duel.filter(e=>typeof e=="string"):[]}),t.claimed=typeof n.claimed=="string"?n.claimed:"",Br(n.claimedSeen))for(let[e,i]of Object.entries(n.claimedSeen))!Gh.has(e)&&i&&(t.claimedSeen[e]=!0);return t.trips=Math.max(0,Math.round(Number(n.trips)||0)),t}function qp(n=Xp()){if(!n||typeof n.getItem!="function")return qs(null);try{return qs(JSON.parse(n.getItem(Wh)||"null"))}catch{return qs(null)}}function Yp(n,t=Xp()){if(!t||typeof t.setItem!="function")return!1;try{return t.setItem(Wh,JSON.stringify(qs(n))),!0}catch{return!1}}function Q_(n){let t=qs(n);return Gp.filter(e=>t.seen[e.id]).map(e=>e.id)}function tM(n){let t=qs(n);return Wp.filter(e=>t.duelSeen[e.id]).map(e=>e.id)}function Kp(n,t={}){let e=qs(n),i=Math.max(0,Number(t.now)||Date.now()),s=String(t.id||`yj-${i.toString(36)}-${Math.floor(Math.random()*1e6).toString(36)}`);return e.landing={id:s,at:i,seen:Q_(e),routes:(Array.isArray(t.routes)?t.routes:e.routes).filter(r=>typeof r=="string").slice(0,8),broken:Math.max(0,Math.round(Number(t.broken)||0)),duel:tM(e)},e.trips=(e.trips||0)+1,e.cgShown=!0,e}function Xh(n){let t=String(n||"").trim();if(!/(^|\/)scenes\.html(?:[?#]|$)/.test(t))return"./scenes.html?scene=map&yujian=return";let e=t.indexOf("#"),i=e>=0?t.slice(e):"",s=e>=0?t.slice(0,e):t,r=s.indexOf("?"),o=r>=0?s.slice(0,r):s,a=r>=0?s.slice(r+1):"",l=new URLSearchParams(a);return l.set("yujian","return"),!l.get("scene")&&!l.get("panel")&&l.set("scene","map"),`${o}?${l.toString()}${i}`}var $p=performance.now();var wt=n=>document.getElementById(n),_n=(n,t,e)=>n<t?t:n>e?e:n,yi=n=>String(n??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),x0={nine:{key:"1",name:"九剑",cd:0,cost:0,gain:8},slash:{key:"2",name:"斩空诀",cd:1.5,cost:0},rain:{key:"3",name:"七十二剑",cd:6,cost:0},seal:{key:"4",name:"翻天印",cd:7,cost:0},allsword:{key:"5",name:"万剑归一",cd:10,cost:100}},zo=["nine","slash","rain","seal","allsword"],Bt=qp();function Tn(){try{Bt.best={...Bt.best,seen:Object.keys(Bt.seen).filter(n=>Bt.seen[n]).length,broken:li.broken,lastZone:Ot.zone},Yp(Bt)}catch{}}var oi=new URLSearchParams(location.search),Rl=wt("stage"),v0=(()=>{try{return window.matchMedia("(pointer: coarse)").matches}catch{return!1}})(),bl=window.innerWidth<=760||v0,sM=!oi.has("noshadow"),we,ai,Ut,Dt,Rt,xs,gt,Lo=!1,rM=!1,wl=0,qh=dd(),Yh={terrain:"铺开山门地形",env:"点亮云海天光",gate:"立起山门牌坊",sword:"铸就剑冢万剑",backhill:"推开三界门",grass:"铺开山间草木",batch:"合拢山石画幅",points:"点亮六处见闻"},El=null;async function oM(){let n=zr(),t=wt("loading"),e=n.lite||!!t?.classList.contains("lite"),i=ph({root:t,lite:e,bar:wt("ld-bar"),pct:wt("ld-pct"),phaseEl:wt("ld-phase"),tipEl:wt("ld-tip")});if(El=i,i.register("module","载入御剑云游卷册",1),i.complete("module"),!e){i.register("keyart","展开御剑云游主视觉",1);let s=wt("ld-img"),r=()=>i.complete("keyart");!s||s.complete?r():(s.addEventListener("load",r,{once:!0}),s.addEventListener("error",r,{once:!0}))}i.register("renderer","唤醒御剑灵台",1);for(let s of Object.keys(Yh))i.register(`world:${s}`,Yh[s],1);i.register("first-frame","落下第一帧云海",1);try{we=new Na({canvas:Rl,antialias:!bl&&!qh.lowQ,alpha:!1,powerPreference:"high-performance"}),we.outputColorSpace=Ue,we.toneMapping=Qu,we.toneMappingExposure=1.03,Lo=sM&&!bl&&!qh.lowQ,we.shadowMap.enabled=Lo,we.shadowMap.type=Ju,we.shadowMap.autoUpdate=!1,we.shadowMap.needsUpdate=!0,we.setPixelRatio(Math.min(window.devicePixelRatio||1,qh.lowQ?.7:1.5)),we.setSize(window.innerWidth,window.innerHeight,!1),i.complete("renderer"),ai=new Pr,Ut=new un(60,window.innerWidth/Math.max(1,window.innerHeight),.1,520),Ut.rotation.order="YXZ",ai.add(Ut),Dt=await Ip({renderer:we,scene:ai,camera:Ut,mobile:bl,shadow:Lo,onStage:({phase:s,status:r})=>{if(!Yh[s])return;let o=`world:${s}`;r==="start"?i.start(o):i.complete(o)}}),we.toneMappingExposure=Dt.env.expo*1.1,Rt=new gl(ai),xs=new pl(ai),gt=new yl,rM=!0,UM()}catch(s){console.error("[yujian] 初始化失败",s);let r=wt("loading");r&&(r.classList.add("error"),r.classList.remove("done"),r.innerHTML=`<div class="ld-error-msg">御剑云游无法呈现：${yi(s&&s.message||s)}</div><div class="ld-links"><a href="./scenes.html?scene=map">回舆图</a><a href="./index.html">回标题</a></div>`),i&&(i.state.error=String(s&&s.message||s),window.__lxLoading=i.state)}}var V={pos:new P(0,4,48),yaw:0,pitch:-.06,roll:0,speed:0,vy:0,sprint:!1,energy:100,turn:0,firstPerson:!1},_i={nine:0,slash:0,rain:0,seal:0,allsword:0},li={broken:0,craters:0},jh=null,xi=0,Do=0,Zp=60,Qh=60;var td=0,Po=0,Kh=0,Cl=60,Jp=new P(9999,0,0),Xe="gate",Pl=!1,zn=!1,Kr=null,Xr=!1,vs=null,aM=null,et={active:!1,state:null,def:null,finished:!1,firstWin:!1,note:"",noteUntil:0,viewSig:""},jp=0,Qp=0,vn=0,$i=!1;var ri=null,he=null,$r=!1,Qs=0,Nn=!1,_0=0,Sl=1,ed=60,$s=0,M0=0,b0=60,lM=720,w0=new P,E0=new P,$h=new P,Zh=new P,It={active:!1,phase:"",t:0,from:new P,to:new P,navigated:!1},Ys=new P,qi=new P,Je=new Set,rn={fwd:!1,left:!1,right:!1,up:!1,down:!1,sprint:!1},Hr=[],qr=[],Ot={ready:!1,zone:"gate",pos:[0,0,0],yaw:0,pitch:0,speed:0,energy:100,sprinting:!1,firstPerson:!1,cooldowns:{..._i},destroyed:0,broken:0,breakablesTotal:0,breakablesAlive:0,seen:{},seenCount:0,cgShown:!!Bt.cgShown,cgPhase:"",fps:60,loadMs:0,buildMs:0,landingDist:0,journalOpen:!1,paused:!1,shadow:Lo,lastImpact:null,duelActive:!1,duelId:"",duelRound:0,duelHits:0,duelOutcome:null,duelWins:[],shot:"",shotAuto:!1,shotClean:!1},cM=wt("loading"),t0=wt("zone-pill"),e0=wt("hud-seen"),n0=wt("hud-broken"),i0=wt("hud-fps"),s0=wt("energy-fill"),uM=wt("energy-num"),Zs=wt("prompt"),xl=wt("toast"),Jh=wt("card"),hM=wt("card-title"),dM=wt("card-text"),nd=wt("journal"),r0=wt("j-list"),fM=wt("j-prog"),Nl=wt("cg"),ud=wt("cg-fade"),pM=wt("cg-img"),wb=wt("skillbar"),o0=wt("audio-txt"),Ze=wt("duel"),a0=wt("duel-zone"),vl=wt("duel-round"),l0=wt("duel-name"),c0=wt("duel-foe"),u0=wt("duel-ring"),_l=wt("duel-cue"),Ml=wt("duel-line"),Ks=wt("duel-pips"),Vr=wt("duel-keys"),Gr=wt("duel-result"),h0=wt("duel-res-title"),d0=wt("duel-res-text"),f0=wt("duel-res-reward"),Wr=wt("duel-actions"),id=wt("duel-retry"),mM=wt("duel-exit"),Tl=wt("shot-ui"),sd={};function gM(){let n=wt("skills");if(n){n.innerHTML=zo.map(t=>{let e=x0[t];return`<button class="sk" type="button" data-skill="${t}" aria-label="${e.name}"><span class="sk-key">${e.key}</span><span class="sk-name">${e.name}</span><span class="sk-cd" aria-hidden="true"></span></button>`}).join(""),sd={};for(let t of n.querySelectorAll(".sk"))sd[t.dataset.skill]=t,t.addEventListener("click",e=>{e.preventDefault(),!et.active&&(gt&&gt.enable(),Yi(t.dataset.skill))})}}function hd(n){return Ch.find(t=>t.id===n)||Ch[0]}function Yn(n=!1){let t=Ws.reduce((s,r)=>s+(Bt.seen[r.id]?1:0),0);(n||e0.textContent!==`${t}/6`)&&(e0.textContent=`${t}/6`),(n||n0.textContent!==String(li.broken))&&(n0.textContent=String(li.broken));let e=hd(Xe);t0.textContent=`${e.ch} · ${e.name}`,t0.dataset.zone=Xe;let i=`${_n(V.energy,0,100).toFixed(0)}%`;s0.style.width=i,uM.textContent=String(Math.round(V.energy)),s0.classList.toggle("full",V.energy>=99.5);for(let s of zo){let r=sd[s];if(!r)continue;let o=_i[s]||0,a=o>.05?(o>=1,o.toFixed(1)):"",l=r.querySelector(".sk-cd");l&&l.textContent!==a&&(l.textContent=a),r.classList.toggle("cooling",o>.05),r.classList.toggle("need",s==="allsword"&&V.energy<99.5)}i0&&(i0.textContent=td?`${Math.round(td)} fps`:"-- fps"),nd.classList.toggle("show",zn),Ot.journalOpen=zn,Ot.paused=Pl}function zl(){if(!r0)return;let n=Ws.reduce((s,r)=>s+(Bt.seen[r.id]?1:0),0),t=Hi.reduce((s,r)=>s+(Bt.duelSeen&&Bt.duelSeen[r.insightId]?1:0),0);fM.textContent=`已得 ${n} / ${Ws.length} · 斗法 ${t} / ${Hi.length}`;let e=Ws.map(s=>{let r=!!Bt.seen[s.id];return`<div class="j-item ${r?"got":""}">
      <div class="j-mark">${r?"见":"隐"}</div>
      <div class="j-body"><div class="j-label">${yi(s.label)}</div><div class="j-text">${r?yi(s.text):"尚在云山之中，未曾见到。"}</div></div>
    </div>`}).join(""),i=Hi.map(s=>{let r=!!(Bt.duelSeen&&Bt.duelSeen[s.insightId]);return`<div class="j-item j-duel ${r?"got":""}">
      <div class="j-mark">${r?"胜":"剑"}</div>
      <div class="j-body"><div class="j-label">${yi(s.insightLabel)} · ${yi(s.name)}</div><div class="j-text">${r?yi(s.insightText):`在${yi(hd(s.zone).name)}寻见${yi(s.name)}，三剑全中可得此录。`}</div></div>
    </div>`}).join("");r0.innerHTML=`${e}<div class="j-sub">斗法见闻 · 三区各一</div>${i}`}function js(n=null){return zn=n===null?!zn:!!n,zn&&(zl(),gt&&gt.enable(),gt&&gt.insight()),Yn(!0),zn}function Fl(n,t=1600){xl&&(xl.textContent=n,xl.classList.add("show"),clearTimeout(Qp),Qp=setTimeout(()=>xl.classList.remove("show"),t))}function S0(n,t){Jh&&(hM.textContent=n,dM.textContent=t,Jh.classList.add("show"),clearTimeout(jp),jp=setTimeout(()=>Jh.classList.remove("show"),2800))}function vi(n,t,e="E"){if(aM=t||null,!n){Zs.classList.remove("show"),Zs.textContent="";return}let i=String(e).length>1?" wide":"";Zs.innerHTML=`<span class="p-key${i}">${yi(e)}</span><span>${yi(n)}</span>`,Zs.classList.add("show")}function dd(){let n={};try{n=JSON.parse(localStorage.getItem("lingxu.settings.v1")||"{}")||{}}catch{}let t=!1;try{t=typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{}let e=!!(n.reduceMotion||t||oi.get("reduce")==="1"),i=n.quality==="low"||oi.get("low")==="1";return{reduceMotion:e,lowQ:i,reduced:e||i}}function Il(){return Dt&&Dt.duels?Dt.duels:[]}function T0(n){return Il().find(t=>t.duel===n)||null}function No(n){return Hi.find(t=>t.id===n||t.zone===n||t.insightId===n)||null}function Fo(n=!1){if(!Ze)return;if(!et.active||!et.state||!et.def){Ze.classList.contains("show")&&Ze.classList.remove("show","prep","window","result","win","lose","hit","reduced");return}let t=et.state,e=et.def,i=Ah(t),s=!!(t.reduceMotion||t.lowQ),r=!!(et.note&&performance.now()<et.noteUntil),o=[i.phase,i.round,i.hits,i.misses,i.outcome,s,et.firstWin,i.attempts,r].join("|"),a=n||o!==et.viewSig;if(et.viewSig=o,Ze.classList.add("show"),Ze.classList.toggle("reduced",s),Ze.classList.toggle("prep",i.phase==="prep"),Ze.classList.toggle("window",i.phase==="window"),Ze.classList.toggle("result",i.phase==="result"),Ze.classList.toggle("win",i.outcome==="win"),Ze.classList.toggle("lose",i.outcome==="lose"),Ze.classList.toggle("hit",t.hitFlash>.02),Ze.dataset.phase=i.phase,Ze.dataset.zone=e.zone,Ze.dataset.reduced=s?"1":"0",u0&&u0.style.setProperty("--p",(i.phase==="prep"?i.progress:1).toFixed(3)),!a)return;let l=hd(e.zone);if(a0&&(a0.textContent=`${l.ch} · ${l.name}`),l0&&(l0.textContent=e.name),c0&&(c0.textContent=`对 · ${e.foe}`),Ks&&(!Ks.children.length||n)&&(Ks.innerHTML=Array.from({length:3},(c,d)=>`<span class="duel-pip" data-i="${d}"></span>`).join("")),i.phase==="result"?(vl&&(vl.textContent=i.outcome==="win"?"胜":"未中"),_l&&(_l.textContent=i.outcome==="win"?"三剑全中":`三剑中 ${i.hits} 剑`),Ml&&(Ml.textContent=i.outcome==="win"?e.insightText:`${e.foe}退开一线。${e.lines.miss}`),Vr&&(Vr.hidden=!0),Gr&&(Gr.hidden=!1),Wr&&(Wr.hidden=!1),h0&&(h0.textContent=i.outcome==="win"?et.firstWin?"胜 · 斗法见闻已录":"胜 · 再战已无新赏":"未中 · 可再战"),d0&&(d0.textContent=i.outcome==="win"?e.insightText:`这一场三剑只中 ${i.hits} 剑。${e.foe}不追，原地等你再出剑。`),f0&&(f0.textContent=i.outcome==="win"?et.firstWin?`见闻「${e.insightLabel}」+1 · 灵石 +${e.lingshi}`:`见闻「${e.insightLabel}」已在册 · 本次不计新赏`:"未损见闻、未扣灵石 · 可原地重试"),id&&(id.textContent=i.outcome==="win"?"再战（不计新赏）":"再战一场")):(vl&&(vl.textContent=`第 ${i.round} / ${3} 剑`),_l&&(_l.textContent=i.inWindow?"破绽 · 出剑！":"凝势 · 看准破绽"),Ml&&(Ml.textContent=i.inWindow?"按 空格 / 左键 · 命中这一剑":r?et.note:e.lines.prep),Vr&&(Vr.hidden=!1),Gr&&(Gr.hidden=!0),Wr&&(Wr.hidden=!0)),Ks)for(let c of Ks.querySelectorAll(".duel-pip")){let d=Number(c.dataset.i);c.classList.toggle("hit",!!t.hitRounds[d]),c.classList.toggle("miss",t.roundResults[d]==="miss"),c.classList.toggle("current",i.phase!=="result"&&d===t.round)}}function Ol(n,t=!1){if(!n||!$i||It.active||zn||et.active&&!t)return!1;if(et.active&&t)return kl();let e=dd();et.active=!0,et.def=n,et.state=Th(n,{reduceMotion:e.reduceMotion,lowQ:e.lowQ}),et.finished=!1,et.firstWin=!1,et.note="",et.noteUntil=0,et.viewSig="",Je.clear();for(let i of Object.keys(rn))rn[i]=!1;return document.querySelectorAll("#touch-pad .on").forEach(i=>i.classList.remove("on")),Ee.active=!1,Ee.id=-1,Kr=null,vs=null,Xr=!1,vi(null),document.body.classList.add("duel-on"),Ks&&(Ks.innerHTML=Array.from({length:3},(i,s)=>`<span class="duel-pip" data-i="${s}"></span>`).join("")),Gr&&(Gr.hidden=!0),Wr&&(Wr.hidden=!0),Vr&&(Vr.hidden=!1),Fo(!0),gt&&gt.enable(),gt&&gt.chime(),Sn(),!0}function kl(){return!et.active||!et.state||!et.def?!1:(et.state=Rp(et.state),et.finished=!1,et.firstWin=!1,et.note="",et.noteUntil=0,et.viewSig="",Ze&&Ze.classList.remove("win","lose","hit"),Fo(!0),gt&&gt.enable(),gt&&gt.seal(),Sn(),!0)}function Zr(n=!0){if(!et.active)return!1;let t=et.def,e=et.finished&&et.state&&et.state.outcome==="win";return et.active=!1,et.state=null,et.def=null,et.finished=!1,et.firstWin=!1,et.note="",et.viewSig="",document.body.classList.remove("duel-on"),Ze&&Ze.classList.remove("show","prep","window","result","win","lose","hit","reduced"),e&&t&&n&&S0(t.insightLabel,t.insightText),Ll(),Yn(!0),Sn(),!0}function yM(){let n=et.state,t=et.def;if(!n||!t)return;et.finished=!0;let e=!!(n.reduceMotion||n.lowQ);if(n.outcome==="win"){let i=!(Bt.duelSeen&&Bt.duelSeen[t.insightId]);if(et.firstWin=i,Bt.duelSeen||(Bt.duelSeen={}),i&&(Bt.duelSeen[t.insightId]=!0),Tn(),gt&&gt.enable(),gt&&(i?gt.pickup():gt.chime()),!e&&Dt){let s=T0(t.id);if(s){let r=Dt.terrain.heightAt(s.pos.x,s.pos.z);Rt.ring(s.pos.x,r+.25,s.pos.z,{r0:1,r1:11,dur:.7,alpha:.75,color:16769704}),Rt.flash(s.pos.x,r+2.4,s.pos.z,{size:12,dur:.3,alpha:.65,color:16773328}),Rt.burst(s.pos.x,r+1.6,s.pos.z,{count:18,speed:10,up:8,size:3.6,color:[1,.87,.6],life:.8})}}zl(),Yn(!0)}else gt&&gt.enable(),gt&&gt.boom(.25);Fo(!0),Sn()}function A0(n){if(!et.active||!et.state)return;let t=et.state.done;Ap(et.state,n*1e3),!t&&et.state.done&&!et.finished&&yM(),Fo(!1)}function fd(){if(!et.active||!et.state||!et.def)return!1;let n=et.state,t=et.def;if(n.phase==="result")return n.outcome==="lose"?kl():Zr();gt&&gt.enable();let e=Tp(n),i=!!(n.reduceMotion||n.lowQ);if(e.ok){if(gt&&(i?gt.clink():gt.slash()),et.note="",!i&&Dt){let s=T0(t.id);if(s){let r=Dt.terrain.heightAt(s.pos.x,s.pos.z);Rt.ring(s.pos.x,r+.2,s.pos.z,{r0:.5,r1:4.6,dur:.36,alpha:.7,color:t.color}),Rt.flash(s.pos.x,s.pos.y-.5,s.pos.z,{size:6,dur:.2,alpha:.7,color:16773588}),Rt.burst(s.pos.x,s.pos.y-.4,s.pos.z,{count:7,speed:7,up:5,size:3.2,color:[1,.88,.68],life:.45}),vn=Math.max(vn,.22)}}}else gt&&gt.clink(),et.note=t.lines.miss,et.noteUntil=performance.now()+900;return Fo(!0),Sn(),e.ok}function Dl(n){V.pos.set(n.x,n.y,n.z),V.yaw=n.yaw||0,V.pitch=n.pitch==null?-.06:n.pitch,V.speed=0,V.vy=0,V.roll=0,V.turn=0}function rd(n,t){let e=V.pos,i=Math.cos(V.pitch),s=Math.sin(V.pitch),r=Math.sin(V.yaw),o=-Math.cos(V.yaw),a=new P(r*i,s,o*i),l=new P(e.x,e.y+1.35,e.z);if(V.firstPerson)n.set(e.x+r*.35,e.y+1.42,e.z+o*.35),t.copy(n).add(a);else{let d=Math.cos(V.yaw),h=Math.sin(V.yaw);n.set(l.x-a.x*8+d*1.7,l.y-a.y*8+1.15,l.z-a.z*8+h*1.7);let u=Dt.terrain.heightAt(n.x,n.z)+1.4;n.y<u&&(n.y=u),t.set(l.x+a.x*5+d*.35,l.y+a.y*5,l.z+a.z*5+h*.35)}}function Js(){rd(Ys,qi),Ut.position.copy(Ys),Ut.lookAt(qi),Ut.updateMatrixWorld()}function R0(n){return(window.innerWidth<=760||window.innerHeight>window.innerWidth*1.15)&&n.portrait?n.portrait:n.camera}function od(n){if(!Tl||(Tl.querySelectorAll("[data-shot]").length&&Tl.querySelectorAll("[data-shot]").forEach(s=>{let r=!!n&&s.dataset.shot===n.id;s.classList.toggle("on",r),s.setAttribute("aria-pressed",r?"true":"false")}),!n))return;let t=wt("shot-kicker"),e=wt("shot-title"),i=wt("shot-sub");t&&(t.textContent=n.kicker),e&&(e.textContent=n.title),i&&(i.textContent=n.sub)}function C0(n=2300){clearTimeout(Qs),Qs=setTimeout(()=>{he&&$r&&fn()},n)}function Ki(n,t={}){if(!Dt||!we)return!1;let e=Wi(n);if(!e||It.active&&!t.force)return!1;if(zn&&js(!1),he===n&&!t.force)return od(e),!0;let i=performance.now();return w0.copy(Ut.position),E0.copy(qi),ed=Ut.fov,he=n,_0=i,Sl=t.instant?1:0,$r=!!t.auto,Nn=t.clean!=null?!!t.clean:oi.get("ui")==="0"||oi.get("clean")==="1",$s=0,Je.clear(),Ee.active=!1,Ee.id=-1,ri||(ri=Vh({world:Dt,renderer:we,scene:ai})),ri&&ri.apply(n),document.body.dataset.shot=n,document.body.classList.add("shot-on"),document.body.classList.toggle("shot-clean",Nn),od(e),vi(null),clearTimeout(Qs),Qs=0,$r&&!t.hold&&C0(t.duration||2300),we.shadowMap&&(we.shadowMap.needsUpdate=!0),t.instant&&(ri&&ri.setFocus(e,0),Ul(0)),Sn(),!0}function fn(n={}){if(!he)return!1;clearTimeout(Qs),Qs=0;let t=performance.now(),e=Ut.fov;return he=null,$r=!1,Nn=!1,ri&&ri.restore(),document.body.classList.remove("shot-on","shot-clean"),delete document.body.dataset.shot,od(null),n.instant?(Ut.fov=b0,Ut.updateProjectionMatrix(),$s=0):($s=e,M0=t),we&&we.shadowMap&&(we.shadowMap.needsUpdate=!0),Sn(),!0}function p0(n){if(!he)return!1;let t=Math.max(0,gs.findIndex(i=>i.id===he)),e=gs[(t+n+gs.length)%gs.length];return Ki(e.id,{force:!0,instant:!1,clean:Nn})}function P0(){if(he)return fn();let n=Wi(Xe)?Xe:"gate";return Ki(n,{instant:!1})}function Bl(){return Dt?Dt.points:[]}function pd(n){return!n||Bt.seen[n.id]?!1:(Bt.seen[n.id]=!0,n.root.visible=!1,Tn(),gt&&gt.pickup(),S0(n.label,n.text||""),Yn(!0),vi(null),!0)}function md(n=!1){if(It.active||!$i||!n&&It.phase)return;he&&fn({instant:!0}),It.active=!0,It.phase="dive",It.t=0,It.navigated=!1;let t=Un.x,e=Un.z-4.5;It.from.copy(V.pos),It.to.set(t,3.6,e),It.from.distanceTo(It.to)>70&&It.from.set(t,24,e+26),V.yaw=0,V.pitch=-.5,V.speed=0,V.vy=0,zn=!1,vi(null),gt&&gt.enable(),gt&&gt.land(),Bt.routes.includes("backhill")||Bt.routes.push("backhill"),Bt=Kp(Bt,{routes:Bt.routes,broken:li.broken}),Tn(),Ot.cgShown=!0}function ad(){let n="";try{n=sessionStorage.getItem("lingxu.yujian.return")||""}catch{}if(n&&/(^|\/)scenes\.html(?:[?#]|$)/.test(n))return Xh(n);let t=oi.get("from")||"";return t==="scenes"||t==="realm"||t==="more"?Xh("./scenes.html?scene=map"):"./scenes.html?scene=map&yujian=return"}function m0(){It.navigated||(It.navigated=!0,Tn(),window.location.href="./shijing.html?from=yujian")}function _s(){It.navigated||(It.navigated=!0,Tn(),window.location.href=ad())}function I0(n){if(It.active){if(It.t+=n,It.phase==="dive"){let t=Math.min(1,It.t/.8),e=t*t*(3-2*t);V.pos.lerpVectors(It.from,It.to,e),V.pitch=-.5-.35*e,V.yaw=0,t>=1&&(It.phase="fade",It.t=0,ud.classList.add("show"),Ot.cgPhase="fade");return}if(It.phase==="fade"){It.t>=.4&&(It.phase="show",It.t=0,Bt.cgShown=!0,Tn(),Nl.classList.add("show"),xM(),Ot.cgPhase="show",Ot.cgShown=!0,gt&&gt.land());return}It.phase==="show"&&It.t>=6&&_s()}}function xM(){let n=document.querySelector(".cg-kicker");n&&(n.textContent="灵墟 · 后山")}var Xi=new P;function vM(){Ut.getWorldDirection(Xi);let n=Ut.position.x,t=Ut.position.y,e=Ut.position.z,i=null,s=2.5;for(let r=0;r<110;r++){let o=s+1.2,a=n+Xi.x*o,l=t+Xi.y*o,c=e+Xi.z*o;if(l<=Dt.terrain.heightAt(a,c)){let d=s,h=o;for(let y=0;y<6;y++){let m=(d+h)/2,f=n+Xi.x*m,_=t+Xi.y*m,v=e+Xi.z*m;_<=Dt.terrain.heightAt(f,v)?h=m:d=m}let u=(d+h)/2,p=_n(n+Xi.x*u,-Mi+4,Mi-4),g=_n(e+Xi.z*u,-bi+4,bi-4);i=new P(p,Dt.terrain.heightAt(p,g),g);break}if(o>110||l<-25)break;s=o}if(!i){let r=D0(V.pos.x+Math.sin(V.yaw)*22,V.pos.z-Math.cos(V.yaw)*22);i=new P(r.x,Dt.terrain.heightAt(r.x,r.z),r.z)}return i}var Mi=160,bi=100;function D0(n,t){return{x:_n(n,-Mi+5,Mi-5),z:_n(t,-bi+5,bi-5)}}function L0(n,t){return((n-We.x)/We.rx)**2+((t-We.z)/We.rz)**2>=1||Dt.terrain.heightAt(n,t)>We.y+.15?null:We.y}function Uo(n,t,e,i){if(!(!n||!n.length)){for(let s of n){let r=s.b,o=r.center,a=Dt.terrain.heightAt(o.x,o.z);s.type==="break"?(Rt.debrisAt(o.x,Math.max(o.y-.4,a+.3),o.z,{count:r.debris&&r.debris.count||12,speed:9,size:r.debris&&r.debris.size||.5,up:8}),Rt.dustAt(o.x,a,o.z,{count:10,size:14,spread:2.4}),Rt.ring(o.x,a+.15,o.z,{r0:.6,r1:5.2,dur:.45,alpha:.6,color:16770752}),gt.breakObj(!1),li.broken++):s.type==="hit"?(Rt.debrisAt(o.x,o.y,o.z,{count:4,speed:5,size:.3,up:5}),gt.clink()):s.type==="shake"?(Rt.debrisAt(t,e+.6,i,{count:6,speed:6,size:.5,up:7}),Rt.dustAt(t,e,i,{count:6,size:15,spread:2.6})):s.type==="crack"&&(Rt.debrisAt(o.x,Math.min(o.y,a+4),o.z,{count:24,speed:11,size:.85,up:10}),Rt.dustAt(o.x,Math.max(a,e),o.z,{count:16,size:22,spread:4}),Rt.flash(o.x,o.y,o.z,{size:14,dur:.4,alpha:.8}),Rt.ring(o.x,Math.max(a,e)+.2,o.z,{r0:1,r1:12,dur:.7,alpha:.7,color:16767136}),gt.breakObj(!0),li.broken++)}Yn(!0)}}function _M(n,t,e){let i=L0(n,t);return i===null?!1:(Rt.ring(n,i+.06,t,{r0:1,r1:4+e*1.5,dur:.9,alpha:.85,color:14218495}),Rt.beam(n,i,i+6+e*.6,t,{w:.9+e*.14,dur:.55,alpha:.85,color:13628159}),Rt.burst(n,i+.4,t,{count:22,speed:8,up:9,size:5,color:[.75,.92,1],life:.9}),Rt.dustAt(n,i+.4,t,{count:8,size:14,color:[.82,.9,.92],spread:2.2}),gt.splash(),!0)}function Yr(n,t,e,i,s={}){let r=_n(n,-Mi+4,Mi-4),o=_n(t,-bi+4,bi-4),a=L0(r,o)!==null,l=Dt.terrain.heightAt(r,o);return Dt.terrain.crater(r,o,e,i,s),Dt.grass.relevel(r,o,e*1.15),li.craters++,jh={x:+r.toFixed(2),z:+o.toFixed(2),y:+l.toFixed(2),r:e,depth:i},!a&&s.debris!==!1&&Rt.debrisAt(r,l+.4,o,{count:s.debrisCount||Math.min(40,Math.round(6+e*1.6)),speed:6+e*.55,size:s.debrisSize||Math.min(1,.36+e*.035),up:5+e*.35}),s.dust!==!1&&Rt.dustAt(r,l,o,{count:s.dustCount||Math.min(22,Math.round(5+e*.8)),size:5+e*.55,spread:1.6+e*.28,color:[.44,.41,.36]}),a&&_M(r,o,e),{x:r,z:o,y:l}}function g0(n,t,e,i){return qr.push({obj:n,t:0,dur:t,update:e,onDone:i}),n}function ld(n){for(let t=qr.length-1;t>=0;t--){let e=qr[t];e.t+=n;let i=Math.min(1,e.t/e.dur);try{e.update&&e.update(i,e)}catch{}if(e.t>=e.dur){try{e.onDone&&e.onDone(e)}catch{}e.obj&&e.obj.parent&&e.obj.parent.remove(e.obj),e.obj&&e.dispose&&e.obj.traverse&&e.obj.traverse(s=>{s.geometry&&s.geometry.dispose()}),qr.splice(t,1)}}}function MM(){let n=document.createElement("canvas");n.width=256,n.height=256;let t=n.getContext("2d");t.fillStyle="#c9a25a",t.fillRect(0,0,256,256),t.strokeStyle="#4a2f14",t.lineWidth=12,t.strokeRect(16,16,224,224),t.fillStyle="#3a220e",t.font='bold 168px "Noto Serif SC", "Songti SC", serif',t.textAlign="center",t.textBaseline="middle",t.fillText("印",128,138);let e=new Vn(n);return e.colorSpace=Ue,e}function bM(){let n=new ie,t=MM(),e=new ke({map:t,color:16777215,roughness:.42,metalness:.55,emissive:6965786,emissiveIntensity:.65}),i=new mt(new Ne(7.2,2.8,7.2),e);n.add(i);let s=new mt(new Ne(3.6,1.8,3.6),e);s.position.y=2.2,n.add(s);let r=new mt(new ue(16,16),new ve({map:U0(),color:16767120,transparent:!0,opacity:.5,blending:ce,depthWrite:!1,side:jt,toneMapped:!1}));return r.rotation.x=-Math.PI/2,r.position.y=-1.55,n.add(r),n}var Io=null;function U0(){if(Io)return Io;let n=document.createElement("canvas");n.width=128,n.height=128;let t=n.getContext("2d"),e=t.createRadialGradient(64,64,10,64,64,64);return e.addColorStop(0,"rgba(255,255,255,0)"),e.addColorStop(.7,"rgba(255,255,255,0.2)"),e.addColorStop(.86,"rgba(255,255,255,0.95)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,128,128),Io=new Vn(n),Io.colorSpace=Ue,Io}function wM(){let n=new ie,t=new ke({color:14676212,roughness:.22,metalness:.88,emissive:7320772,emissiveIntensity:.8}),e=new ke({color:14202488,roughness:.36,metalness:.8,emissive:4862998,emissiveIntensity:.4}),i=new mt(new Ne(2.4,26,.8),t);i.position.y=13,n.add(i);let s=new mt(new tn(1.7,6,4),t);s.position.y=29,s.rotation.y=Math.PI/4,n.add(s);let r=new mt(new Ne(7.4,1.2,1.6),e);r.position.y=-.6,n.add(r);let o=new mt(new be(.5,.6,5,8),new ke({color:2760474,roughness:.8}));o.position.y=-3.8,n.add(o);let a=new mt(new ue(20,20),new ve({map:U0(),color:16769446,transparent:!0,opacity:.45,blending:ce,depthWrite:!1,side:jt,toneMapped:!1}));return a.rotation.x=-Math.PI/2,a.position.y=6,n.add(a),n}function Yi(n){if(!$i||It.active)return!1;let t=x0[n];if(!t||_i[n]>0)return!1;if(t.cost&&V.energy<99.5)return Fl("剑意未满"),!1;gt&&gt.enable(),_i[n]=t.cd,t.cost&&(V.energy=Math.max(0,V.energy-t.cost)),t.gain&&(V.energy=Math.min(100,V.energy+t.gain));let e=vM(),i=Math.sin(V.yaw),s=-Math.cos(V.yaw);if(n==="nine"){_i.nine=0;let r=e,o=Yr(r.x,r.z,2.6,1.2,{tint:"gold",debrisCount:5,debrisSize:.34,dustCount:4}),a=Dt.damageAt(r.x,r.y+1,r.z,3.4,2);Uo(a,r.x,r.y,r.z);let l=new P(V.pos.x+i*1.4,V.pos.y+.7,V.pos.z+s*1.4);return Rt.line(l,new P(r.x,r.y+1.1,r.z),{w:.2,h:.2,dur:.16,color:14349567}),Rt.flash(r.x,r.y+1,r.z,{size:4.5,dur:.2,color:15398655}),Rt.ring(r.x,r.y+.15,r.z,{r0:.4,r1:4.2,dur:.34,alpha:.7,color:13626111}),Rt.burst(r.x,r.y+.6,r.z,{count:10,speed:7,size:4,color:[.72,.9,1]}),gt.skill("nine"),!0}if(n==="slash"){let r=e.x-V.pos.x,o=e.z-V.pos.z,a=Math.hypot(r,o);a<6&&(r=i,o=s,a=26),r/=a,o/=a,a=_n(a+6,18,40);let l=V.pos.x+r*2.5,c=V.pos.z+o*2.5,d=l+r*a,h=c+o*a,u=(_,v)=>Dt.terrain.heightAt(_n(_,-Mi+4,Mi-4),_n(v,-bi+4,bi-4)),p=[],g=7;for(let _=0;_<g;_++){let v=(_+.6)/g,x=l+r*a*v,S=c+o*a*v,w=Yr(x,S,1.65,1.55,{tint:"gold",debris:_%2===0,debrisCount:3,debrisSize:.3,dustCount:4}),E=Dt.damageAt(x,w.y+1,S,2.4,3);p.push(...E)}let y=Dt.damageLine(l,c,d,h,2.8,3);Uo([...p,...y],d,u(d,h),h);let m=u(l,c)+1,f=u(d,h)+1.2;Rt.line(new P(l,m,c),new P(d,f,h),{w:.95,h:.95,dur:.36,color:14284543}),Rt.line(new P(l,m+.35,c),new P(d,f+.35,h),{w:.4,h:.4,dur:.28,color:16777215}),Rt.flash((l+d)/2,(m+f)/2+.6,(c+h)/2,{size:8,dur:.26,alpha:.7,color:14218495});for(let _=1;_<5;_++){let v=_/5,x=l+r*a*v,S=c+o*a*v;Rt.burst(x,u(x,S)+.6,S,{count:4,speed:5,up:4,size:3.4,color:[.75,.92,1],life:.5})}return gt.skill("slash"),vn=Math.max(vn,.35),!0}if(n==="rain"){let r=e.x,o=e.z;Rt.ring(r,e.y+.2,o,{r0:1,r1:15,dur:.8,alpha:.35,color:12575999}),gt.skill("rain");for(let a=0;a<12;a++){let l=a/12*Math.PI*2+Math.random()*.5,c=Math.sqrt((a+.5)/12)*13.5,d=D0(r+Math.cos(l)*c,o+Math.sin(l)*c),h=.12+Math.random()*.72;TM(h,()=>{let u=Dt.terrain.heightAt(d.x,d.z);Yr(d.x,d.z,4,2,{tint:"cyan",debrisCount:8,debrisSize:.5,dustCount:6});let p=Dt.damageAt(d.x,u+1,d.z,5,2);Uo(p,d.x,u,d.z),Rt.beam(d.x,u+1,u+32,d.z,{w:.75,dur:.32,alpha:.85,color:14086399}),Rt.rainSword(d.x,u+18,d.z,{dur:.42,alpha:.95,color:14874367}),Rt.flash(d.x,u+1.4,d.z,{size:6,dur:.22,alpha:.8,color:14677247}),Rt.ring(d.x,u+.18,d.z,{r0:.6,r1:6,dur:.45,alpha:.65,color:13626111}),Rt.burst(d.x,u+.8,d.z,{count:8,speed:7,up:5,size:4,color:[.74,.9,1],life:.5}),vn=Math.max(vn,.2)})}return!0}if(n==="seal"){let r=e.x,o=e.z,a=Dt.terrain.heightAt(r,o),l=bM(),c=a+62;return l.position.set(r,c,o),ai.add(l),Rt.ring(r,a+.3,o,{r0:4,r1:14,dur:.55,alpha:.5,color:16765322}),Rt.flash(r,a+3,o,{size:12,dur:.2,alpha:.5,color:16769712}),gt.skill("seal"),g0(l,.55,d=>{l.position.set(r,c+(a+1.5-c)*(d*d),o),l.rotation.y=d*1.6;let h=.8+d*.5;l.scale.setScalar(h)},()=>{EM(r,o)}),!0}if(n==="allsword"){let r=e.x,o=e.z,a=Dt.terrain.heightAt(r,o),l=wM(),c=a+70;return l.position.set(r,c,o),l.rotation.set(-.28,.4,.18),ai.add(l),Rt.ring(r,a+.3,o,{r0:6,r1:22,dur:.6,alpha:.55,color:16767392}),Rt.flash(r,a+8,o,{size:20,dur:.3,alpha:.6,color:16771264}),gt.skill("allsword"),g0(l,.6,d=>{let h=d*d;l.position.set(r,c+(a+10-c)*h,o),l.rotation.y=.4+d*.8},()=>{SM(r,o)}),!0}return!1}function EM(n,t){let e=Dt.terrain.heightAt(n,t);Yr(n,t,11,3.5,{tint:"gold",debrisCount:30,debrisSize:.85,dustCount:22});let i=Dt.damageAt(n,e+1,t,12,5);Uo(i,n,e+1,t),Rt.flash(n,e+4,t,{size:26,dur:.42,alpha:.95,color:16770744}),Rt.ring(n,e+.3,t,{r0:2,r1:20,dur:.75,alpha:.9,color:16766874}),Rt.ring(n,e+.45,t,{r0:1,r1:12,dur:.55,alpha:.7,color:16777215}),Rt.beam(n,e+1,e+18,t,{w:2.2,dur:.42,alpha:.6,color:16769192}),Rt.burst(n,e+1.5,t,{count:28,speed:16,up:10,size:4.2,color:[1,.82,.5],life:.9}),Rt.burst(n,e+1.2,t,{count:12,speed:9,up:5,size:3,color:[1,.95,.8],life:.6}),vn=Math.max(vn,1.8),Tn()}function SM(n,t){let e=Dt.terrain.heightAt(n,t);Yr(n,t,16,5,{tint:"gold",debrisCount:40,debrisSize:1,dustCount:28});let i=Math.sin(V.yaw),s=-Math.cos(V.yaw);for(let o=1;o<=3;o++){let a=n+i*o*5.2,l=t+s*o*5.2;Yr(a,l,6.2-o*.8,3.2-o*.45,{tint:"gold",debris:o<3,debrisCount:12,dustCount:10})}let r=Dt.damageAt(n,e+1,t,18,10);Uo(r,n,e+1,t),Rt.flash(n,e+6,t,{size:38,dur:.5,alpha:1,color:16773328}),Rt.ring(n,e+.35,t,{r0:3,r1:30,dur:.95,alpha:1,color:16767392}),Rt.ring(n,e+.5,t,{r0:2,r1:18,dur:.7,alpha:.8,color:16777215}),Rt.beam(n,e+2,e+44,t,{w:4.2,dur:.55,alpha:.85,color:16772552}),Rt.beam(n,e+2,e+30,t,{w:1.6,dur:.4,alpha:.9,color:16777215}),Rt.burst(n,e+2,t,{count:42,speed:22,up:14,size:4.6,color:[1,.84,.55],life:1.1}),Rt.burst(n,e+1,t,{count:18,speed:12,up:19,size:3.4,color:[1,.97,.86],life:.9}),vn=Math.max(vn,2.6),Tn()}function TM(n,t){Hr.push({t:xi+n,fn:t})}function cd(){for(let n=Hr.length-1;n>=0;n--)if(xi>=Hr[n].t){let t=Hr[n].fn;Hr.splice(n,1);try{t()}catch(e){console.warn("[yujian] scheduled failed",e)}}}function gd(){if(It.active||!$i||et.active)return!1;if(gt&&gt.enable(),Kr)return pd(Kr);if(Xr)return md(),!0;if(vs){let n=No(vs.duel);return Ol(n)}return!1}function N0(){return V.firstPerson=!V.firstPerson,xs.root.visible=!V.firstPerson,Fl(V.firstPerson?"第一人称观景 · V 切回":"第三人称御剑 · V 切第一人称"),Js(),V.firstPerson}function AM(n){if(gt&&gt.enable(),et.active){let e=n.target;if(e&&e.closest&&e.closest("button")||n.pointerType==="mouse"&&n.button!==0)return;n.preventDefault(),fd();return}if(It.active){It.phase==="show"&&_s();return}let t=n.target;if(!(t&&t.closest&&(t.closest("button")||t.closest("a")||t.closest("#journal")||t.closest("#shot-ui")))){if(he){fn({instant:!0});return}if(n.pointerType==="mouse"&&n.button===2){Yi("slash");return}Ee.active=!0,Ee.id=n.pointerId,Ee.x=n.clientX,Ee.y=n.clientY,Ee.moved=0,Ee.startedAt=performance.now(),Ee.button=n.button;try{Rl.setPointerCapture(n.pointerId)}catch{}}}var Ee={active:!1,id:-1,x:0,y:0,moved:0,startedAt:0,button:0};function RM(n){if(et.active||!Ee.active||n.pointerId!==Ee.id)return;let t=n.clientX-Ee.x,e=n.clientY-Ee.y;Ee.x=n.clientX,Ee.y=n.clientY,Ee.moved+=Math.abs(t)+Math.abs(e);let i=n.pointerType==="touch"?.0042:.0026;V.yaw+=t*i,V.pitch=_n(V.pitch-e*i*.82,-.95,.72)}function y0(n){if(et.active){Ee.active=!1,Ee.id=-1;return}if(!Ee.active||n.pointerId!==Ee.id)return;let t=Ee.moved>6,e=performance.now()-Ee.startedAt;if(Ee.active=!1,Ee.id=-1,It.active){It.phase==="show"&&_s();return}!t&&e<450&&n.pointerType==="mouse"&&Ee.button===0&&Yi("nine")}function CM(n){if(et.active){let e=n.code;if(e==="Space"){n.preventDefault(),n.repeat||fd();return}if(e==="Escape"){n.preventDefault(),n.repeat||Zr(!1);return}return}if(It.active){It.phase==="show"&&(n.preventDefault(),_s());return}let t=n.code;if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(t)&&n.preventDefault(),!n.repeat){if(gt&&gt.enable(),he){if(t==="KeyP"||t==="Escape"){n.preventDefault(),fn();return}if(t==="KeyH"){Nn=!Nn,document.body.classList.toggle("shot-clean",Nn),Sn();return}if(t==="ArrowLeft"){p0(-1);return}if(t==="ArrowRight"){p0(1);return}if(t==="Digit1"){Ki("gate",{force:!0,instant:!1,clean:Nn});return}if(t==="Digit2"){Ki("sword",{force:!0,instant:!1,clean:Nn});return}if(t==="Digit3"){Ki("backhill",{force:!0,instant:!1,clean:Nn});return}fn({instant:!0})}if(!(t==="KeyP"&&P0())){if(t==="Space"&&vs&&!Kr&&!Xr){let e=No(vs.duel)||vs.duelDef;if(e&&Ol(e))return}Je.add(t),t==="Digit1"?Yi("nine"):t==="Digit2"?Yi("slash"):t==="Digit3"?Yi("rain"):t==="Digit4"?Yi("seal"):t==="Digit5"?Yi("allsword"):t==="KeyE"?gd():t==="KeyJ"?js():t==="KeyV"?N0():t==="Escape"?zn&&js(!1):t==="KeyR"&&n.shiftKey&&yd()}}}function PM(n){Je.delete(n.code)}function z0(n){if(!$i||It.active)return;if(zn){V.speed*=Math.exp(-6*n),V.turn=0;return}let t=Je.has("KeyW")||Je.has("ArrowUp")||rn.fwd,e=Je.has("KeyS")||Je.has("ArrowDown"),i=Je.has("KeyA")||Je.has("ArrowLeft")||rn.left,s=Je.has("KeyD")||Je.has("ArrowRight")||rn.right,r=Je.has("Space")||rn.up,o=Je.has("KeyC")||rn.down,a=Je.has("ShiftLeft")||Je.has("ShiftRight")||rn.sprint,l=(s?1:0)-(i?1:0);V.turn+=(l-V.turn)*Math.min(1,n*8),V.yaw+=l*1.65*n,V.roll+=(-l*.34-V.roll)*Math.min(1,n*6);let c=a&&V.energy>.5&&!e;V.sprint=c,V.sprint?V.energy=Math.max(0,V.energy-22*n):V.energy=Math.min(100,V.energy+7*n);let d=0;V.sprint?d=38:t?d=21:e&&(d=-7);let h=d-V.speed;V.speed+=h*Math.min(1,n*3.2),Math.abs(V.speed)<.02&&(V.speed=0);let u=(r?11:0)-(o?11:0);V.vy+=(u-V.vy)*Math.min(1,n*5),Math.abs(V.vy)<.02&&(V.vy=0);let p=Math.sin(V.yaw),g=-Math.cos(V.yaw),y=l*.25*Math.max(0,Math.abs(V.speed));V.pos.x+=(p*V.speed+Math.cos(V.yaw)*y)*n,V.pos.z+=(g*V.speed+Math.sin(V.yaw)*y)*n,V.pos.y+=V.vy*n,V.pos.x=_n(V.pos.x,-Mi+5,Mi-5),V.pos.z=_n(V.pos.z,-bi+5,bi-5);let m=Dt.terrain.heightAt(V.pos.x,V.pos.z),f=Math.max(m,We.y)+1.35;V.pos.y<f&&(V.pos.y<f-.6&&Rt.dustAt(V.pos.x,f,V.pos.z,{count:4,size:10}),V.pos.y=f,V.vy<0&&(V.vy=0)),V.pos.y>92&&(V.pos.y=92,V.vy=Math.min(0,V.vy));let _=V.pos.z,v=_>40?"gate":_>-22?"sword":"backhill";v!==Xe&&(Xe=v,Bt.routes.includes(Xe)||(Bt.routes.push(Xe),Tn()),Ot.zone=Xe,Yn(!0))}function F0(n){for(let t of zo)_i[t]>0&&(_i[t]=Math.max(0,_i[t]-n))}function Ll(){if(!$i||It.active||et.active){vi(null),Kr=null,Xr=!1,vs=null;return}let n=null,t=999;for(let a of Bl()){if(Bt.seen[a.id])continue;let l=a.pos.x-V.pos.x,c=a.pos.y-V.pos.y,d=a.pos.z-V.pos.z,h=Math.hypot(l,d);h<6.6&&Math.abs(c)<12&&h<t&&(n=a,t=h)}Kr=n;let e=Un.x-V.pos.x,i=Un.z-V.pos.z,s=Math.hypot(e,i);Ot.landingDist=s,Xr=s<Un.r;let r=null,o=999;for(let a of Il()){let l=a.pos.x-V.pos.x,c=a.pos.y-V.pos.y,d=a.pos.z-V.pos.z,h=Math.hypot(l,d);h<7.2&&Math.abs(c)<14&&h<o&&(r=a,o=h)}if(vs=r,n)vi(`收集见闻 · ${n.label}`,()=>pd(n));else if(Xr)vi("落地 · 进后山秘境",()=>md());else if(r){let a=No(r.duel)||r.duelDef,l=!!(Bt.duelSeen&&a&&Bt.duelSeen[a.insightId]);vi(`御剑云游斗法 · ${a?a.name:r.label}${l?" · 已胜可再战":" · 三剑定胜"}`,()=>Ol(a),"空格")}else vi(null)}function Ul(n){let t=new P,e=new P;if(he){let i=Wi(he),s=R0(i);$h.set(s.pos[0],s.pos[1],s.pos[2]),Zh.set(s.target[0],s.target[1],s.target[2]);let r=performance.now();Sl<1&&(Sl=Math.min(1,(r-_0)/lM));let o=Sl,a=o*o*(3-2*o);if(o<1){Ut.position.lerpVectors(w0,$h,a),qi.lerpVectors(E0,Zh,a);let l=ed+(s.fov-ed)*a;Ut.fov!==l&&(Ut.fov=l,Ut.updateProjectionMatrix())}else Ut.position.copy($h),qi.copy(Zh),Ut.fov!==s.fov&&(Ut.fov=s.fov,Ut.updateProjectionMatrix());Ys.copy(Ut.position),Ut.lookAt(qi),Ut.updateMatrixWorld();return}if(It.active&&It.phase==="dive")rd(t,e),Ys.lerp(t,1-Math.exp(-n*7)),Ut.position.copy(Ys),Ut.lookAt(qi.lerp(e,1-Math.exp(-n*7)));else{if(It.active)return;{rd(t,e);let i=1-Math.exp(-n*7.5);Ys.lerp(t,i),qi.lerp(e,i),Ut.position.copy(Ys),Ut.lookAt(qi)}}if($s>0){let i=Math.min(1,(performance.now()-M0)/620),s=i*i*(3-2*i),r=$s+(b0-$s)*s;Math.abs(Ut.fov-r)>.01&&(Ut.fov=r,Ut.updateProjectionMatrix()),i>=1&&($s=0)}if(vn>.002){let i=vn*.18;Ut.position.x+=(Math.random()-.5)*i,Ut.position.y+=(Math.random()-.5)*i*.7,Ut.position.z+=(Math.random()-.5)*i,Ut.rotation.z+=(Math.random()-.5)*vn*.012,vn=Math.max(0,vn-n*4.2)}Ut.updateMatrixWorld()}function Sn(){if(Dt){Ot.ready=$i,Ot.zone=Xe,Ot.pos[0]=+V.pos.x.toFixed(2),Ot.pos[1]=+V.pos.y.toFixed(2),Ot.pos[2]=+V.pos.z.toFixed(2),Ot.yaw=+V.yaw.toFixed(3),Ot.pitch=+V.pitch.toFixed(3),Ot.speed=+V.speed.toFixed(2),Ot.energy=+V.energy.toFixed(1),Ot.sprinting=V.sprint,Ot.firstPerson=V.firstPerson;for(let n of zo)Ot.cooldowns[n]=+_i[n].toFixed(2);Ot.destroyed=li.craters,Ot.broken=li.broken,Ot.breakablesTotal=Dt.breakables.length,Ot.breakablesAlive=Dt.breakables.reduce((n,t)=>n+(t.alive?1:0),0),Ot.seen={...Bt.seen},Ot.seenCount=Ws.reduce((n,t)=>n+(Bt.seen[t.id]?1:0),0),Ot.cgShown=!!Bt.cgShown,Ot.cgPhase=It.phase,Ot.lastImpact=jh?{...jh}:null,Ot.duelActive=!!et.active,Ot.duelId=et.active&&et.def?et.def.id:"",Ot.duelRound=et.active&&et.state?et.state.phase==="result"?3:et.state.round+1:0,Ot.duelHits=et.active&&et.state?et.state.hits:0,Ot.duelOutcome=et.active&&et.state?et.state.outcome:null,Ot.duelWins=Object.keys(Bt.duelSeen||{}).filter(n=>Bt.duelSeen[n]),Ot.fps=+Cl.toFixed(1),Ot.loadMs=wl,Ot.shot=he||"",Ot.shotAuto=$r,Ot.shotClean=Nn,window.__yujian&&(window.__yujian.fps=+Cl.toFixed(1))}}function O0(n){requestAnimationFrame(O0),Do||(Do=n);let t=(n-Do)/1e3;Do=n,t>0||(t=.016),Zp=1/Math.min(1,t),Qh=Qh*.9+Zp*.1,Po||(Po=n),Kh++,n-Po>=420&&(Cl=Kh*1e3/(n-Po),Kh=0,Po=n);let e=Math.min(.05,t);xi+=e,$i&&(Pl||(he?(xs.update(e,xi,{pos:V.pos,yaw:V.yaw,pitch:V.pitch,roll:0,speed:0,sprint:!1,trailOn:!1,trailColor:null,turn:0}),V.firstPerson&&(xs.root.visible=!1),Dt.update(e,xi,Ut,V.pos),ri&&ri.setFocus(Wi(he),e),Rt.update(e,Ut),ld(e),cd(),Ul(e),vi(null)):(It.active?I0(e):(z0(e),F0(e)),xs.update(e,xi,{pos:V.pos,yaw:V.yaw,pitch:V.pitch,roll:V.roll,speed:V.speed,sprint:V.sprint,trailOn:V.sprint||Math.abs(V.speed)>3,trailColor:V.sprint?"gold":null,turn:V.turn}),V.firstPerson&&(xs.root.visible=!1),Dt.update(e,xi,Ut,V.pos),Rt.update(e,Ut),ld(e),cd(),et.active&&A0(e),Ul(e),Ll())),Lo&&V.pos.distanceToSquared(Jp)>6.25&&(Jp.copy(V.pos),we.shadowMap.needsUpdate=!0),we.render(ai,Ut),Yn(),td=Cl,Sn())}function yd(){if(!Dt)return!1;et.active&&Zr(!1),he&&fn({instant:!0}),Dt.resetWorld(),li.broken=0,li.craters=0;for(let n of zo)_i[n]=0;Hr.length=0;for(let n of qr)n.obj&&n.obj.parent&&n.obj.parent.remove(n.obj);qr.length=0,V.energy=100,V.firstPerson=!1,xs.root.visible=!0,It.active=!1,It.phase="",It.t=0,It.navigated=!1,Nl.classList.remove("show"),ud.classList.remove("show");for(let n of Bl())n.root.visible=!Bt.seen[n.id];return zn=!1,Xe="gate",Dl(Dt.spawn),Js(),Yn(!0),zl(),Sn(),Fl("一程重开"),!0}var ys={ready:!1,state:Ot,fps:60,_scene:null,_world:null,_renderer:null,teleport(n){if(!Dt)return null;he&&fn({instant:!0});let t=n==="sword"||n==="backhill"||n==="gate"?n:"gate",e=Dt.teleports[t];return e?(Dl(e),Xe=t,Bt.routes.includes(t)||(Bt.routes.push(t),Tn()),It.active=!1,It.phase="",Nl.classList.remove("show"),ud.classList.remove("show"),Js(),Yn(!0),Sn(),{zone:Xe,pos:Ot.pos}):null},cast(n){return he&&fn({instant:!0}),n==="allsword"&&V.energy<99.5&&(V.energy=100),Yi(n)},spot(n){let t=Bl().find(e=>e.id===n);return t?(Bt.seen[n]||pd(t),Sn(),!0):!1},landNow(){return Dt?(he&&fn({instant:!0}),Math.hypot(V.pos.x-Un.x,V.pos.z-Un.z)>40&&(Dl({x:0,y:13,z:-18,yaw:0,pitch:-.2}),Js()),md(!0),!0):!1},reset(){return yd()},firstPerson(n){return he&&fn({instant:!0}),!!n!==V.firstPerson&&N0(),V.firstPerson},pause(n){return Pl=!!n,Pl},journal(n){return he&&fn({instant:!0}),js(n==null?!zn:!!n)},audio(){return gt?gt.debugState():null},interact(){return gd()},duelInfo(){return!et.active||!et.state||!et.def?null:{...Ah(et.state),id:et.def.id,zone:et.def.zone,name:et.def.name,insightId:et.def.insightId,firstWin:et.firstWin,hitRounds:et.state.hitRounds.slice(),roundResults:et.state.roundResults.slice(),totalMs:9600,prepMs:2e3,windowMs:1200}},duelPoints(){return Il().map(n=>({id:n.duel,zone:n.zone,pos:[+n.pos.x.toFixed(2),+n.pos.y.toFixed(2),+n.pos.z.toFixed(2)],name:n.duelDef?n.duelDef.name:n.label,won:!!(Bt.duelSeen&&n.duelDef&&Bt.duelSeen[n.duelDef.insightId])}))},duelWins(){return{...Bt.duelSeen||{}}},startDuel(n){let t=No(n);return t?Ol(t):!1},duelHit(){return fd()},duelRetry(){return kl()},closeDuel(){return Zr(!1)},gotoDuel(n){if(!Dt)return null;let t=No(n),e=Il().find(r=>r.duel===(t?t.id:n));if(!t||!e)return null;et.active&&Zr(!1);let i=e.pos.x,s=e.pos.z+5.2;return V.pos.set(i,Dt.terrain.heightAt(i,s)+1.35,s),V.yaw=0,V.pitch=-.04,V.speed=0,V.vy=0,Xe=t.zone,It.active=!1,It.phase="",Bt.routes.includes(Xe)||(Bt.routes.push(Xe),Tn()),Js(),Yn(!0),Ll(),Sn(),{id:t.id,zone:Xe,pos:Ot.pos,prompt:Zs?Zs.textContent:""}},shots(){return gs.map(n=>({id:n.id,index:n.index,zone:n.zone,kicker:n.kicker,title:n.title,sub:n.sub,camera:n.camera,portrait:n.portrait,lightFocus:n.lightFocus,env:n.env,mist:n.mist,motes:n.motes}))},shot(n,t={}){if(!n)return{active:he||"",def:he?Wi(he):null};if(!Ki(n,{force:!0,instant:t.instant!==!1,clean:t.clean}))return!1;let i=R0(Wi(he));return{active:he,zone:Xe,clean:Nn,camera:{pos:Ut.position.toArray().map(s=>+s.toFixed(2)),fov:+Ut.fov.toFixed(1),target:i.target}}},shotExit(){return fn({instant:!0}),{active:he||""}},touch(n,t){return n in rn?(rn[n]=t==null?!rn[n]:!!t,rn[n]):!1},returnHref(){return ad()},goReturn(){return _s(),ad()},setEnergy(n){return V.energy=_n(Number(n)||0,0,100),V.energy},look(n,t){return he&&fn({instant:!0}),n!=null&&Number.isFinite(Number(n))&&(V.yaw=Number(n)),t!=null&&Number.isFinite(Number(t))&&(V.pitch=_n(Number(t),-.95,.72)),Js(),{yaw:+V.yaw.toFixed(3),pitch:+V.pitch.toFixed(3)}},sim(n,t={}){he&&fn({instant:!0});let e=Math.max(1,Math.round((Number(n)||1)*30));for(let i=0;i<e;i++){if(xi+=1/30,It.active)I0(1/30);else{if(t.keys)for(let s of t.keys)Je.add(s);z0(1/30),F0(1/30)}xs.update(1/30,xi,{pos:V.pos,yaw:V.yaw,pitch:V.pitch,roll:V.roll,speed:V.speed,sprint:V.sprint}),Dt.update(1/30,xi,Ut,V.pos),Rt.update(1/30,Ut),ld(1/30),cd(),et.active&&A0(1/30),Ul(1/30),Ll()}if(t.keys)for(let i of t.keys)Je.delete(i);return Yn(!0),Sn(),{zone:Xe,pos:V.pos.toArray().map(i=>+i.toFixed(2)),energy:+V.energy.toFixed(1)}}};function IM(){gM(),wt("btn-journal")?.addEventListener("click",()=>{et.active||js()}),wt("btn-journal-close")?.addEventListener("click",()=>js(!1)),wt("btn-audio")?.addEventListener("click",()=>{gt&&gt.enable();let t=gt?gt.toggle():!1;o0&&(o0.textContent=t?"开":"关"),wt("btn-audio")?.classList.toggle("on",t)}),wt("btn-restart")?.addEventListener("click",()=>yd()),wt("btn-shot")?.addEventListener("click",()=>{gt&&gt.enable(),P0()}),Tl?.querySelectorAll("[data-shot]").forEach(t=>{t.addEventListener("click",e=>{e.preventDefault(),e.stopPropagation(),gt&&gt.enable(),Ki(t.dataset.shot,{force:!0,instant:!1,clean:Nn})})}),wt("btn-shot-exit")?.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),fn()}),Zs?.addEventListener("click",t=>{t.preventDefault(),gd()}),id?.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),kl()}),mM?.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),Zr()}),Ze?.addEventListener("contextmenu",t=>t.preventDefault()),Nl?.addEventListener("click",t=>{if(It.phase==="show"){if(t.target&&t.target.closest&&t.target.closest("#cg-shijing")){t.stopPropagation(),m0();return}if(t.target&&t.target.closest&&t.target.closest("#cg-return")){t.stopPropagation(),_s();return}_s()}}),wt("cg-shijing")?.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),m0()}),wt("cg-return")?.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),_s()}),nd?.addEventListener("click",t=>{t.target===nd&&js(!1)}),document.querySelectorAll("#touch-pad [data-touch]").forEach(t=>{let e=t.dataset.touch;if(!(e in rn))return;let i=r=>{r.preventDefault(),r.stopPropagation(),gt&&gt.enable(),rn[e]=!0,t.classList.add("on");try{t.setPointerCapture&&t.setPointerCapture(r.pointerId)}catch{}},s=r=>{r&&(r.preventDefault(),r.stopPropagation()),rn[e]=!1,t.classList.remove("on")};t.addEventListener("pointerdown",i),t.addEventListener("pointerup",s),t.addEventListener("pointercancel",s),t.addEventListener("lostpointercapture",s),t.addEventListener("contextmenu",r=>r.preventDefault())});let n=pM;n&&(n.addEventListener("error",()=>{n.style.display="none"}),n.complete&&n.naturalWidth===0&&(n.style.display="none")),Rl.addEventListener("pointerdown",AM),window.addEventListener("pointermove",RM),window.addEventListener("pointerup",y0),window.addEventListener("pointercancel",y0),Rl.addEventListener("contextmenu",t=>t.preventDefault()),window.addEventListener("keydown",CM),window.addEventListener("keyup",PM),window.addEventListener("blur",()=>{Je.clear();for(let t of Object.keys(rn))rn[t]=!1;document.querySelectorAll("#touch-pad .on").forEach(t=>t.classList.remove("on"))}),window.addEventListener("resize",LM),window.addEventListener("pagehide",Tn),document.addEventListener("visibilitychange",()=>{document.hidden&&Tn()}),DM()}function DM(){let n="";try{n=sessionStorage.getItem("lingxu.yujian.return")||""}catch{}let t=wt("btn-map");t&&n&&/(^|\/)scenes\.html(?:[?#]|$)/.test(n)&&t.setAttribute("href",n);let e=wt("btn-title");e&&e.setAttribute("href","./index.html")}function LM(){if(!we||!Ut)return;let n=window.innerWidth,t=window.innerHeight;bl=n<=760||v0,we.setPixelRatio(Math.min(window.devicePixelRatio||1,dd().lowQ?.7:1.5)),we.setSize(n,t,!1),Ut.aspect=n/Math.max(1,t),Ut.updateProjectionMatrix()}function UM(){if(!Dt||!we)return;IM(),window.__yujian=ys,ys._scene=ai,ys._world=Dt,ys._renderer=we,Dl(Dt.spawn),Js();for(let e of Bl())e.root.visible=!Bt.seen[e.id];Bt.routes.includes("gate")||(Bt.routes.push("gate"),Tn()),Xe="gate",zl(),Yn(!0),$i=!0,ys.ready=!0,Ot.ready=!0,ys.buildMs=Math.round(performance.now()-$p),Ot.buildMs=ys.buildMs,ri=Vh({world:Dt,renderer:we,scene:ai});let n=oi.get("shot"),t=oi.get("ui")==="0"||oi.get("clean")==="1";n&&Wi(n)?Ki(n,{instant:!0,clean:t}):!oi.has("shot")&&!oi.has("nointro")&&Ki("gate",{auto:!0,instant:!0,hold:!0}),requestAnimationFrame(e=>{Do=e,O0(e),wl=Math.round(performance.now()-$p),Ot.loadMs=wl,ys.loadMs=wl,El&&(El.complete("first-frame"),El.finish()),cM?.classList.add("done"),Ot.fps=+Qh.toFixed(1),Ot.breakablesTotal=Dt.breakables.length,he&&$r&&!Qs&&C0(2300)})}oM();window.addEventListener("webglcontextlost",n=>{n.preventDefault(),Fl("WebGL 上下文丢失，请刷新页面",4e3)},!1);})();
