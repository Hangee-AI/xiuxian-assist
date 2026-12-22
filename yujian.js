(()=>{var F0=0,bd=1,O0=2;var Lf=1,Ku=2,Ri=3,Li=0,en=1,jt=2,ss=0,kn=1,ce=2,Ed=3,Sd=4,k0=5,As=100,B0=101,H0=102,V0=103,G0=104,W0=200,X0=201,q0=202,Y0=203,bc=204,Ec=205,K0=206,$0=207,Z0=208,J0=209,j0=210,Q0=211,tm=212,em=213,nm=214,Sc=0,wc=1,Tc=2,br=3,Ac=4,Rc=5,Cc=6,Pc=7,$u=0,im=1,sm=2,rs=0,rm=1,om=2,am=3,Zu=4,lm=5,cm=6,um=7;var Uf=300,Er=301,Sr=302,Ic=303,Dc=304,Ka=306,di=1e3,ui=1001,Lc=1002,Cn=1003,hm=1004;var Oo=1005;var On=1006,kl=1007;var Pi=1008;var Ui=1009,Nf=1010,zf=1011,po=1012,Ju=1013,Cs=1014,hi=1015,Mo=1016,ju=1017,Qu=1018,wr=1020,Ff=35902,Of=1021,kf=1022,Zn=1023,Bf=1024,Hf=1025,vr=1026,Tr=1027,th=1028,eh=1029,Vf=1030,nh=1031;var ih=1033,ma=33776,ga=33777,ya=33778,xa=33779,Uc=35840,Nc=35841,zc=35842,Fc=35843,Oc=36196,kc=37492,Bc=37496,Hc=37808,Vc=37809,Gc=37810,Wc=37811,Xc=37812,qc=37813,Yc=37814,Kc=37815,$c=37816,Zc=37817,Jc=37818,jc=37819,Qc=37820,tu=37821,va=36492,eu=36494,nu=36495,Gf=36283,iu=36284,su=36285,ru=36286;var _a=2300,ou=2301,Bl=2302,wd=2400,Td=2401,Ad=2402;var dm=3200,fm=3201;var sh=0,pm=1,ns="",Ue="srgb",Dr="srgb-linear",$a="linear",ge="srgb";var Qs=7680;var Rd=519,mm=512,gm=513,ym=514,Wf=515,xm=516,vm=517,_m=518,Mm=519,au=35044,xn=35048;var Cd="300 es",Ii=2e3,Ma=2001,as=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let i=this._listeners[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},an=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Hl=Math.PI/180,lu=180/Math.PI;function os(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(an[n&255]+an[n>>8&255]+an[n>>16&255]+an[n>>24&255]+"-"+an[t&255]+an[t>>8&255]+"-"+an[t>>16&15|64]+an[t>>24&255]+"-"+an[e&63|128]+an[e>>8&255]+"-"+an[e>>16&255]+an[e>>24&255]+an[i&255]+an[i>>8&255]+an[i>>16&255]+an[i>>24&255]).toLowerCase()}function cn(n,t,e){return Math.max(t,Math.min(e,n))}function bm(n,t){return(n%t+t)%t}function Vl(n,t,e){return(1-e)*n+e*t}function ci(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function ye(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var bt=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(cn(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Yt=class n{constructor(t,e,i,s,r,o,a,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c)}set(t,e,i,s,r,o,a,l,c){let d=this.elements;return d[0]=t,d[1]=s,d[2]=a,d[3]=e,d[4]=r,d[5]=l,d[6]=i,d[7]=o,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],d=i[4],h=i[7],u=i[2],p=i[5],g=i[8],y=s[0],m=s[3],f=s[6],M=s[1],v=s[4],x=s[7],w=s[2],E=s[5],S=s[8];return r[0]=o*y+a*M+l*w,r[3]=o*m+a*v+l*E,r[6]=o*f+a*x+l*S,r[1]=c*y+d*M+h*w,r[4]=c*m+d*v+h*E,r[7]=c*f+d*x+h*S,r[2]=u*y+p*M+g*w,r[5]=u*m+p*v+g*E,r[8]=u*f+p*x+g*S,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],d=t[8];return e*o*d-e*a*c-i*r*d+i*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],d=t[8],h=d*o-a*c,u=a*l-d*r,p=c*r-o*l,g=e*h+i*u+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/g;return t[0]=h*y,t[1]=(s*c-d*i)*y,t[2]=(a*i-s*o)*y,t[3]=u*y,t[4]=(d*e-s*l)*y,t[5]=(s*r-a*e)*y,t[6]=p*y,t[7]=(i*l-c*e)*y,t[8]=(o*e-i*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Gl.makeScale(t,e)),this}rotate(t){return this.premultiply(Gl.makeRotation(-t)),this}translate(t,e){return this.premultiply(Gl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Gl=new Yt;function Xf(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function ba(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Em(){let n=ba("canvas");return n.style.display="block",n}var Pd={};function lo(n){n in Pd||(Pd[n]=!0,console.warn(n))}function Sm(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}function wm(n){let t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Tm(n){let t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var oe={enabled:!0,workingColorSpace:Dr,spaces:{},convert:function(n,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ge&&(n.r=Di(n.r),n.g=Di(n.g),n.b=Di(n.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(n.applyMatrix3(this.spaces[t].toXYZ),n.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ge&&(n.r=_r(n.r),n.g=_r(n.g),n.b=_r(n.b))),n},fromWorkingColorSpace:function(n,t){return this.convert(n,this.workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===ns?$a:this.spaces[n].transfer},getLuminanceCoefficients:function(n,t=this.workingColorSpace){return n.fromArray(this.spaces[t].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,t,e){return n.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function Di(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function _r(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Id=[.64,.33,.3,.6,.15,.06],Dd=[.2126,.7152,.0722],Ld=[.3127,.329],Ud=new Yt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Nd=new Yt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);oe.define({[Dr]:{primaries:Id,whitePoint:Ld,transfer:$a,toXYZ:Ud,fromXYZ:Nd,luminanceCoefficients:Dd,workingColorSpaceConfig:{unpackColorSpace:Ue},outputColorSpaceConfig:{drawingBufferColorSpace:Ue}},[Ue]:{primaries:Id,whitePoint:Ld,transfer:ge,toXYZ:Ud,fromXYZ:Nd,luminanceCoefficients:Dd,outputColorSpaceConfig:{drawingBufferColorSpace:Ue}}});var tr,cu=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{tr===void 0&&(tr=ba("canvas")),tr.width=t.width,tr.height=t.height;let i=tr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=tr}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ba("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Di(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Di(e[i]/255)*255):e[i]=Di(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Am=0,Ea=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Am++}),this.uuid=os(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Wl(s[o].image)):r.push(Wl(s[o]))}else r=Wl(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Wl(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?cu.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Rm=0,bn=class n extends as{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=ui,s=ui,r=On,o=Pi,a=Zn,l=Ui,c=n.DEFAULT_ANISOTROPY,d=ns){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Rm++}),this.uuid=os(),this.name="",this.source=new Ea(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new bt(0,0),this.repeat=new bt(1,1),this.center=new bt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Yt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Uf)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case di:t.x=t.x-Math.floor(t.x);break;case ui:t.x=t.x<0?0:1;break;case Lc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case di:t.y=t.y-Math.floor(t.y);break;case ui:t.y=t.y<0?0:1;break;case Lc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};bn.DEFAULT_IMAGE=null;bn.DEFAULT_MAPPING=Uf;bn.DEFAULT_ANISOTROPY=1;var xe=class n{constructor(t=0,e=0,i=0,s=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],d=l[4],h=l[8],u=l[1],p=l[5],g=l[9],y=l[2],m=l[6],f=l[10];if(Math.abs(d-u)<.01&&Math.abs(h-y)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+y)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(c+1)/2,x=(p+1)/2,w=(f+1)/2,E=(d+u)/4,S=(h+y)/4,C=(g+m)/4;return v>x&&v>w?v<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(v),s=E/i,r=S/i):x>w?x<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),i=E/s,r=C/s):w<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),i=S/r,s=C/r),this.set(i,s,r,e),this}let M=Math.sqrt((m-g)*(m-g)+(h-y)*(h-y)+(u-d)*(u-d));return Math.abs(M)<.001&&(M=1),this.x=(m-g)/M,this.y=(h-y)/M,this.z=(u-d)/M,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},uu=class extends as{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new xe(0,0,t,e),this.scissorTest=!1,this.viewport=new xe(0,0,t,e);let s={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:On,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let r=new bn(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,s=t.textures.length;i<s;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new Ea(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ni=class extends uu{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Sa=class extends bn{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Cn,this.minFilter=Cn,this.wrapR=ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var hu=class extends bn{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Cn,this.minFilter=Cn,this.wrapR=ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var gn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let l=i[s+0],c=i[s+1],d=i[s+2],h=i[s+3],u=r[o+0],p=r[o+1],g=r[o+2],y=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=d,t[e+3]=h;return}if(a===1){t[e+0]=u,t[e+1]=p,t[e+2]=g,t[e+3]=y;return}if(h!==y||l!==u||c!==p||d!==g){let m=1-a,f=l*u+c*p+d*g+h*y,M=f>=0?1:-1,v=1-f*f;if(v>Number.EPSILON){let w=Math.sqrt(v),E=Math.atan2(w,f*M);m=Math.sin(m*E)/w,a=Math.sin(a*E)/w}let x=a*M;if(l=l*m+u*x,c=c*m+p*x,d=d*m+g*x,h=h*m+y*x,m===1-a){let w=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=w,c*=w,d*=w,h*=w}}t[e]=l,t[e+1]=c,t[e+2]=d,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],d=i[s+3],h=r[o],u=r[o+1],p=r[o+2],g=r[o+3];return t[e]=a*g+d*h+l*p-c*u,t[e+1]=l*g+d*u+c*h-a*p,t[e+2]=c*g+d*p+a*u-l*h,t[e+3]=d*g-a*h-l*u-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),d=a(s/2),h=a(r/2),u=l(i/2),p=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=u*d*h+c*p*g,this._y=c*p*h-u*d*g,this._z=c*d*g+u*p*h,this._w=c*d*h-u*p*g;break;case"YXZ":this._x=u*d*h+c*p*g,this._y=c*p*h-u*d*g,this._z=c*d*g-u*p*h,this._w=c*d*h+u*p*g;break;case"ZXY":this._x=u*d*h-c*p*g,this._y=c*p*h+u*d*g,this._z=c*d*g+u*p*h,this._w=c*d*h-u*p*g;break;case"ZYX":this._x=u*d*h-c*p*g,this._y=c*p*h+u*d*g,this._z=c*d*g-u*p*h,this._w=c*d*h+u*p*g;break;case"YZX":this._x=u*d*h+c*p*g,this._y=c*p*h+u*d*g,this._z=c*d*g-u*p*h,this._w=c*d*h-u*p*g;break;case"XZY":this._x=u*d*h-c*p*g,this._y=c*p*h-u*d*g,this._z=c*d*g+u*p*h,this._w=c*d*h+u*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],d=e[6],h=e[10],u=i+a+h;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(d-l)*p,this._y=(r-c)*p,this._z=(o-s)*p}else if(i>a&&i>h){let p=2*Math.sqrt(1+i-a-h);this._w=(d-l)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+c)/p}else if(a>h){let p=2*Math.sqrt(1+a-i-h);this._w=(r-c)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(l+d)/p}else{let p=2*Math.sqrt(1+h-i-a);this._w=(o-s)/p,this._x=(r+c)/p,this._y=(l+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(cn(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,d=e._w;return this._x=i*d+o*a+s*c-r*l,this._y=s*d+o*l+r*a-i*c,this._z=r*d+o*c+i*l-s*a,this._w=o*d-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let p=1-e;return this._w=p*o+e*this._w,this._x=p*i+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),d=Math.atan2(c,a),h=Math.sin((1-e)*d)/c,u=Math.sin(e*d)/c;return this._w=o*h+this._w*u,this._x=i*h+this._x*u,this._y=s*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},P=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(zd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(zd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*i),d=2*(a*e-r*s),h=2*(r*i-o*e);return this.x=e+l*c+o*h-a*d,this.y=i+l*d+a*c-r*h,this.z=s+l*h+r*d-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Xl.copy(this).projectOnVector(t),this.sub(Xl)}reflect(t){return this.sub(Xl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(cn(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Xl=new P,zd=new gn,zi=class{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Yn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Yn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Yn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Yn):Yn.fromBufferAttribute(r,o),Yn.applyMatrix4(t.matrixWorld),this.expandByPoint(Yn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ko.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ko.copy(i.boundingBox)),ko.applyMatrix4(t.matrixWorld),this.union(ko)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Yn),Yn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Jr),Bo.subVectors(this.max,Jr),er.subVectors(t.a,Jr),nr.subVectors(t.b,Jr),ir.subVectors(t.c,Jr),Zi.subVectors(nr,er),Ji.subVectors(ir,nr),_s.subVectors(er,ir);let e=[0,-Zi.z,Zi.y,0,-Ji.z,Ji.y,0,-_s.z,_s.y,Zi.z,0,-Zi.x,Ji.z,0,-Ji.x,_s.z,0,-_s.x,-Zi.y,Zi.x,0,-Ji.y,Ji.x,0,-_s.y,_s.x,0];return!ql(e,er,nr,ir,Bo)||(e=[1,0,0,0,1,0,0,0,1],!ql(e,er,nr,ir,Bo))?!1:(Ho.crossVectors(Zi,Ji),e=[Ho.x,Ho.y,Ho.z],ql(e,er,nr,ir,Bo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Yn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Yn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ei[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ei[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ei[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ei[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ei[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ei[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ei[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ei[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ei),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Ei=[new P,new P,new P,new P,new P,new P,new P,new P],Yn=new P,ko=new zi,er=new P,nr=new P,ir=new P,Zi=new P,Ji=new P,_s=new P,Jr=new P,Bo=new P,Ho=new P,Ms=new P;function ql(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Ms.fromArray(n,r);let a=s.x*Math.abs(Ms.x)+s.y*Math.abs(Ms.y)+s.z*Math.abs(Ms.z),l=t.dot(Ms),c=e.dot(Ms),d=i.dot(Ms);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>a)return!1}return!0}var Cm=new zi,jr=new P,Yl=new P,Fi=class{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Cm.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;jr.subVectors(t,this.center);let e=jr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(jr,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Yl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(jr.copy(t.center).add(Yl)),this.expandByPoint(jr.copy(t.center).sub(Yl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Si=new P,Kl=new P,Vo=new P,ji=new P,$l=new P,Go=new P,Zl=new P,mo=class{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Si)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Si.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Si.copy(this.origin).addScaledVector(this.direction,e),Si.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Kl.copy(t).add(e).multiplyScalar(.5),Vo.copy(e).sub(t).normalize(),ji.copy(this.origin).sub(Kl);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Vo),a=ji.dot(this.direction),l=-ji.dot(Vo),c=ji.lengthSq(),d=Math.abs(1-o*o),h,u,p,g;if(d>0)if(h=o*l-a,u=o*a-l,g=r*d,h>=0)if(u>=-g)if(u<=g){let y=1/d;h*=y,u*=y,p=h*(h+o*u+2*a)+u*(o*h+u+2*l)+c}else u=r,h=Math.max(0,-(o*u+a)),p=-h*h+u*(u+2*l)+c;else u=-r,h=Math.max(0,-(o*u+a)),p=-h*h+u*(u+2*l)+c;else u<=-g?(h=Math.max(0,-(-o*r+a)),u=h>0?-r:Math.min(Math.max(-r,-l),r),p=-h*h+u*(u+2*l)+c):u<=g?(h=0,u=Math.min(Math.max(-r,-l),r),p=u*(u+2*l)+c):(h=Math.max(0,-(o*r+a)),u=h>0?r:Math.min(Math.max(-r,-l),r),p=-h*h+u*(u+2*l)+c);else u=o>0?-r:r,h=Math.max(0,-(o*u+a)),p=-h*h+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Kl).addScaledVector(Vo,u),p}intersectSphere(t,e){Si.subVectors(t.center,this.origin);let i=Si.dot(this.direction),s=Si.dot(Si)-i*i,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,l,c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(i=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(i=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),d>=0?(r=(t.min.y-u.y)*d,o=(t.max.y-u.y)*d):(r=(t.max.y-u.y)*d,o=(t.min.y-u.y)*d),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-u.z)*h,l=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,l=(t.min.z-u.z)*h),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Si)!==null}intersectTriangle(t,e,i,s,r){$l.subVectors(e,t),Go.subVectors(i,t),Zl.crossVectors($l,Go);let o=this.direction.dot(Zl),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ji.subVectors(this.origin,t);let l=a*this.direction.dot(Go.crossVectors(ji,Go));if(l<0)return null;let c=a*this.direction.dot($l.cross(ji));if(c<0||l+c>o)return null;let d=-a*ji.dot(Zl);return d<0?null:this.at(d/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Jt=class n{constructor(t,e,i,s,r,o,a,l,c,d,h,u,p,g,y,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c,d,h,u,p,g,y,m)}set(t,e,i,s,r,o,a,l,c,d,h,u,p,g,y,m){let f=this.elements;return f[0]=t,f[4]=e,f[8]=i,f[12]=s,f[1]=r,f[5]=o,f[9]=a,f[13]=l,f[2]=c,f[6]=d,f[10]=h,f[14]=u,f[3]=p,f[7]=g,f[11]=y,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,s=1/sr.setFromMatrixColumn(t,0).length(),r=1/sr.setFromMatrixColumn(t,1).length(),o=1/sr.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let u=o*d,p=o*h,g=a*d,y=a*h;e[0]=l*d,e[4]=-l*h,e[8]=c,e[1]=p+g*c,e[5]=u-y*c,e[9]=-a*l,e[2]=y-u*c,e[6]=g+p*c,e[10]=o*l}else if(t.order==="YXZ"){let u=l*d,p=l*h,g=c*d,y=c*h;e[0]=u+y*a,e[4]=g*a-p,e[8]=o*c,e[1]=o*h,e[5]=o*d,e[9]=-a,e[2]=p*a-g,e[6]=y+u*a,e[10]=o*l}else if(t.order==="ZXY"){let u=l*d,p=l*h,g=c*d,y=c*h;e[0]=u-y*a,e[4]=-o*h,e[8]=g+p*a,e[1]=p+g*a,e[5]=o*d,e[9]=y-u*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let u=o*d,p=o*h,g=a*d,y=a*h;e[0]=l*d,e[4]=g*c-p,e[8]=u*c+y,e[1]=l*h,e[5]=y*c+u,e[9]=p*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let u=o*l,p=o*c,g=a*l,y=a*c;e[0]=l*d,e[4]=y-u*h,e[8]=g*h+p,e[1]=h,e[5]=o*d,e[9]=-a*d,e[2]=-c*d,e[6]=p*h+g,e[10]=u-y*h}else if(t.order==="XZY"){let u=o*l,p=o*c,g=a*l,y=a*c;e[0]=l*d,e[4]=-h,e[8]=c*d,e[1]=u*h+y,e[5]=o*d,e[9]=p*h-g,e[2]=g*h-p,e[6]=a*d,e[10]=y*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Pm,t,Im)}lookAt(t,e,i){let s=this.elements;return An.subVectors(t,e),An.lengthSq()===0&&(An.z=1),An.normalize(),Qi.crossVectors(i,An),Qi.lengthSq()===0&&(Math.abs(i.z)===1?An.x+=1e-4:An.z+=1e-4,An.normalize(),Qi.crossVectors(i,An)),Qi.normalize(),Wo.crossVectors(An,Qi),s[0]=Qi.x,s[4]=Wo.x,s[8]=An.x,s[1]=Qi.y,s[5]=Wo.y,s[9]=An.y,s[2]=Qi.z,s[6]=Wo.z,s[10]=An.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],d=i[1],h=i[5],u=i[9],p=i[13],g=i[2],y=i[6],m=i[10],f=i[14],M=i[3],v=i[7],x=i[11],w=i[15],E=s[0],S=s[4],C=s[8],_=s[12],b=s[1],A=s[5],D=s[9],I=s[13],z=s[2],U=s[6],N=s[10],W=s[14],F=s[3],Y=s[7],Q=s[11],ct=s[15];return r[0]=o*E+a*b+l*z+c*F,r[4]=o*S+a*A+l*U+c*Y,r[8]=o*C+a*D+l*N+c*Q,r[12]=o*_+a*I+l*W+c*ct,r[1]=d*E+h*b+u*z+p*F,r[5]=d*S+h*A+u*U+p*Y,r[9]=d*C+h*D+u*N+p*Q,r[13]=d*_+h*I+u*W+p*ct,r[2]=g*E+y*b+m*z+f*F,r[6]=g*S+y*A+m*U+f*Y,r[10]=g*C+y*D+m*N+f*Q,r[14]=g*_+y*I+m*W+f*ct,r[3]=M*E+v*b+x*z+w*F,r[7]=M*S+v*A+x*U+w*Y,r[11]=M*C+v*D+x*N+w*Q,r[15]=M*_+v*I+x*W+w*ct,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],d=t[2],h=t[6],u=t[10],p=t[14],g=t[3],y=t[7],m=t[11],f=t[15];return g*(+r*l*h-s*c*h-r*a*u+i*c*u+s*a*p-i*l*p)+y*(+e*l*p-e*c*u+r*o*u-s*o*p+s*c*d-r*l*d)+m*(+e*c*h-e*a*p-r*o*h+i*o*p+r*a*d-i*c*d)+f*(-s*a*d-e*l*h+e*a*u+s*o*h-i*o*u+i*l*d)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],d=t[8],h=t[9],u=t[10],p=t[11],g=t[12],y=t[13],m=t[14],f=t[15],M=h*m*c-y*u*c+y*l*p-a*m*p-h*l*f+a*u*f,v=g*u*c-d*m*c-g*l*p+o*m*p+d*l*f-o*u*f,x=d*y*c-g*h*c+g*a*p-o*y*p-d*a*f+o*h*f,w=g*h*l-d*y*l-g*a*u+o*y*u+d*a*m-o*h*m,E=e*M+i*v+s*x+r*w;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/E;return t[0]=M*S,t[1]=(y*u*r-h*m*r-y*s*p+i*m*p+h*s*f-i*u*f)*S,t[2]=(a*m*r-y*l*r+y*s*c-i*m*c-a*s*f+i*l*f)*S,t[3]=(h*l*r-a*u*r-h*s*c+i*u*c+a*s*p-i*l*p)*S,t[4]=v*S,t[5]=(d*m*r-g*u*r+g*s*p-e*m*p-d*s*f+e*u*f)*S,t[6]=(g*l*r-o*m*r-g*s*c+e*m*c+o*s*f-e*l*f)*S,t[7]=(o*u*r-d*l*r+d*s*c-e*u*c-o*s*p+e*l*p)*S,t[8]=x*S,t[9]=(g*h*r-d*y*r-g*i*p+e*y*p+d*i*f-e*h*f)*S,t[10]=(o*y*r-g*a*r+g*i*c-e*y*c-o*i*f+e*a*f)*S,t[11]=(d*a*r-o*h*r-d*i*c+e*h*c+o*i*p-e*a*p)*S,t[12]=w*S,t[13]=(d*y*s-g*h*s+g*i*u-e*y*u-d*i*m+e*h*m)*S,t[14]=(g*a*s-o*y*s-g*i*l+e*y*l+o*i*m-e*a*m)*S,t[15]=(o*h*s-d*a*s+d*i*l-e*h*l-o*i*u+e*a*u)*S,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,d=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,d*a+i,d*l-s*o,0,c*l-s*a,d*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,d=o+o,h=a+a,u=r*c,p=r*d,g=r*h,y=o*d,m=o*h,f=a*h,M=l*c,v=l*d,x=l*h,w=i.x,E=i.y,S=i.z;return s[0]=(1-(y+f))*w,s[1]=(p+x)*w,s[2]=(g-v)*w,s[3]=0,s[4]=(p-x)*E,s[5]=(1-(u+f))*E,s[6]=(m+M)*E,s[7]=0,s[8]=(g+v)*S,s[9]=(m-M)*S,s[10]=(1-(u+y))*S,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements,r=sr.set(s[0],s[1],s[2]).length(),o=sr.set(s[4],s[5],s[6]).length(),a=sr.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Kn.copy(this);let c=1/r,d=1/o,h=1/a;return Kn.elements[0]*=c,Kn.elements[1]*=c,Kn.elements[2]*=c,Kn.elements[4]*=d,Kn.elements[5]*=d,Kn.elements[6]*=d,Kn.elements[8]*=h,Kn.elements[9]*=h,Kn.elements[10]*=h,e.setFromRotationMatrix(Kn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=Ii){let l=this.elements,c=2*r/(e-t),d=2*r/(i-s),h=(e+t)/(e-t),u=(i+s)/(i-s),p,g;if(a===Ii)p=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===Ma)p=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=Ii){let l=this.elements,c=1/(e-t),d=1/(i-s),h=1/(o-r),u=(e+t)*c,p=(i+s)*d,g,y;if(a===Ii)g=(o+r)*h,y=-2*h;else if(a===Ma)g=r*h,y=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=y,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},sr=new P,Kn=new Jt,Pm=new P(0,0,0),Im=new P(1,1,1),Qi=new P,Wo=new P,An=new P,Fd=new Jt,Od=new gn,yn=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],d=s[9],h=s[2],u=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(cn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-cn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(cn(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-cn(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(cn(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-cn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Fd.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Fd,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Od.setFromEuler(this),this.setFromQuaternion(Od,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yn.DEFAULT_ORDER="XYZ";var wa=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Dm=0,kd=new P,rr=new gn,wi=new Jt,Xo=new P,Qr=new P,Lm=new P,Um=new gn,Bd=new P(1,0,0),Hd=new P(0,1,0),Vd=new P(0,0,1),Gd={type:"added"},Nm={type:"removed"},or={type:"childadded",child:null},Jl={type:"childremoved",child:null},Qe=class n extends as{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Dm++}),this.uuid=os(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new P,e=new yn,i=new gn,s=new P(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Jt},normalMatrix:{value:new Yt}}),this.matrix=new Jt,this.matrixWorld=new Jt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new wa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return rr.setFromAxisAngle(t,e),this.quaternion.multiply(rr),this}rotateOnWorldAxis(t,e){return rr.setFromAxisAngle(t,e),this.quaternion.premultiply(rr),this}rotateX(t){return this.rotateOnAxis(Bd,t)}rotateY(t){return this.rotateOnAxis(Hd,t)}rotateZ(t){return this.rotateOnAxis(Vd,t)}translateOnAxis(t,e){return kd.copy(t).applyQuaternion(this.quaternion),this.position.add(kd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Bd,t)}translateY(t){return this.translateOnAxis(Hd,t)}translateZ(t){return this.translateOnAxis(Vd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(wi.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Xo.copy(t):Xo.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Qr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?wi.lookAt(Qr,Xo,this.up):wi.lookAt(Xo,Qr,this.up),this.quaternion.setFromRotationMatrix(wi),s&&(wi.extractRotation(s.matrixWorld),rr.setFromRotationMatrix(wi),this.quaternion.premultiply(rr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Gd),or.child=t,this.dispatchEvent(or),or.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Nm),Jl.child=t,this.dispatchEvent(Jl),Jl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),wi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),wi.multiply(t.parent.matrixWorld)),t.applyMatrix4(wi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Gd),or.child=t,this.dispatchEvent(or),or.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Qr,t,Lm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Qr,Um,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let h=l[c];r(t.shapes,h)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),d=o(t.images),h=o(t.shapes),u=o(t.skeletons),p=o(t.animations),g=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){let l=[];for(let c in a){let d=a[c];delete d.metadata,l.push(d)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}};Qe.DEFAULT_UP=new P(0,1,0);Qe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Qe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var $n=new P,Ti=new P,jl=new P,Ai=new P,ar=new P,lr=new P,Wd=new P,Ql=new P,tc=new P,ec=new P,nc=new xe,ic=new xe,sc=new xe,is=class n{constructor(t=new P,e=new P,i=new P){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),$n.subVectors(t,e),s.cross($n);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){$n.subVectors(s,e),Ti.subVectors(i,e),jl.subVectors(t,e);let o=$n.dot($n),a=$n.dot(Ti),l=$n.dot(jl),c=Ti.dot(Ti),d=Ti.dot(jl),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;let u=1/h,p=(c*l-a*d)*u,g=(o*d-a*l)*u;return r.set(1-p-g,g,p)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Ai)===null?!1:Ai.x>=0&&Ai.y>=0&&Ai.x+Ai.y<=1}static getInterpolation(t,e,i,s,r,o,a,l){return this.getBarycoord(t,e,i,s,Ai)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ai.x),l.addScaledVector(o,Ai.y),l.addScaledVector(a,Ai.z),l)}static getInterpolatedAttribute(t,e,i,s,r,o){return nc.setScalar(0),ic.setScalar(0),sc.setScalar(0),nc.fromBufferAttribute(t,e),ic.fromBufferAttribute(t,i),sc.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(nc,r.x),o.addScaledVector(ic,r.y),o.addScaledVector(sc,r.z),o}static isFrontFacing(t,e,i,s){return $n.subVectors(i,e),Ti.subVectors(t,e),$n.cross(Ti).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return $n.subVectors(this.c,this.b),Ti.subVectors(this.a,this.b),$n.cross(Ti).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,o,a;ar.subVectors(s,i),lr.subVectors(r,i),Ql.subVectors(t,i);let l=ar.dot(Ql),c=lr.dot(Ql);if(l<=0&&c<=0)return e.copy(i);tc.subVectors(t,s);let d=ar.dot(tc),h=lr.dot(tc);if(d>=0&&h<=d)return e.copy(s);let u=l*h-d*c;if(u<=0&&l>=0&&d<=0)return o=l/(l-d),e.copy(i).addScaledVector(ar,o);ec.subVectors(t,r);let p=ar.dot(ec),g=lr.dot(ec);if(g>=0&&p<=g)return e.copy(r);let y=p*c-l*g;if(y<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(i).addScaledVector(lr,a);let m=d*g-p*h;if(m<=0&&h-d>=0&&p-g>=0)return Wd.subVectors(r,s),a=(h-d)/(h-d+(p-g)),e.copy(s).addScaledVector(Wd,a);let f=1/(m+y+u);return o=y*f,a=u*f,e.copy(i).addScaledVector(ar,o).addScaledVector(lr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},qf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ts={h:0,s:0,l:0},qo={h:0,s:0,l:0};function rc(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var rt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ue){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.toWorkingColorSpace(this,e),this}setRGB(t,e,i,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=i,oe.toWorkingColorSpace(this,s),this}setHSL(t,e,i,s=oe.workingColorSpace){if(t=bm(t,1),e=cn(e,0,1),i=cn(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=rc(o,r,t+1/3),this.g=rc(o,r,t),this.b=rc(o,r,t-1/3)}return oe.toWorkingColorSpace(this,s),this}setStyle(t,e=Ue){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ue){let i=qf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Di(t.r),this.g=Di(t.g),this.b=Di(t.b),this}copyLinearToSRGB(t){return this.r=_r(t.r),this.g=_r(t.g),this.b=_r(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ue){return oe.fromWorkingColorSpace(ln.copy(this),t),Math.round(cn(ln.r*255,0,255))*65536+Math.round(cn(ln.g*255,0,255))*256+Math.round(cn(ln.b*255,0,255))}getHexString(t=Ue){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.fromWorkingColorSpace(ln.copy(this),e);let i=ln.r,s=ln.g,r=ln.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,d=(a+o)/2;if(a===o)l=0,c=0;else{let h=o-a;switch(c=d<=.5?h/(o+a):h/(2-o-a),o){case i:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-i)/h+2;break;case r:l=(i-s)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=d,t}getRGB(t,e=oe.workingColorSpace){return oe.fromWorkingColorSpace(ln.copy(this),e),t.r=ln.r,t.g=ln.g,t.b=ln.b,t}getStyle(t=Ue){oe.fromWorkingColorSpace(ln.copy(this),t);let e=ln.r,i=ln.g,s=ln.b;return t!==Ue?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(ts),this.setHSL(ts.h+t,ts.s+e,ts.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(ts),t.getHSL(qo);let i=Vl(ts.h,qo.h,e),s=Vl(ts.s,qo.s,e),r=Vl(ts.l,qo.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ln=new rt;rt.NAMES=qf;var zm=0,Jn=class extends as{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:zm++}),this.uuid=os(),this.name="",this.blending=kn,this.side=Li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=bc,this.blendDst=Ec,this.blendEquation=As,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new rt(0,0,0),this.blendAlpha=0,this.depthFunc=br,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Rd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qs,this.stencilZFail=Qs,this.stencilZPass=Qs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==kn&&(i.blending=this.blending),this.side!==Li&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==bc&&(i.blendSrc=this.blendSrc),this.blendDst!==Ec&&(i.blendDst=this.blendDst),this.blendEquation!==As&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==br&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Rd&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Qs&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Qs&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Qs&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},ve=class extends Jn{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.combine=$u,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ge=new P,Yo=new bt,Zt=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=au,this.updateRanges=[],this.gpuType=hi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Yo.fromBufferAttribute(this,e),Yo.applyMatrix3(t),this.setXY(e,Yo.x,Yo.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix3(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=ci(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ye(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ci(e,this.array)),e}setX(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ci(e,this.array)),e}setY(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ci(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ci(e,this.array)),e}setW(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array),s=ye(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array),s=ye(s,this.array),r=ye(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==au&&(t.usage=this.usage),t}};var Ta=class extends Zt{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Aa=class extends Zt{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var me=class extends Zt{constructor(t,e,i){super(new Float32Array(t),e,i)}},Fm=0,Fn=new Jt,oc=new Qe,cr=new P,Rn=new zi,to=new zi,je=new P,Me=class n extends as{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Fm++}),this.uuid=os(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Xf(t)?Aa:Ta)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Yt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Fn.makeRotationFromQuaternion(t),this.applyMatrix4(Fn),this}rotateX(t){return Fn.makeRotationX(t),this.applyMatrix4(Fn),this}rotateY(t){return Fn.makeRotationY(t),this.applyMatrix4(Fn),this}rotateZ(t){return Fn.makeRotationZ(t),this.applyMatrix4(Fn),this}translate(t,e,i){return Fn.makeTranslation(t,e,i),this.applyMatrix4(Fn),this}scale(t,e,i){return Fn.makeScale(t,e,i),this.applyMatrix4(Fn),this}lookAt(t){return oc.lookAt(t),oc.updateMatrix(),this.applyMatrix4(oc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(cr).negate(),this.translate(cr.x,cr.y,cr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new me(i,3))}else{for(let i=0,s=e.count;i<s;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new zi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];Rn.setFromBufferAttribute(r),this.morphTargetsRelative?(je.addVectors(this.boundingBox.min,Rn.min),this.boundingBox.expandByPoint(je),je.addVectors(this.boundingBox.max,Rn.max),this.boundingBox.expandByPoint(je)):(this.boundingBox.expandByPoint(Rn.min),this.boundingBox.expandByPoint(Rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Fi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(t){let i=this.boundingSphere.center;if(Rn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];to.setFromBufferAttribute(a),this.morphTargetsRelative?(je.addVectors(Rn.min,to.min),Rn.expandByPoint(je),je.addVectors(Rn.max,to.max),Rn.expandByPoint(je)):(Rn.expandByPoint(to.min),Rn.expandByPoint(to.max))}Rn.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)je.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(je));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,d=a.count;c<d;c++)je.fromBufferAttribute(a,c),l&&(cr.fromBufferAttribute(t,c),je.add(cr)),s=Math.max(s,i.distanceToSquared(je))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Zt(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let C=0;C<i.count;C++)a[C]=new P,l[C]=new P;let c=new P,d=new P,h=new P,u=new bt,p=new bt,g=new bt,y=new P,m=new P;function f(C,_,b){c.fromBufferAttribute(i,C),d.fromBufferAttribute(i,_),h.fromBufferAttribute(i,b),u.fromBufferAttribute(r,C),p.fromBufferAttribute(r,_),g.fromBufferAttribute(r,b),d.sub(c),h.sub(c),p.sub(u),g.sub(u);let A=1/(p.x*g.y-g.x*p.y);isFinite(A)&&(y.copy(d).multiplyScalar(g.y).addScaledVector(h,-p.y).multiplyScalar(A),m.copy(h).multiplyScalar(p.x).addScaledVector(d,-g.x).multiplyScalar(A),a[C].add(y),a[_].add(y),a[b].add(y),l[C].add(m),l[_].add(m),l[b].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let C=0,_=M.length;C<_;++C){let b=M[C],A=b.start,D=b.count;for(let I=A,z=A+D;I<z;I+=3)f(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let v=new P,x=new P,w=new P,E=new P;function S(C){w.fromBufferAttribute(s,C),E.copy(w);let _=a[C];v.copy(_),v.sub(w.multiplyScalar(w.dot(_))).normalize(),x.crossVectors(E,_);let A=x.dot(l[C])<0?-1:1;o.setXYZW(C,v.x,v.y,v.z,A)}for(let C=0,_=M.length;C<_;++C){let b=M[C],A=b.start,D=b.count;for(let I=A,z=A+D;I<z;I+=3)S(t.getX(I+0)),S(t.getX(I+1)),S(t.getX(I+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Zt(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);let s=new P,r=new P,o=new P,a=new P,l=new P,c=new P,d=new P,h=new P;if(t)for(let u=0,p=t.count;u<p;u+=3){let g=t.getX(u+0),y=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,y),o.fromBufferAttribute(e,m),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),a.fromBufferAttribute(i,g),l.fromBufferAttribute(i,y),c.fromBufferAttribute(i,m),a.add(d),l.add(d),c.add(d),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(y,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,p=e.count;u<p;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)je.fromBufferAttribute(t,e),je.normalize(),t.setXYZ(e,je.x,je.y,je.z)}toNonIndexed(){function t(a,l){let c=a.array,d=a.itemSize,h=a.normalized,u=new c.constructor(l.length*d),p=0,g=0;for(let y=0,m=l.length;y<m;y++){a.isInterleavedBufferAttribute?p=l[y]*a.data.stride+a.offset:p=l[y]*d;for(let f=0;f<d;f++)u[g++]=c[p++]}return new Zt(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let d=0,h=c.length;d<h;d++){let u=c[d],p=t(u,i);l.push(p)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let h=0,u=c.length;h<u;h++){let p=c[h];d.push(p.toJSON(t.data))}d.length>0&&(s[l]=d,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone(e));let s=t.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(e))}let r=t.morphAttributes;for(let c in r){let d=[],h=r[c];for(let u=0,p=h.length;u<p;u++)d.push(h[u].clone(e));this.morphAttributes[c]=d}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,d=o.length;c<d;c++){let h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Xd=new Jt,bs=new mo,Ko=new Fi,qd=new P,$o=new P,Zo=new P,Jo=new P,ac=new P,jo=new P,Yd=new P,Qo=new P,mt=class extends Qe{constructor(t=new Me,e=new ve){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){jo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let d=a[l],h=r[l];d!==0&&(ac.fromBufferAttribute(h,t),o?jo.addScaledVector(ac,d):jo.addScaledVector(ac.sub(e),d))}e.add(jo)}return e}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ko.copy(i.boundingSphere),Ko.applyMatrix4(r),bs.copy(t.ray).recast(t.near),!(Ko.containsPoint(bs.origin)===!1&&(bs.intersectSphere(Ko,qd)===null||bs.origin.distanceToSquared(qd)>(t.far-t.near)**2))&&(Xd.copy(r).invert(),bs.copy(t.ray).applyMatrix4(Xd),!(i.boundingBox!==null&&bs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,bs)))}_computeIntersections(t,e,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,y=u.length;g<y;g++){let m=u[g],f=o[m.materialIndex],M=Math.max(m.start,p.start),v=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let x=M,w=v;x<w;x+=3){let E=a.getX(x),S=a.getX(x+1),C=a.getX(x+2);s=ta(this,f,t,i,c,d,h,E,S,C),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),y=Math.min(a.count,p.start+p.count);for(let m=g,f=y;m<f;m+=3){let M=a.getX(m),v=a.getX(m+1),x=a.getX(m+2);s=ta(this,o,t,i,c,d,h,M,v,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,y=u.length;g<y;g++){let m=u[g],f=o[m.materialIndex],M=Math.max(m.start,p.start),v=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let x=M,w=v;x<w;x+=3){let E=x,S=x+1,C=x+2;s=ta(this,f,t,i,c,d,h,E,S,C),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),y=Math.min(l.count,p.start+p.count);for(let m=g,f=y;m<f;m+=3){let M=m,v=m+1,x=m+2;s=ta(this,o,t,i,c,d,h,M,v,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function Om(n,t,e,i,s,r,o,a){let l;if(t.side===en?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,t.side===Li,a),l===null)return null;Qo.copy(a),Qo.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Qo);return c<e.near||c>e.far?null:{distance:c,point:Qo.clone(),object:n}}function ta(n,t,e,i,s,r,o,a,l,c){n.getVertexPosition(a,$o),n.getVertexPosition(l,Zo),n.getVertexPosition(c,Jo);let d=Om(n,t,e,i,$o,Zo,Jo,Yd);if(d){let h=new P;is.getBarycoord(Yd,$o,Zo,Jo,h),s&&(d.uv=is.getInterpolatedAttribute(s,a,l,c,h,new bt)),r&&(d.uv1=is.getInterpolatedAttribute(r,a,l,c,h,new bt)),o&&(d.normal=is.getInterpolatedAttribute(o,a,l,c,h,new P),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new P,materialIndex:0};is.getNormal($o,Zo,Jo,u.normal),d.face=u,d.barycoord=h}return d}var Ne=class n extends Me{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],d=[],h=[],u=0,p=0;g("z","y","x",-1,-1,i,e,t,o,r,0),g("z","y","x",1,-1,i,e,-t,o,r,1),g("x","z","y",1,1,t,i,e,s,o,2),g("x","z","y",1,-1,t,i,-e,s,o,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new me(c,3)),this.setAttribute("normal",new me(d,3)),this.setAttribute("uv",new me(h,2));function g(y,m,f,M,v,x,w,E,S,C,_){let b=x/S,A=w/C,D=x/2,I=w/2,z=E/2,U=S+1,N=C+1,W=0,F=0,Y=new P;for(let Q=0;Q<N;Q++){let ct=Q*A-I;for(let Mt=0;Mt<U;Mt++){let Lt=Mt*b-D;Y[y]=Lt*M,Y[m]=ct*v,Y[f]=z,c.push(Y.x,Y.y,Y.z),Y[y]=0,Y[m]=0,Y[f]=E>0?1:-1,d.push(Y.x,Y.y,Y.z),h.push(Mt/S),h.push(1-Q/C),W+=1}}for(let Q=0;Q<C;Q++)for(let ct=0;ct<S;ct++){let Mt=u+ct+U*Q,Lt=u+ct+U*(Q+1),$=u+(ct+1)+U*(Q+1),it=u+(ct+1)+U*Q;l.push(Mt,Lt,it),l.push(Lt,$,it),F+=6}a.addGroup(p,F,_),p+=F,u+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Ar(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function mn(n){let t={};for(let e=0;e<n.length;e++){let i=Ar(n[e]);for(let s in i)t[s]=i[s]}return t}function km(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Yf(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}var Bm={clone:Ar,merge:mn},Hm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,nn=class extends Jn{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Hm,this.fragmentShader=Vm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ar(t.uniforms),this.uniformsGroups=km(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},Ra=class extends Qe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Jt,this.projectionMatrix=new Jt,this.projectionMatrixInverse=new Jt,this.coordinateSystem=Ii}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},es=new P,Kd=new bt,$d=new bt,un=class extends Ra{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=lu*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Hl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return lu*2*Math.atan(Math.tan(Hl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){es.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(es.x,es.y).multiplyScalar(-t/es.z),es.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(es.x,es.y).multiplyScalar(-t/es.z)}getViewSize(t,e){return this.getViewBounds(t,Kd,$d),e.subVectors($d,Kd)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Hl*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},ur=-90,hr=1,du=class extends Qe{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new un(ur,hr,t,e);s.layers=this.layers,this.add(s);let r=new un(ur,hr,t,e);r.layers=this.layers,this.add(r);let o=new un(ur,hr,t,e);o.layers=this.layers,this.add(o);let a=new un(ur,hr,t,e);a.layers=this.layers,this.add(a);let l=new un(ur,hr,t,e);l.layers=this.layers,this.add(l);let c=new un(ur,hr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Ii)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ma)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,d]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let y=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,l),t.setRenderTarget(i,4,s),t.render(e,c),i.texture.generateMipmaps=y,t.setRenderTarget(i,5,s),t.render(e,d),t.setRenderTarget(h,u,p),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Ca=class extends bn{constructor(t,e,i,s,r,o,a,l,c,d){t=t!==void 0?t:[],e=e!==void 0?e:Er,super(t,e,i,s,r,o,a,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},fu=class extends Ni{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Ca(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:On}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ne(5,5,5),r=new nn({name:"CubemapFromEquirect",uniforms:Ar(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:en,blending:ss});r.uniforms.tEquirect.value=e;let o=new mt(s,r),a=e.minFilter;return e.minFilter===Pi&&(e.minFilter=On),new du(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,i,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}},lc=new P,Gm=new P,Wm=new Yt,Ci=class{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=lc.subVectors(i,e).cross(Gm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(lc),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Wm.getNormalMatrix(t),s=this.coplanarPoint(lc).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Es=new Fi,ea=new P,go=class{constructor(t=new Ci,e=new Ci,i=new Ci,s=new Ci,r=new Ci,o=new Ci){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Ii){let i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],d=s[5],h=s[6],u=s[7],p=s[8],g=s[9],y=s[10],m=s[11],f=s[12],M=s[13],v=s[14],x=s[15];if(i[0].setComponents(l-r,u-c,m-p,x-f).normalize(),i[1].setComponents(l+r,u+c,m+p,x+f).normalize(),i[2].setComponents(l+o,u+d,m+g,x+M).normalize(),i[3].setComponents(l-o,u-d,m-g,x-M).normalize(),i[4].setComponents(l-a,u-h,m-y,x-v).normalize(),e===Ii)i[5].setComponents(l+a,u+h,m+y,x+v).normalize();else if(e===Ma)i[5].setComponents(a,h,y,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Es.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Es.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Es)}intersectsSprite(t){return Es.center.set(0,0,0),Es.radius=.7071067811865476,Es.applyMatrix4(t.matrixWorld),this.intersectsSphere(Es)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(ea.x=s.normal.x>0?t.max.x:t.min.x,ea.y=s.normal.y>0?t.max.y:t.min.y,ea.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ea)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Kf(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Xm(n){let t=new WeakMap;function e(a,l){let c=a.array,d=a.usage,h=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,d),a.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function i(a,l,c){let d=l.array,h=l.updateRanges;if(n.bindBuffer(c,a),h.length===0)n.bufferSubData(c,0,d);else{h.sort((p,g)=>p.start-g.start);let u=0;for(let p=1;p<h.length;p++){let g=h[u],y=h[p];y.start<=g.start+g.count+1?g.count=Math.max(g.count,y.start+y.count-g.start):(++u,h[u]=y)}h.length=u+1;for(let p=0,g=h.length;p<g;p++){let y=h[p];n.bufferSubData(c,y.start*d.BYTES_PER_ELEMENT,d,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(n.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let d=t.get(a);(!d||d.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var ue=class n extends Me{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(s),c=a+1,d=l+1,h=t/a,u=e/l,p=[],g=[],y=[],m=[];for(let f=0;f<d;f++){let M=f*u-o;for(let v=0;v<c;v++){let x=v*h-r;g.push(x,-M,0),y.push(0,0,1),m.push(v/a),m.push(1-f/l)}}for(let f=0;f<l;f++)for(let M=0;M<a;M++){let v=M+c*f,x=M+c*(f+1),w=M+1+c*(f+1),E=M+1+c*f;p.push(v,x,E),p.push(x,w,E)}this.setIndex(p),this.setAttribute("position",new me(g,3)),this.setAttribute("normal",new me(y,3)),this.setAttribute("uv",new me(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}},qm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ym=`#ifdef USE_ALPHAHASH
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
#endif`,Km=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$m=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Zm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Jm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,jm=`#ifdef USE_AOMAP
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
#endif`,Qm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,tg=`#ifdef USE_BATCHING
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
#endif`,eg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ng=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ig=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,sg=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,rg=`#ifdef USE_IRIDESCENCE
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
#endif`,og=`#ifdef USE_BUMPMAP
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
#endif`,ag=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,lg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,cg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ug=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,hg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,dg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,fg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,pg=`#if defined( USE_COLOR_ALPHA )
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
#endif`,mg=`#define PI 3.141592653589793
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
} // validated`,gg=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,yg=`vec3 transformedNormal = objectNormal;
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
#endif`,xg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,vg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,_g=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Mg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,bg="gl_FragColor = linearToOutputTexel( gl_FragColor );",Eg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Sg=`#ifdef USE_ENVMAP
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
#endif`,wg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Tg=`#ifdef USE_ENVMAP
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
#endif`,Ag=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Rg=`#ifdef USE_ENVMAP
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
#endif`,Cg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Pg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ig=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Dg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Lg=`#ifdef USE_GRADIENTMAP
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
}`,Ug=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ng=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,zg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Fg=`uniform bool receiveShadow;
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
#endif`,Og=`#ifdef USE_ENVMAP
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
#endif`,kg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Bg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Hg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Vg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Gg=`PhysicalMaterial material;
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
#endif`,Wg=`struct PhysicalMaterial {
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
}`,Xg=`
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
#endif`,qg=`#if defined( RE_IndirectDiffuse )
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
#endif`,Yg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Kg=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,$g=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Zg=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jg=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,jg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Qg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ty=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,ey=`#if defined( USE_POINTS_UV )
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
#endif`,ny=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,iy=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,sy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ry=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,oy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ay=`#ifdef USE_MORPHTARGETS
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
#endif`,ly=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,cy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,uy=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,hy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,dy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,py=`#ifdef USE_NORMALMAP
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
#endif`,my=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,gy=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,yy=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xy=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,vy=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,_y=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,My=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,by=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ey=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Sy=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,wy=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ty=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ay=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Ry=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Cy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Py=`float getShadowMask() {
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
}`,Iy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Dy=`#ifdef USE_SKINNING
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
#endif`,Ly=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Uy=`#ifdef USE_SKINNING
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
#endif`,Ny=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,zy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Fy=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Oy=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,ky=`#ifdef USE_TRANSMISSION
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
#endif`,By=`#ifdef USE_TRANSMISSION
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
#endif`,Hy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Vy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Gy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Wy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Xy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,qy=`uniform sampler2D t2D;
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
}`,Yy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ky=`#ifdef ENVMAP_TYPE_CUBE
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
}`,$y=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Zy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jy=`#include <common>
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
}`,jy=`#if DEPTH_PACKING == 3200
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
}`,Qy=`#define DISTANCE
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
}`,tx=`#define DISTANCE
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
}`,ex=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,nx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ix=`uniform float scale;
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
}`,sx=`uniform vec3 diffuse;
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
}`,rx=`#include <common>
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
}`,ox=`uniform vec3 diffuse;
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
}`,ax=`#define LAMBERT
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
}`,lx=`#define LAMBERT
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
}`,cx=`#define MATCAP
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
}`,ux=`#define MATCAP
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
}`,hx=`#define NORMAL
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
}`,dx=`#define NORMAL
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
}`,fx=`#define PHONG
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
}`,px=`#define PHONG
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
}`,mx=`#define STANDARD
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
}`,gx=`#define STANDARD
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
}`,yx=`#define TOON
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
}`,xx=`#define TOON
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
}`,vx=`uniform float size;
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
}`,_x=`uniform vec3 diffuse;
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
}`,Mx=`#include <common>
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
}`,bx=`uniform vec3 color;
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
}`,Ex=`uniform float rotation;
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
}`,Sx=`uniform vec3 diffuse;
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
}`,$t={alphahash_fragment:qm,alphahash_pars_fragment:Ym,alphamap_fragment:Km,alphamap_pars_fragment:$m,alphatest_fragment:Zm,alphatest_pars_fragment:Jm,aomap_fragment:jm,aomap_pars_fragment:Qm,batching_pars_vertex:tg,batching_vertex:eg,begin_vertex:ng,beginnormal_vertex:ig,bsdfs:sg,iridescence_fragment:rg,bumpmap_pars_fragment:og,clipping_planes_fragment:ag,clipping_planes_pars_fragment:lg,clipping_planes_pars_vertex:cg,clipping_planes_vertex:ug,color_fragment:hg,color_pars_fragment:dg,color_pars_vertex:fg,color_vertex:pg,common:mg,cube_uv_reflection_fragment:gg,defaultnormal_vertex:yg,displacementmap_pars_vertex:xg,displacementmap_vertex:vg,emissivemap_fragment:_g,emissivemap_pars_fragment:Mg,colorspace_fragment:bg,colorspace_pars_fragment:Eg,envmap_fragment:Sg,envmap_common_pars_fragment:wg,envmap_pars_fragment:Tg,envmap_pars_vertex:Ag,envmap_physical_pars_fragment:Og,envmap_vertex:Rg,fog_vertex:Cg,fog_pars_vertex:Pg,fog_fragment:Ig,fog_pars_fragment:Dg,gradientmap_pars_fragment:Lg,lightmap_pars_fragment:Ug,lights_lambert_fragment:Ng,lights_lambert_pars_fragment:zg,lights_pars_begin:Fg,lights_toon_fragment:kg,lights_toon_pars_fragment:Bg,lights_phong_fragment:Hg,lights_phong_pars_fragment:Vg,lights_physical_fragment:Gg,lights_physical_pars_fragment:Wg,lights_fragment_begin:Xg,lights_fragment_maps:qg,lights_fragment_end:Yg,logdepthbuf_fragment:Kg,logdepthbuf_pars_fragment:$g,logdepthbuf_pars_vertex:Zg,logdepthbuf_vertex:Jg,map_fragment:jg,map_pars_fragment:Qg,map_particle_fragment:ty,map_particle_pars_fragment:ey,metalnessmap_fragment:ny,metalnessmap_pars_fragment:iy,morphinstance_vertex:sy,morphcolor_vertex:ry,morphnormal_vertex:oy,morphtarget_pars_vertex:ay,morphtarget_vertex:ly,normal_fragment_begin:cy,normal_fragment_maps:uy,normal_pars_fragment:hy,normal_pars_vertex:dy,normal_vertex:fy,normalmap_pars_fragment:py,clearcoat_normal_fragment_begin:my,clearcoat_normal_fragment_maps:gy,clearcoat_pars_fragment:yy,iridescence_pars_fragment:xy,opaque_fragment:vy,packing:_y,premultiplied_alpha_fragment:My,project_vertex:by,dithering_fragment:Ey,dithering_pars_fragment:Sy,roughnessmap_fragment:wy,roughnessmap_pars_fragment:Ty,shadowmap_pars_fragment:Ay,shadowmap_pars_vertex:Ry,shadowmap_vertex:Cy,shadowmask_pars_fragment:Py,skinbase_vertex:Iy,skinning_pars_vertex:Dy,skinning_vertex:Ly,skinnormal_vertex:Uy,specularmap_fragment:Ny,specularmap_pars_fragment:zy,tonemapping_fragment:Fy,tonemapping_pars_fragment:Oy,transmission_fragment:ky,transmission_pars_fragment:By,uv_pars_fragment:Hy,uv_pars_vertex:Vy,uv_vertex:Gy,worldpos_vertex:Wy,background_vert:Xy,background_frag:qy,backgroundCube_vert:Yy,backgroundCube_frag:Ky,cube_vert:$y,cube_frag:Zy,depth_vert:Jy,depth_frag:jy,distanceRGBA_vert:Qy,distanceRGBA_frag:tx,equirect_vert:ex,equirect_frag:nx,linedashed_vert:ix,linedashed_frag:sx,meshbasic_vert:rx,meshbasic_frag:ox,meshlambert_vert:ax,meshlambert_frag:lx,meshmatcap_vert:cx,meshmatcap_frag:ux,meshnormal_vert:hx,meshnormal_frag:dx,meshphong_vert:fx,meshphong_frag:px,meshphysical_vert:mx,meshphysical_frag:gx,meshtoon_vert:yx,meshtoon_frag:xx,points_vert:vx,points_frag:_x,shadow_vert:Mx,shadow_frag:bx,sprite_vert:Ex,sprite_frag:Sx},lt={common:{diffuse:{value:new rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Yt}},envmap:{envMap:{value:null},envMapRotation:{value:new Yt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Yt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Yt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Yt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Yt},normalScale:{value:new bt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Yt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Yt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Yt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Yt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0},uvTransform:{value:new Yt}},sprite:{diffuse:{value:new rt(16777215)},opacity:{value:1},center:{value:new bt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}}},li={basic:{uniforms:mn([lt.common,lt.specularmap,lt.envmap,lt.aomap,lt.lightmap,lt.fog]),vertexShader:$t.meshbasic_vert,fragmentShader:$t.meshbasic_frag},lambert:{uniforms:mn([lt.common,lt.specularmap,lt.envmap,lt.aomap,lt.lightmap,lt.emissivemap,lt.bumpmap,lt.normalmap,lt.displacementmap,lt.fog,lt.lights,{emissive:{value:new rt(0)}}]),vertexShader:$t.meshlambert_vert,fragmentShader:$t.meshlambert_frag},phong:{uniforms:mn([lt.common,lt.specularmap,lt.envmap,lt.aomap,lt.lightmap,lt.emissivemap,lt.bumpmap,lt.normalmap,lt.displacementmap,lt.fog,lt.lights,{emissive:{value:new rt(0)},specular:{value:new rt(1118481)},shininess:{value:30}}]),vertexShader:$t.meshphong_vert,fragmentShader:$t.meshphong_frag},standard:{uniforms:mn([lt.common,lt.envmap,lt.aomap,lt.lightmap,lt.emissivemap,lt.bumpmap,lt.normalmap,lt.displacementmap,lt.roughnessmap,lt.metalnessmap,lt.fog,lt.lights,{emissive:{value:new rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag},toon:{uniforms:mn([lt.common,lt.aomap,lt.lightmap,lt.emissivemap,lt.bumpmap,lt.normalmap,lt.displacementmap,lt.gradientmap,lt.fog,lt.lights,{emissive:{value:new rt(0)}}]),vertexShader:$t.meshtoon_vert,fragmentShader:$t.meshtoon_frag},matcap:{uniforms:mn([lt.common,lt.bumpmap,lt.normalmap,lt.displacementmap,lt.fog,{matcap:{value:null}}]),vertexShader:$t.meshmatcap_vert,fragmentShader:$t.meshmatcap_frag},points:{uniforms:mn([lt.points,lt.fog]),vertexShader:$t.points_vert,fragmentShader:$t.points_frag},dashed:{uniforms:mn([lt.common,lt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$t.linedashed_vert,fragmentShader:$t.linedashed_frag},depth:{uniforms:mn([lt.common,lt.displacementmap]),vertexShader:$t.depth_vert,fragmentShader:$t.depth_frag},normal:{uniforms:mn([lt.common,lt.bumpmap,lt.normalmap,lt.displacementmap,{opacity:{value:1}}]),vertexShader:$t.meshnormal_vert,fragmentShader:$t.meshnormal_frag},sprite:{uniforms:mn([lt.sprite,lt.fog]),vertexShader:$t.sprite_vert,fragmentShader:$t.sprite_frag},background:{uniforms:{uvTransform:{value:new Yt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$t.background_vert,fragmentShader:$t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Yt}},vertexShader:$t.backgroundCube_vert,fragmentShader:$t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$t.cube_vert,fragmentShader:$t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$t.equirect_vert,fragmentShader:$t.equirect_frag},distanceRGBA:{uniforms:mn([lt.common,lt.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$t.distanceRGBA_vert,fragmentShader:$t.distanceRGBA_frag},shadow:{uniforms:mn([lt.lights,lt.fog,{color:{value:new rt(0)},opacity:{value:1}}]),vertexShader:$t.shadow_vert,fragmentShader:$t.shadow_frag}};li.physical={uniforms:mn([li.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Yt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Yt},clearcoatNormalScale:{value:new bt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Yt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Yt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Yt},sheen:{value:0},sheenColor:{value:new rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Yt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Yt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Yt},transmissionSamplerSize:{value:new bt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Yt},attenuationDistance:{value:0},attenuationColor:{value:new rt(0)},specularColor:{value:new rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Yt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Yt},anisotropyVector:{value:new bt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Yt}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag};var na={r:0,b:0,g:0},Ss=new yn,wx=new Jt;function Tx(n,t,e,i,s,r,o){let a=new rt(0),l=r===!0?0:1,c,d,h=null,u=0,p=null;function g(M){let v=M.isScene===!0?M.background:null;return v&&v.isTexture&&(v=(M.backgroundBlurriness>0?e:t).get(v)),v}function y(M){let v=!1,x=g(M);x===null?f(a,l):x&&x.isColor&&(f(x,1),v=!0);let w=n.xr.getEnvironmentBlendMode();w==="additive"?i.buffers.color.setClear(0,0,0,1,o):w==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||v)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(M,v){let x=g(v);x&&(x.isCubeTexture||x.mapping===Ka)?(d===void 0&&(d=new mt(new Ne(1,1,1),new nn({name:"BackgroundCubeMaterial",uniforms:Ar(li.backgroundCube.uniforms),vertexShader:li.backgroundCube.vertexShader,fragmentShader:li.backgroundCube.fragmentShader,side:en,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(w,E,S){this.matrixWorld.copyPosition(S.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Ss.copy(v.backgroundRotation),Ss.x*=-1,Ss.y*=-1,Ss.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(Ss.y*=-1,Ss.z*=-1),d.material.uniforms.envMap.value=x,d.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(wx.makeRotationFromEuler(Ss)),d.material.toneMapped=oe.getTransfer(x.colorSpace)!==ge,(h!==x||u!==x.version||p!==n.toneMapping)&&(d.material.needsUpdate=!0,h=x,u=x.version,p=n.toneMapping),d.layers.enableAll(),M.unshift(d,d.geometry,d.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new mt(new ue(2,2),new nn({name:"BackgroundMaterial",uniforms:Ar(li.background.uniforms),vertexShader:li.background.vertexShader,fragmentShader:li.background.fragmentShader,side:Li,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=oe.getTransfer(x.colorSpace)!==ge,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,h=x,u=x.version,p=n.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function f(M,v){M.getRGB(na,Yf(n)),i.buffers.color.setClear(na.r,na.g,na.b,v,o)}return{getClearColor:function(){return a},setClearColor:function(M,v=1){a.set(M),l=v,f(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,f(a,l)},render:y,addToRenderList:m}}function Ax(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=u(null),r=s,o=!1;function a(b,A,D,I,z){let U=!1,N=h(I,D,A);r!==N&&(r=N,c(r.object)),U=p(b,I,D,z),U&&g(b,I,D,z),z!==null&&t.update(z,n.ELEMENT_ARRAY_BUFFER),(U||o)&&(o=!1,x(b,A,D,I),z!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function l(){return n.createVertexArray()}function c(b){return n.bindVertexArray(b)}function d(b){return n.deleteVertexArray(b)}function h(b,A,D){let I=D.wireframe===!0,z=i[b.id];z===void 0&&(z={},i[b.id]=z);let U=z[A.id];U===void 0&&(U={},z[A.id]=U);let N=U[I];return N===void 0&&(N=u(l()),U[I]=N),N}function u(b){let A=[],D=[],I=[];for(let z=0;z<e;z++)A[z]=0,D[z]=0,I[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:D,attributeDivisors:I,object:b,attributes:{},index:null}}function p(b,A,D,I){let z=r.attributes,U=A.attributes,N=0,W=D.getAttributes();for(let F in W)if(W[F].location>=0){let Q=z[F],ct=U[F];if(ct===void 0&&(F==="instanceMatrix"&&b.instanceMatrix&&(ct=b.instanceMatrix),F==="instanceColor"&&b.instanceColor&&(ct=b.instanceColor)),Q===void 0||Q.attribute!==ct||ct&&Q.data!==ct.data)return!0;N++}return r.attributesNum!==N||r.index!==I}function g(b,A,D,I){let z={},U=A.attributes,N=0,W=D.getAttributes();for(let F in W)if(W[F].location>=0){let Q=U[F];Q===void 0&&(F==="instanceMatrix"&&b.instanceMatrix&&(Q=b.instanceMatrix),F==="instanceColor"&&b.instanceColor&&(Q=b.instanceColor));let ct={};ct.attribute=Q,Q&&Q.data&&(ct.data=Q.data),z[F]=ct,N++}r.attributes=z,r.attributesNum=N,r.index=I}function y(){let b=r.newAttributes;for(let A=0,D=b.length;A<D;A++)b[A]=0}function m(b){f(b,0)}function f(b,A){let D=r.newAttributes,I=r.enabledAttributes,z=r.attributeDivisors;D[b]=1,I[b]===0&&(n.enableVertexAttribArray(b),I[b]=1),z[b]!==A&&(n.vertexAttribDivisor(b,A),z[b]=A)}function M(){let b=r.newAttributes,A=r.enabledAttributes;for(let D=0,I=A.length;D<I;D++)A[D]!==b[D]&&(n.disableVertexAttribArray(D),A[D]=0)}function v(b,A,D,I,z,U,N){N===!0?n.vertexAttribIPointer(b,A,D,z,U):n.vertexAttribPointer(b,A,D,I,z,U)}function x(b,A,D,I){y();let z=I.attributes,U=D.getAttributes(),N=A.defaultAttributeValues;for(let W in U){let F=U[W];if(F.location>=0){let Y=z[W];if(Y===void 0&&(W==="instanceMatrix"&&b.instanceMatrix&&(Y=b.instanceMatrix),W==="instanceColor"&&b.instanceColor&&(Y=b.instanceColor)),Y!==void 0){let Q=Y.normalized,ct=Y.itemSize,Mt=t.get(Y);if(Mt===void 0)continue;let Lt=Mt.buffer,$=Mt.type,it=Mt.bytesPerElement,yt=$===n.INT||$===n.UNSIGNED_INT||Y.gpuType===Ju;if(Y.isInterleavedBufferAttribute){let at=Y.data,Nt=at.stride,Ht=Y.offset;if(at.isInstancedInterleavedBuffer){for(let Wt=0;Wt<F.locationSize;Wt++)f(F.location+Wt,at.meshPerAttribute);b.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let Wt=0;Wt<F.locationSize;Wt++)m(F.location+Wt);n.bindBuffer(n.ARRAY_BUFFER,Lt);for(let Wt=0;Wt<F.locationSize;Wt++)v(F.location+Wt,ct/F.locationSize,$,Q,Nt*it,(Ht+ct/F.locationSize*Wt)*it,yt)}else{if(Y.isInstancedBufferAttribute){for(let at=0;at<F.locationSize;at++)f(F.location+at,Y.meshPerAttribute);b.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let at=0;at<F.locationSize;at++)m(F.location+at);n.bindBuffer(n.ARRAY_BUFFER,Lt);for(let at=0;at<F.locationSize;at++)v(F.location+at,ct/F.locationSize,$,Q,ct*it,ct/F.locationSize*at*it,yt)}}else if(N!==void 0){let Q=N[W];if(Q!==void 0)switch(Q.length){case 2:n.vertexAttrib2fv(F.location,Q);break;case 3:n.vertexAttrib3fv(F.location,Q);break;case 4:n.vertexAttrib4fv(F.location,Q);break;default:n.vertexAttrib1fv(F.location,Q)}}}}M()}function w(){C();for(let b in i){let A=i[b];for(let D in A){let I=A[D];for(let z in I)d(I[z].object),delete I[z];delete A[D]}delete i[b]}}function E(b){if(i[b.id]===void 0)return;let A=i[b.id];for(let D in A){let I=A[D];for(let z in I)d(I[z].object),delete I[z];delete A[D]}delete i[b.id]}function S(b){for(let A in i){let D=i[A];if(D[b.id]===void 0)continue;let I=D[b.id];for(let z in I)d(I[z].object),delete I[z];delete D[b.id]}}function C(){_(),o=!0,r!==s&&(r=s,c(r.object))}function _(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:_,dispose:w,releaseStatesOfGeometry:E,releaseStatesOfProgram:S,initAttributes:y,enableAttribute:m,disableUnusedAttributes:M}}function Rx(n,t,e){let i;function s(c){i=c}function r(c,d){n.drawArrays(i,c,d),e.update(d,i,1)}function o(c,d,h){h!==0&&(n.drawArraysInstanced(i,c,d,h),e.update(d,i,h))}function a(c,d,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,d,0,h);let p=0;for(let g=0;g<h;g++)p+=d[g];e.update(p,i,1)}function l(c,d,h,u){if(h===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)o(c[g],d[g],u[g]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,d,0,u,0,h);let g=0;for(let y=0;y<h;y++)g+=d[y]*u[y];e.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Cx(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let S=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(S.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(S){return!(S!==Zn&&i.convert(S)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(S){let C=S===Mo&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(S!==Ui&&i.convert(S)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&S!==hi&&!C)}function l(S){if(S==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";S="mediump"}return S==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",d=l(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let h=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),v=n.getParameter(n.MAX_VARYING_VECTORS),x=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),w=g>0,E=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:u,maxTextures:p,maxVertexTextures:g,maxTextureSize:y,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:M,maxVaryings:v,maxFragmentUniforms:x,vertexTextures:w,maxSamples:E}}function Px(n){let t=this,e=null,i=0,s=!1,r=!1,o=new Ci,a=new Yt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){let p=h.length!==0||u||i!==0||s;return s=u,i=h.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){e=d(h,u,0)},this.setState=function(h,u,p){let g=h.clippingPlanes,y=h.clipIntersection,m=h.clipShadows,f=n.get(h);if(!s||g===null||g.length===0||r&&!m)r?d(null):c();else{let M=r?0:i,v=M*4,x=f.clippingState||null;l.value=x,x=d(g,u,v,p);for(let w=0;w!==v;++w)x[w]=e[w];f.clippingState=x,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function d(h,u,p,g){let y=h!==null?h.length:0,m=null;if(y!==0){if(m=l.value,g!==!0||m===null){let f=p+y*4,M=u.matrixWorldInverse;a.getNormalMatrix(M),(m===null||m.length<f)&&(m=new Float32Array(f));for(let v=0,x=p;v!==y;++v,x+=4)o.copy(h[v]).applyMatrix4(M,a),o.normal.toArray(m,x),m[x+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,m}}function Ix(n){let t=new WeakMap;function e(o,a){return a===Ic?o.mapping=Er:a===Dc&&(o.mapping=Sr),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===Ic||a===Dc)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new fu(l.height);return c.fromEquirectangularTexture(n,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}var Pa=class extends Ra{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,o=i+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=d*this.view.offsetY,l=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},xr=4,Zd=[.125,.215,.35,.446,.526,.582],Rs=20,cc=new Pa,Jd=new rt,uc=null,hc=0,dc=0,fc=!1,Ts=(1+Math.sqrt(5))/2,dr=1/Ts,jd=[new P(-Ts,dr,0),new P(Ts,dr,0),new P(-dr,0,Ts),new P(dr,0,Ts),new P(0,Ts,-dr),new P(0,Ts,dr),new P(-1,1,-1),new P(1,1,-1),new P(-1,1,1),new P(1,1,1)],Ia=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100){uc=this._renderer.getRenderTarget(),hc=this._renderer.getActiveCubeFace(),dc=this._renderer.getActiveMipmapLevel(),fc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ef(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=tf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(uc,hc,dc),this._renderer.xr.enabled=fc,t.scissorTest=!1,ia(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Er||t.mapping===Sr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),uc=this._renderer.getRenderTarget(),hc=this._renderer.getActiveCubeFace(),dc=this._renderer.getActiveMipmapLevel(),fc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:On,minFilter:On,generateMipmaps:!1,type:Mo,format:Zn,colorSpace:Dr,depthBuffer:!1},s=Qd(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Qd(t,e,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Dx(r)),this._blurMaterial=Lx(r,t,e)}return s}_compileMaterial(t){let e=new mt(this._lodPlanes[0],t);this._renderer.compile(e,cc)}_sceneToCubeUV(t,e,i,s){let a=new un(90,1,e,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,u=d.toneMapping;d.getClearColor(Jd),d.toneMapping=rs,d.autoClear=!1;let p=new ve({name:"PMREM.Background",side:en,depthWrite:!1,depthTest:!1}),g=new mt(new Ne,p),y=!1,m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,y=!0):(p.color.copy(Jd),y=!0);for(let f=0;f<6;f++){let M=f%3;M===0?(a.up.set(0,l[f],0),a.lookAt(c[f],0,0)):M===1?(a.up.set(0,0,l[f]),a.lookAt(0,c[f],0)):(a.up.set(0,l[f],0),a.lookAt(0,0,c[f]));let v=this._cubeSize;ia(s,M*v,f>2?v:0,v,v),d.setRenderTarget(s),y&&d.render(g,a),d.render(t,a)}g.geometry.dispose(),g.material.dispose(),d.toneMapping=u,d.autoClear=h,t.background=m}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===Er||t.mapping===Sr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=ef()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=tf());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new mt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;ia(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(o,cc)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=jd[(s-r-1)%jd.length];this._blur(t,r-1,r,o,a)}e.autoClear=i}_blur(t,e,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let d=3,h=new mt(this._lodPlanes[s],c),u=c.uniforms,p=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Rs-1),y=r/g,m=isFinite(r)?1+Math.floor(d*y):Rs;m>Rs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Rs}`);let f=[],M=0;for(let S=0;S<Rs;++S){let C=S/y,_=Math.exp(-C*C/2);f.push(_),S===0?M+=_:S<m&&(M+=2*_)}for(let S=0;S<f.length;S++)f[S]=f[S]/M;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=f,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);let{_lodMax:v}=this;u.dTheta.value=g,u.mipInt.value=v-i;let x=this._sizeLods[s],w=3*x*(s>v-xr?s-v+xr:0),E=4*(this._cubeSize-x);ia(e,w,E,3*x,2*x),l.setRenderTarget(e),l.render(h,cc)}};function Dx(n){let t=[],e=[],i=[],s=n,r=n-xr+1+Zd.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>n-xr?l=Zd[o-n+xr-1]:o===0&&(l=0),i.push(l);let c=1/(a-2),d=-c,h=1+c,u=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,g=6,y=3,m=2,f=1,M=new Float32Array(y*g*p),v=new Float32Array(m*g*p),x=new Float32Array(f*g*p);for(let E=0;E<p;E++){let S=E%3*2/3-1,C=E>2?0:-1,_=[S,C,0,S+2/3,C,0,S+2/3,C+1,0,S,C,0,S+2/3,C+1,0,S,C+1,0];M.set(_,y*g*E),v.set(u,m*g*E);let b=[E,E,E,E,E,E];x.set(b,f*g*E)}let w=new Me;w.setAttribute("position",new Zt(M,y)),w.setAttribute("uv",new Zt(v,m)),w.setAttribute("faceIndex",new Zt(x,f)),t.push(w),s>xr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function Qd(n,t,e){let i=new Ni(n,t,e);return i.texture.mapping=Ka,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ia(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function Lx(n,t,e){let i=new Float32Array(Rs),s=new P(0,1,0);return new nn({name:"SphericalGaussianBlur",defines:{n:Rs,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:rh(),fragmentShader:`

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
		`,blending:ss,depthTest:!1,depthWrite:!1})}function tf(){return new nn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:rh(),fragmentShader:`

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
		`,blending:ss,depthTest:!1,depthWrite:!1})}function ef(){return new nn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:rh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ss,depthTest:!1,depthWrite:!1})}function rh(){return`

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
	`}function Ux(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){let l=a.mapping,c=l===Ic||l===Dc,d=l===Er||l===Sr;if(c||d){let h=t.get(a),u=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new Ia(n)),h=c?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{let p=a.image;return c&&p&&p.height>0||d&&p&&s(p)?(e===null&&(e=new Ia(n)),h=c?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let l=0,c=6;for(let d=0;d<c;d++)a[d]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function Nx(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&lo("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function zx(n,t,e,i){let s={},r=new WeakMap;function o(h){let u=h.target;u.index!==null&&t.remove(u.index);for(let g in u.attributes)t.remove(u.attributes[g]);for(let g in u.morphAttributes){let y=u.morphAttributes[g];for(let m=0,f=y.length;m<f;m++)t.remove(y[m])}u.removeEventListener("dispose",o),delete s[u.id];let p=r.get(u);p&&(t.remove(p),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,e.memory.geometries++),u}function l(h){let u=h.attributes;for(let g in u)t.update(u[g],n.ARRAY_BUFFER);let p=h.morphAttributes;for(let g in p){let y=p[g];for(let m=0,f=y.length;m<f;m++)t.update(y[m],n.ARRAY_BUFFER)}}function c(h){let u=[],p=h.index,g=h.attributes.position,y=0;if(p!==null){let M=p.array;y=p.version;for(let v=0,x=M.length;v<x;v+=3){let w=M[v+0],E=M[v+1],S=M[v+2];u.push(w,E,E,S,S,w)}}else if(g!==void 0){let M=g.array;y=g.version;for(let v=0,x=M.length/3-1;v<x;v+=3){let w=v+0,E=v+1,S=v+2;u.push(w,E,E,S,S,w)}}else return;let m=new(Xf(u)?Aa:Ta)(u,1);m.version=y;let f=r.get(h);f&&t.remove(f),r.set(h,m)}function d(h){let u=r.get(h);if(u){let p=h.index;p!==null&&u.version<p.version&&c(h)}else c(h);return r.get(h)}return{get:a,update:l,getWireframeAttribute:d}}function Fx(n,t,e){let i;function s(u){i=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,p){n.drawElements(i,p,r,u*o),e.update(p,i,1)}function c(u,p,g){g!==0&&(n.drawElementsInstanced(i,p,r,u*o,g),e.update(p,i,g))}function d(u,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,u,0,g);let m=0;for(let f=0;f<g;f++)m+=p[f];e.update(m,i,1)}function h(u,p,g,y){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<u.length;f++)c(u[f]/o,p[f],y[f]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,r,u,0,y,0,g);let f=0;for(let M=0;M<g;M++)f+=p[M]*y[M];e.update(f,i,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function Ox(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function kx(n,t,e){let i=new WeakMap,s=new xe;function r(o,a,l){let c=o.morphTargetInfluences,d=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=d!==void 0?d.length:0,u=i.get(a);if(u===void 0||u.count!==h){let _=function(){S.dispose(),i.delete(a),a.removeEventListener("dispose",_)};u!==void 0&&u.texture.dispose();let p=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],M=a.morphAttributes.color||[],v=0;p===!0&&(v=1),g===!0&&(v=2),y===!0&&(v=3);let x=a.attributes.position.count*v,w=1;x>t.maxTextureSize&&(w=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);let E=new Float32Array(x*w*4*h),S=new Sa(E,x,w,h);S.type=hi,S.needsUpdate=!0;let C=v*4;for(let b=0;b<h;b++){let A=m[b],D=f[b],I=M[b],z=x*w*4*b;for(let U=0;U<A.count;U++){let N=U*C;p===!0&&(s.fromBufferAttribute(A,U),E[z+N+0]=s.x,E[z+N+1]=s.y,E[z+N+2]=s.z,E[z+N+3]=0),g===!0&&(s.fromBufferAttribute(D,U),E[z+N+4]=s.x,E[z+N+5]=s.y,E[z+N+6]=s.z,E[z+N+7]=0),y===!0&&(s.fromBufferAttribute(I,U),E[z+N+8]=s.x,E[z+N+9]=s.y,E[z+N+10]=s.z,E[z+N+11]=I.itemSize===4?s.w:1)}}u={count:h,texture:S,size:new bt(x,w)},i.set(a,u),a.addEventListener("dispose",_)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let p=0;for(let y=0;y<c.length;y++)p+=c[y];let g=a.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:r}}function Bx(n,t,e,i){let s=new WeakMap;function r(l){let c=i.render.frame,d=l.geometry,h=t.get(l,d);if(s.get(h)!==c&&(t.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let u=l.skeleton;s.get(u)!==c&&(u.update(),s.set(u,c))}return h}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}var Da=class extends bn{constructor(t,e,i,s,r,o,a,l,c,d=vr){if(d!==vr&&d!==Tr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&d===vr&&(i=Cs),i===void 0&&d===Tr&&(i=wr),super(null,s,r,o,a,l,d,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Cn,this.minFilter=l!==void 0?l:Cn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},$f=new bn,nf=new Da(1,1),Zf=new Sa,Jf=new hu,jf=new Ca,sf=[],rf=[],of=new Float32Array(16),af=new Float32Array(9),lf=new Float32Array(4);function Lr(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=sf[s];if(r===void 0&&(r=new Float32Array(s),sf[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function qe(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ye(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Za(n,t){let e=rf[t];e===void 0&&(e=new Int32Array(t),rf[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function Hx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function Vx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(qe(e,t))return;n.uniform2fv(this.addr,t),Ye(e,t)}}function Gx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(qe(e,t))return;n.uniform3fv(this.addr,t),Ye(e,t)}}function Wx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(qe(e,t))return;n.uniform4fv(this.addr,t),Ye(e,t)}}function Xx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(qe(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ye(e,t)}else{if(qe(e,i))return;lf.set(i),n.uniformMatrix2fv(this.addr,!1,lf),Ye(e,i)}}function qx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(qe(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ye(e,t)}else{if(qe(e,i))return;af.set(i),n.uniformMatrix3fv(this.addr,!1,af),Ye(e,i)}}function Yx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(qe(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ye(e,t)}else{if(qe(e,i))return;of.set(i),n.uniformMatrix4fv(this.addr,!1,of),Ye(e,i)}}function Kx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function $x(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(qe(e,t))return;n.uniform2iv(this.addr,t),Ye(e,t)}}function Zx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(qe(e,t))return;n.uniform3iv(this.addr,t),Ye(e,t)}}function Jx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(qe(e,t))return;n.uniform4iv(this.addr,t),Ye(e,t)}}function jx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function Qx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(qe(e,t))return;n.uniform2uiv(this.addr,t),Ye(e,t)}}function tv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(qe(e,t))return;n.uniform3uiv(this.addr,t),Ye(e,t)}}function ev(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(qe(e,t))return;n.uniform4uiv(this.addr,t),Ye(e,t)}}function nv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(nf.compareFunction=Wf,r=nf):r=$f,e.setTexture2D(t||r,s)}function iv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Jf,s)}function sv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||jf,s)}function rv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||Zf,s)}function ov(n){switch(n){case 5126:return Hx;case 35664:return Vx;case 35665:return Gx;case 35666:return Wx;case 35674:return Xx;case 35675:return qx;case 35676:return Yx;case 5124:case 35670:return Kx;case 35667:case 35671:return $x;case 35668:case 35672:return Zx;case 35669:case 35673:return Jx;case 5125:return jx;case 36294:return Qx;case 36295:return tv;case 36296:return ev;case 35678:case 36198:case 36298:case 36306:case 35682:return nv;case 35679:case 36299:case 36307:return iv;case 35680:case 36300:case 36308:case 36293:return sv;case 36289:case 36303:case 36311:case 36292:return rv}}function av(n,t){n.uniform1fv(this.addr,t)}function lv(n,t){let e=Lr(t,this.size,2);n.uniform2fv(this.addr,e)}function cv(n,t){let e=Lr(t,this.size,3);n.uniform3fv(this.addr,e)}function uv(n,t){let e=Lr(t,this.size,4);n.uniform4fv(this.addr,e)}function hv(n,t){let e=Lr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function dv(n,t){let e=Lr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function fv(n,t){let e=Lr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function pv(n,t){n.uniform1iv(this.addr,t)}function mv(n,t){n.uniform2iv(this.addr,t)}function gv(n,t){n.uniform3iv(this.addr,t)}function yv(n,t){n.uniform4iv(this.addr,t)}function xv(n,t){n.uniform1uiv(this.addr,t)}function vv(n,t){n.uniform2uiv(this.addr,t)}function _v(n,t){n.uniform3uiv(this.addr,t)}function Mv(n,t){n.uniform4uiv(this.addr,t)}function bv(n,t,e){let i=this.cache,s=t.length,r=Za(e,s);qe(i,r)||(n.uniform1iv(this.addr,r),Ye(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||$f,r[o])}function Ev(n,t,e){let i=this.cache,s=t.length,r=Za(e,s);qe(i,r)||(n.uniform1iv(this.addr,r),Ye(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Jf,r[o])}function Sv(n,t,e){let i=this.cache,s=t.length,r=Za(e,s);qe(i,r)||(n.uniform1iv(this.addr,r),Ye(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||jf,r[o])}function wv(n,t,e){let i=this.cache,s=t.length,r=Za(e,s);qe(i,r)||(n.uniform1iv(this.addr,r),Ye(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Zf,r[o])}function Tv(n){switch(n){case 5126:return av;case 35664:return lv;case 35665:return cv;case 35666:return uv;case 35674:return hv;case 35675:return dv;case 35676:return fv;case 5124:case 35670:return pv;case 35667:case 35671:return mv;case 35668:case 35672:return gv;case 35669:case 35673:return yv;case 5125:return xv;case 36294:return vv;case 36295:return _v;case 36296:return Mv;case 35678:case 36198:case 36298:case 36306:case 35682:return bv;case 35679:case 36299:case 36307:return Ev;case 35680:case 36300:case 36308:case 36293:return Sv;case 36289:case 36303:case 36311:case 36292:return wv}}var pu=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=ov(e.type)}},mu=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Tv(e.type)}},gu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],i)}}},pc=/(\w+)(\])?(\[|\.)?/g;function cf(n,t){n.seq.push(t),n.map[t.id]=t}function Av(n,t,e){let i=n.name,s=i.length;for(pc.lastIndex=0;;){let r=pc.exec(i),o=pc.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){cf(e,c===void 0?new pu(a,n,t):new mu(a,n,t));break}else{let h=e.map[a];h===void 0&&(h=new gu(a),cf(e,h)),e=h}}}var Mr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Av(r,o,this)}}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&i.push(o)}return i}};function uf(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var Rv=37297,Cv=0;function Pv(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var hf=new Yt;function Iv(n){oe._getMatrix(hf,oe.workingColorSpace,n);let t=`mat3( ${hf.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(n)){case $a:return[t,"LinearTransferOETF"];case ge:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function df(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),s=n.getShaderInfoLog(t).trim();if(i&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Pv(n.getShaderSource(t),o)}else return s}function Dv(n,t){let e=Iv(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Lv(n,t){let e;switch(t){case rm:e="Linear";break;case om:e="Reinhard";break;case am:e="Cineon";break;case Zu:e="ACESFilmic";break;case cm:e="AgX";break;case um:e="Neutral";break;case lm:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var sa=new P;function Uv(){oe.getLuminanceCoefficients(sa);let n=sa.x.toFixed(4),t=sa.y.toFixed(4),e=sa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Nv(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(co).join(`
`)}function zv(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Fv(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function co(n){return n!==""}function ff(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function pf(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Ov=/^[ \t]*#include +<([\w\d./]+)>/gm;function yu(n){return n.replace(Ov,Bv)}var kv=new Map;function Bv(n,t){let e=$t[t];if(e===void 0){let i=kv.get(t);if(i!==void 0)e=$t[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return yu(e)}var Hv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function mf(n){return n.replace(Hv,Vv)}function Vv(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function gf(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}function Gv(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Lf?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Ku?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Ri&&(t="SHADOWMAP_TYPE_VSM"),t}function Wv(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Er:case Sr:t="ENVMAP_TYPE_CUBE";break;case Ka:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Xv(n){let t="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===Sr&&(t="ENVMAP_MODE_REFRACTION"),t}function qv(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case $u:t="ENVMAP_BLENDING_MULTIPLY";break;case im:t="ENVMAP_BLENDING_MIX";break;case sm:t="ENVMAP_BLENDING_ADD";break}return t}function Yv(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Kv(n,t,e,i){let s=n.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=Gv(e),c=Wv(e),d=Xv(e),h=qv(e),u=Yv(e),p=Nv(e),g=zv(r),y=s.createProgram(),m,f,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(co).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(co).join(`
`),f.length>0&&(f+=`
`)):(m=[gf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+d:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(co).join(`
`),f=[gf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+d:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==rs?"#define TONE_MAPPING":"",e.toneMapping!==rs?$t.tonemapping_pars_fragment:"",e.toneMapping!==rs?Lv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",$t.colorspace_pars_fragment,Dv("linearToOutputTexel",e.outputColorSpace),Uv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(co).join(`
`)),o=yu(o),o=ff(o,e),o=pf(o,e),a=yu(a),a=ff(a,e),a=pf(a,e),o=mf(o),a=mf(a),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",e.glslVersion===Cd?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Cd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let v=M+m+o,x=M+f+a,w=uf(s,s.VERTEX_SHADER,v),E=uf(s,s.FRAGMENT_SHADER,x);s.attachShader(y,w),s.attachShader(y,E),e.index0AttributeName!==void 0?s.bindAttribLocation(y,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function S(A){if(n.debug.checkShaderErrors){let D=s.getProgramInfoLog(y).trim(),I=s.getShaderInfoLog(w).trim(),z=s.getShaderInfoLog(E).trim(),U=!0,N=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(U=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,y,w,E);else{let W=df(s,w,"vertex"),F=df(s,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+D+`
`+W+`
`+F)}else D!==""?console.warn("THREE.WebGLProgram: Program Info Log:",D):(I===""||z==="")&&(N=!1);N&&(A.diagnostics={runnable:U,programLog:D,vertexShader:{log:I,prefix:m},fragmentShader:{log:z,prefix:f}})}s.deleteShader(w),s.deleteShader(E),C=new Mr(s,y),_=Fv(s,y)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let _;this.getAttributes=function(){return _===void 0&&S(this),_};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(y,Rv)),b},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Cv++,this.cacheKey=t,this.usedTimes=1,this.program=y,this.vertexShader=w,this.fragmentShader=E,this}var $v=0,xu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new vu(t),e.set(t,i)),i}},vu=class{constructor(t){this.id=$v++,this.code=t,this.usedTimes=0}};function Zv(n,t,e,i,s,r,o){let a=new wa,l=new xu,c=new Set,d=[],h=s.logarithmicDepthBuffer,u=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(_){return c.add(_),_===0?"uv":`uv${_}`}function m(_,b,A,D,I){let z=D.fog,U=I.geometry,N=_.isMeshStandardMaterial?D.environment:null,W=(_.isMeshStandardMaterial?e:t).get(_.envMap||N),F=W&&W.mapping===Ka?W.image.height:null,Y=g[_.type];_.precision!==null&&(p=s.getMaxPrecision(_.precision),p!==_.precision&&console.warn("THREE.WebGLProgram.getParameters:",_.precision,"not supported, using",p,"instead."));let Q=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ct=Q!==void 0?Q.length:0,Mt=0;U.morphAttributes.position!==void 0&&(Mt=1),U.morphAttributes.normal!==void 0&&(Mt=2),U.morphAttributes.color!==void 0&&(Mt=3);let Lt,$,it,yt;if(Y){let pe=li[Y];Lt=pe.vertexShader,$=pe.fragmentShader}else Lt=_.vertexShader,$=_.fragmentShader,l.update(_),it=l.getVertexShaderID(_),yt=l.getFragmentShaderID(_);let at=n.getRenderTarget(),Nt=n.state.buffers.depth.getReversed(),Ht=I.isInstancedMesh===!0,Wt=I.isBatchedMesh===!0,Re=!!_.map,se=!!_.matcap,Be=!!W,H=!!_.aoMap,Nn=!!_.lightMap,te=!!_.bumpMap,ee=!!_.normalMap,Ft=!!_.displacementMap,Ce=!!_.emissiveMap,zt=!!_.metalnessMap,L=!!_.roughnessMap,T=_.anisotropy>0,G=_.clearcoat>0,J=_.dispersion>0,nt=_.iridescence>0,Z=_.sheen>0,Ct=_.transmission>0,ht=T&&!!_.anisotropyMap,xt=G&&!!_.clearcoatMap,re=G&&!!_.clearcoatNormalMap,st=G&&!!_.clearcoatRoughnessMap,vt=nt&&!!_.iridescenceMap,kt=nt&&!!_.iridescenceThicknessMap,Vt=Z&&!!_.sheenColorMap,_t=Z&&!!_.sheenRoughnessMap,ne=!!_.specularMap,Kt=!!_.specularColorMap,we=!!_.specularIntensityMap,O=Ct&&!!_.transmissionMap,ut=Ct&&!!_.thicknessMap,K=!!_.gradientMap,j=!!_.alphaMap,pt=_.alphaTest>0,dt=!!_.alphaHash,Xt=!!_.extensions,Oe=rs;_.toneMapped&&(at===null||at.isXRRenderTarget===!0)&&(Oe=n.toneMapping);let on={shaderID:Y,shaderType:_.type,shaderName:_.name,vertexShader:Lt,fragmentShader:$,defines:_.defines,customVertexShaderID:it,customFragmentShaderID:yt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:p,batching:Wt,batchingColor:Wt&&I._colorsTexture!==null,instancing:Ht,instancingColor:Ht&&I.instanceColor!==null,instancingMorph:Ht&&I.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:at===null?n.outputColorSpace:at.isXRRenderTarget===!0?at.texture.colorSpace:Dr,alphaToCoverage:!!_.alphaToCoverage,map:Re,matcap:se,envMap:Be,envMapMode:Be&&W.mapping,envMapCubeUVHeight:F,aoMap:H,lightMap:Nn,bumpMap:te,normalMap:ee,displacementMap:u&&Ft,emissiveMap:Ce,normalMapObjectSpace:ee&&_.normalMapType===pm,normalMapTangentSpace:ee&&_.normalMapType===sh,metalnessMap:zt,roughnessMap:L,anisotropy:T,anisotropyMap:ht,clearcoat:G,clearcoatMap:xt,clearcoatNormalMap:re,clearcoatRoughnessMap:st,dispersion:J,iridescence:nt,iridescenceMap:vt,iridescenceThicknessMap:kt,sheen:Z,sheenColorMap:Vt,sheenRoughnessMap:_t,specularMap:ne,specularColorMap:Kt,specularIntensityMap:we,transmission:Ct,transmissionMap:O,thicknessMap:ut,gradientMap:K,opaque:_.transparent===!1&&_.blending===kn&&_.alphaToCoverage===!1,alphaMap:j,alphaTest:pt,alphaHash:dt,combine:_.combine,mapUv:Re&&y(_.map.channel),aoMapUv:H&&y(_.aoMap.channel),lightMapUv:Nn&&y(_.lightMap.channel),bumpMapUv:te&&y(_.bumpMap.channel),normalMapUv:ee&&y(_.normalMap.channel),displacementMapUv:Ft&&y(_.displacementMap.channel),emissiveMapUv:Ce&&y(_.emissiveMap.channel),metalnessMapUv:zt&&y(_.metalnessMap.channel),roughnessMapUv:L&&y(_.roughnessMap.channel),anisotropyMapUv:ht&&y(_.anisotropyMap.channel),clearcoatMapUv:xt&&y(_.clearcoatMap.channel),clearcoatNormalMapUv:re&&y(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:st&&y(_.clearcoatRoughnessMap.channel),iridescenceMapUv:vt&&y(_.iridescenceMap.channel),iridescenceThicknessMapUv:kt&&y(_.iridescenceThicknessMap.channel),sheenColorMapUv:Vt&&y(_.sheenColorMap.channel),sheenRoughnessMapUv:_t&&y(_.sheenRoughnessMap.channel),specularMapUv:ne&&y(_.specularMap.channel),specularColorMapUv:Kt&&y(_.specularColorMap.channel),specularIntensityMapUv:we&&y(_.specularIntensityMap.channel),transmissionMapUv:O&&y(_.transmissionMap.channel),thicknessMapUv:ut&&y(_.thicknessMap.channel),alphaMapUv:j&&y(_.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(ee||T),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!U.attributes.uv&&(Re||j),fog:!!z,useFog:_.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:_.flatShading===!0,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Nt,skinning:I.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ct,morphTextureStride:Mt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&A.length>0,shadowMapType:n.shadowMap.type,toneMapping:Oe,decodeVideoTexture:Re&&_.map.isVideoTexture===!0&&oe.getTransfer(_.map.colorSpace)===ge,decodeVideoTextureEmissive:Ce&&_.emissiveMap.isVideoTexture===!0&&oe.getTransfer(_.emissiveMap.colorSpace)===ge,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===jt,flipSided:_.side===en,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Xt&&_.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xt&&_.extensions.multiDraw===!0||Wt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return on.vertexUv1s=c.has(1),on.vertexUv2s=c.has(2),on.vertexUv3s=c.has(3),c.clear(),on}function f(_){let b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(let A in _.defines)b.push(A),b.push(_.defines[A]);return _.isRawShaderMaterial===!1&&(M(b,_),v(b,_),b.push(n.outputColorSpace)),b.push(_.customProgramCacheKey),b.join()}function M(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapCubeUVHeight),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.morphAttributeCount),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbes),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function v(_,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),_.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reverseDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),_.push(a.mask)}function x(_){let b=g[_.type],A;if(b){let D=li[b];A=Bm.clone(D.uniforms)}else A=_.uniforms;return A}function w(_,b){let A;for(let D=0,I=d.length;D<I;D++){let z=d[D];if(z.cacheKey===b){A=z,++A.usedTimes;break}}return A===void 0&&(A=new Kv(n,b,_,r),d.push(A)),A}function E(_){if(--_.usedTimes===0){let b=d.indexOf(_);d[b]=d[d.length-1],d.pop(),_.destroy()}}function S(_){l.remove(_)}function C(){l.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:x,acquireProgram:w,releaseProgram:E,releaseShaderCache:S,programs:d,dispose:C}}function Jv(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function jv(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function yf(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function xf(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(h,u,p,g,y,m){let f=n[t];return f===void 0?(f={id:h.id,object:h,geometry:u,material:p,groupOrder:g,renderOrder:h.renderOrder,z:y,group:m},n[t]=f):(f.id=h.id,f.object=h,f.geometry=u,f.material=p,f.groupOrder=g,f.renderOrder=h.renderOrder,f.z=y,f.group=m),t++,f}function a(h,u,p,g,y,m){let f=o(h,u,p,g,y,m);p.transmission>0?i.push(f):p.transparent===!0?s.push(f):e.push(f)}function l(h,u,p,g,y,m){let f=o(h,u,p,g,y,m);p.transmission>0?i.unshift(f):p.transparent===!0?s.unshift(f):e.unshift(f)}function c(h,u){e.length>1&&e.sort(h||jv),i.length>1&&i.sort(u||yf),s.length>1&&s.sort(u||yf)}function d(){for(let h=t,u=n.length;h<u;h++){let p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:l,finish:d,sort:c}}function Qv(){let n=new WeakMap;function t(i,s){let r=n.get(i),o;return r===void 0?(o=new xf,n.set(i,[o])):s>=r.length?(o=new xf,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function t_(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new P,color:new rt};break;case"SpotLight":e={position:new P,direction:new P,color:new rt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new rt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new rt,groundColor:new rt};break;case"RectAreaLight":e={color:new rt,position:new P,halfWidth:new P,halfHeight:new P};break}return n[t.id]=e,e}}}function e_(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var n_=0;function i_(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function s_(n){let t=new t_,e=e_(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new P);let s=new P,r=new Jt,o=new Jt;function a(c){let d=0,h=0,u=0;for(let _=0;_<9;_++)i.probe[_].set(0,0,0);let p=0,g=0,y=0,m=0,f=0,M=0,v=0,x=0,w=0,E=0,S=0;c.sort(i_);for(let _=0,b=c.length;_<b;_++){let A=c[_],D=A.color,I=A.intensity,z=A.distance,U=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)d+=D.r*I,h+=D.g*I,u+=D.b*I;else if(A.isLightProbe){for(let N=0;N<9;N++)i.probe[N].addScaledVector(A.sh.coefficients[N],I);S++}else if(A.isDirectionalLight){let N=t.get(A);if(N.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){let W=A.shadow,F=e.get(A);F.shadowIntensity=W.intensity,F.shadowBias=W.bias,F.shadowNormalBias=W.normalBias,F.shadowRadius=W.radius,F.shadowMapSize=W.mapSize,i.directionalShadow[p]=F,i.directionalShadowMap[p]=U,i.directionalShadowMatrix[p]=A.shadow.matrix,M++}i.directional[p]=N,p++}else if(A.isSpotLight){let N=t.get(A);N.position.setFromMatrixPosition(A.matrixWorld),N.color.copy(D).multiplyScalar(I),N.distance=z,N.coneCos=Math.cos(A.angle),N.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),N.decay=A.decay,i.spot[y]=N;let W=A.shadow;if(A.map&&(i.spotLightMap[w]=A.map,w++,W.updateMatrices(A),A.castShadow&&E++),i.spotLightMatrix[y]=W.matrix,A.castShadow){let F=e.get(A);F.shadowIntensity=W.intensity,F.shadowBias=W.bias,F.shadowNormalBias=W.normalBias,F.shadowRadius=W.radius,F.shadowMapSize=W.mapSize,i.spotShadow[y]=F,i.spotShadowMap[y]=U,x++}y++}else if(A.isRectAreaLight){let N=t.get(A);N.color.copy(D).multiplyScalar(I),N.halfWidth.set(A.width*.5,0,0),N.halfHeight.set(0,A.height*.5,0),i.rectArea[m]=N,m++}else if(A.isPointLight){let N=t.get(A);if(N.color.copy(A.color).multiplyScalar(A.intensity),N.distance=A.distance,N.decay=A.decay,A.castShadow){let W=A.shadow,F=e.get(A);F.shadowIntensity=W.intensity,F.shadowBias=W.bias,F.shadowNormalBias=W.normalBias,F.shadowRadius=W.radius,F.shadowMapSize=W.mapSize,F.shadowCameraNear=W.camera.near,F.shadowCameraFar=W.camera.far,i.pointShadow[g]=F,i.pointShadowMap[g]=U,i.pointShadowMatrix[g]=A.shadow.matrix,v++}i.point[g]=N,g++}else if(A.isHemisphereLight){let N=t.get(A);N.skyColor.copy(A.color).multiplyScalar(I),N.groundColor.copy(A.groundColor).multiplyScalar(I),i.hemi[f]=N,f++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=lt.LTC_FLOAT_1,i.rectAreaLTC2=lt.LTC_FLOAT_2):(i.rectAreaLTC1=lt.LTC_HALF_1,i.rectAreaLTC2=lt.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=u;let C=i.hash;(C.directionalLength!==p||C.pointLength!==g||C.spotLength!==y||C.rectAreaLength!==m||C.hemiLength!==f||C.numDirectionalShadows!==M||C.numPointShadows!==v||C.numSpotShadows!==x||C.numSpotMaps!==w||C.numLightProbes!==S)&&(i.directional.length=p,i.spot.length=y,i.rectArea.length=m,i.point.length=g,i.hemi.length=f,i.directionalShadow.length=M,i.directionalShadowMap.length=M,i.pointShadow.length=v,i.pointShadowMap.length=v,i.spotShadow.length=x,i.spotShadowMap.length=x,i.directionalShadowMatrix.length=M,i.pointShadowMatrix.length=v,i.spotLightMatrix.length=x+w-E,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=E,i.numLightProbes=S,C.directionalLength=p,C.pointLength=g,C.spotLength=y,C.rectAreaLength=m,C.hemiLength=f,C.numDirectionalShadows=M,C.numPointShadows=v,C.numSpotShadows=x,C.numSpotMaps=w,C.numLightProbes=S,i.version=n_++)}function l(c,d){let h=0,u=0,p=0,g=0,y=0,m=d.matrixWorldInverse;for(let f=0,M=c.length;f<M;f++){let v=c[f];if(v.isDirectionalLight){let x=i.directional[h];x.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),h++}else if(v.isSpotLight){let x=i.spot[p];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),p++}else if(v.isRectAreaLight){let x=i.rectArea[g];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),o.identity(),r.copy(v.matrixWorld),r.premultiply(m),o.extractRotation(r),x.halfWidth.set(v.width*.5,0,0),x.halfHeight.set(0,v.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),g++}else if(v.isPointLight){let x=i.point[u];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),u++}else if(v.isHemisphereLight){let x=i.hemi[y];x.direction.setFromMatrixPosition(v.matrixWorld),x.direction.transformDirection(m),y++}}}return{setup:a,setupView:l,state:i}}function vf(n){let t=new s_(n),e=[],i=[];function s(d){c.camera=d,e.length=0,i.length=0}function r(d){e.push(d)}function o(d){i.push(d)}function a(){t.setup(e)}function l(d){t.setupView(e,d)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function r_(n){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new vf(n),t.set(s,[a])):r>=o.length?(a=new vf(n),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var _u=class extends Jn{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=dm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Mu=class extends Jn{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},o_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,a_=`uniform sampler2D shadow_pass;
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
}`;function l_(n,t,e){let i=new go,s=new bt,r=new bt,o=new xe,a=new _u({depthPacking:fm}),l=new Mu,c={},d=e.maxTextureSize,h={[Li]:en,[en]:Li,[jt]:jt},u=new nn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new bt},radius:{value:4}},vertexShader:o_,fragmentShader:a_}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let g=new Me;g.setAttribute("position",new Zt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new mt(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Lf;let f=this.type;this.render=function(E,S,C){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;let _=n.getRenderTarget(),b=n.getActiveCubeFace(),A=n.getActiveMipmapLevel(),D=n.state;D.setBlending(ss),D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let I=f!==Ri&&this.type===Ri,z=f===Ri&&this.type!==Ri;for(let U=0,N=E.length;U<N;U++){let W=E[U],F=W.shadow;if(F===void 0){console.warn("THREE.WebGLShadowMap:",W,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let Y=F.getFrameExtents();if(s.multiply(Y),r.copy(F.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/Y.x),s.x=r.x*Y.x,F.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/Y.y),s.y=r.y*Y.y,F.mapSize.y=r.y)),F.map===null||I===!0||z===!0){let ct=this.type!==Ri?{minFilter:Cn,magFilter:Cn}:{};F.map!==null&&F.map.dispose(),F.map=new Ni(s.x,s.y,ct),F.map.texture.name=W.name+".shadowMap",F.camera.updateProjectionMatrix()}n.setRenderTarget(F.map),n.clear();let Q=F.getViewportCount();for(let ct=0;ct<Q;ct++){let Mt=F.getViewport(ct);o.set(r.x*Mt.x,r.y*Mt.y,r.x*Mt.z,r.y*Mt.w),D.viewport(o),F.updateMatrices(W,ct),i=F.getFrustum(),x(S,C,F.camera,W,this.type)}F.isPointLightShadow!==!0&&this.type===Ri&&M(F,C),F.needsUpdate=!1}f=this.type,m.needsUpdate=!1,n.setRenderTarget(_,b,A)};function M(E,S){let C=t.update(y);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,p.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Ni(s.x,s.y)),u.uniforms.shadow_pass.value=E.map.texture,u.uniforms.resolution.value=E.mapSize,u.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(S,null,C,u,y,null),p.uniforms.shadow_pass.value=E.mapPass.texture,p.uniforms.resolution.value=E.mapSize,p.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(S,null,C,p,y,null)}function v(E,S,C,_){let b=null,A=C.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(A!==void 0)b=A;else if(b=C.isPointLight===!0?l:a,n.localClippingEnabled&&S.clipShadows===!0&&Array.isArray(S.clippingPlanes)&&S.clippingPlanes.length!==0||S.displacementMap&&S.displacementScale!==0||S.alphaMap&&S.alphaTest>0||S.map&&S.alphaTest>0){let D=b.uuid,I=S.uuid,z=c[D];z===void 0&&(z={},c[D]=z);let U=z[I];U===void 0&&(U=b.clone(),z[I]=U,S.addEventListener("dispose",w)),b=U}if(b.visible=S.visible,b.wireframe=S.wireframe,_===Ri?b.side=S.shadowSide!==null?S.shadowSide:S.side:b.side=S.shadowSide!==null?S.shadowSide:h[S.side],b.alphaMap=S.alphaMap,b.alphaTest=S.alphaTest,b.map=S.map,b.clipShadows=S.clipShadows,b.clippingPlanes=S.clippingPlanes,b.clipIntersection=S.clipIntersection,b.displacementMap=S.displacementMap,b.displacementScale=S.displacementScale,b.displacementBias=S.displacementBias,b.wireframeLinewidth=S.wireframeLinewidth,b.linewidth=S.linewidth,C.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let D=n.properties.get(b);D.light=C}return b}function x(E,S,C,_,b){if(E.visible===!1)return;if(E.layers.test(S.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&b===Ri)&&(!E.frustumCulled||i.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,E.matrixWorld);let I=t.update(E),z=E.material;if(Array.isArray(z)){let U=I.groups;for(let N=0,W=U.length;N<W;N++){let F=U[N],Y=z[F.materialIndex];if(Y&&Y.visible){let Q=v(E,Y,_,b);E.onBeforeShadow(n,E,S,C,I,Q,F),n.renderBufferDirect(C,null,I,Q,E,F),E.onAfterShadow(n,E,S,C,I,Q,F)}}}else if(z.visible){let U=v(E,z,_,b);E.onBeforeShadow(n,E,S,C,I,U,null),n.renderBufferDirect(C,null,I,U,E,null),E.onAfterShadow(n,E,S,C,I,U,null)}}let D=E.children;for(let I=0,z=D.length;I<z;I++)x(D[I],S,C,_,b)}function w(E){E.target.removeEventListener("dispose",w);for(let C in c){let _=c[C],b=E.target.uuid;b in _&&(_[b].dispose(),delete _[b])}}}var c_={[Sc]:wc,[Tc]:Cc,[Ac]:Pc,[br]:Rc,[wc]:Sc,[Cc]:Tc,[Pc]:Ac,[Rc]:br};function u_(n,t){function e(){let O=!1,ut=new xe,K=null,j=new xe(0,0,0,0);return{setMask:function(pt){K!==pt&&!O&&(n.colorMask(pt,pt,pt,pt),K=pt)},setLocked:function(pt){O=pt},setClear:function(pt,dt,Xt,Oe,on){on===!0&&(pt*=Oe,dt*=Oe,Xt*=Oe),ut.set(pt,dt,Xt,Oe),j.equals(ut)===!1&&(n.clearColor(pt,dt,Xt,Oe),j.copy(ut))},reset:function(){O=!1,K=null,j.set(-1,0,0,0)}}}function i(){let O=!1,ut=!1,K=null,j=null,pt=null;return{setReversed:function(dt){if(ut!==dt){let Xt=t.get("EXT_clip_control");ut?Xt.clipControlEXT(Xt.LOWER_LEFT_EXT,Xt.ZERO_TO_ONE_EXT):Xt.clipControlEXT(Xt.LOWER_LEFT_EXT,Xt.NEGATIVE_ONE_TO_ONE_EXT);let Oe=pt;pt=null,this.setClear(Oe)}ut=dt},getReversed:function(){return ut},setTest:function(dt){dt?at(n.DEPTH_TEST):Nt(n.DEPTH_TEST)},setMask:function(dt){K!==dt&&!O&&(n.depthMask(dt),K=dt)},setFunc:function(dt){if(ut&&(dt=c_[dt]),j!==dt){switch(dt){case Sc:n.depthFunc(n.NEVER);break;case wc:n.depthFunc(n.ALWAYS);break;case Tc:n.depthFunc(n.LESS);break;case br:n.depthFunc(n.LEQUAL);break;case Ac:n.depthFunc(n.EQUAL);break;case Rc:n.depthFunc(n.GEQUAL);break;case Cc:n.depthFunc(n.GREATER);break;case Pc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}j=dt}},setLocked:function(dt){O=dt},setClear:function(dt){pt!==dt&&(ut&&(dt=1-dt),n.clearDepth(dt),pt=dt)},reset:function(){O=!1,K=null,j=null,pt=null,ut=!1}}}function s(){let O=!1,ut=null,K=null,j=null,pt=null,dt=null,Xt=null,Oe=null,on=null;return{setTest:function(pe){O||(pe?at(n.STENCIL_TEST):Nt(n.STENCIL_TEST))},setMask:function(pe){ut!==pe&&!O&&(n.stencilMask(pe),ut=pe)},setFunc:function(pe,Xn,Mi){(K!==pe||j!==Xn||pt!==Mi)&&(n.stencilFunc(pe,Xn,Mi),K=pe,j=Xn,pt=Mi)},setOp:function(pe,Xn,Mi){(dt!==pe||Xt!==Xn||Oe!==Mi)&&(n.stencilOp(pe,Xn,Mi),dt=pe,Xt=Xn,Oe=Mi)},setLocked:function(pe){O=pe},setClear:function(pe){on!==pe&&(n.clearStencil(pe),on=pe)},reset:function(){O=!1,ut=null,K=null,j=null,pt=null,dt=null,Xt=null,Oe=null,on=null}}}let r=new e,o=new i,a=new s,l=new WeakMap,c=new WeakMap,d={},h={},u=new WeakMap,p=[],g=null,y=!1,m=null,f=null,M=null,v=null,x=null,w=null,E=null,S=new rt(0,0,0),C=0,_=!1,b=null,A=null,D=null,I=null,z=null,U=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,W=0,F=n.getParameter(n.VERSION);F.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=W>=1):F.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=W>=2);let Y=null,Q={},ct=n.getParameter(n.SCISSOR_BOX),Mt=n.getParameter(n.VIEWPORT),Lt=new xe().fromArray(ct),$=new xe().fromArray(Mt);function it(O,ut,K,j){let pt=new Uint8Array(4),dt=n.createTexture();n.bindTexture(O,dt),n.texParameteri(O,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(O,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Xt=0;Xt<K;Xt++)O===n.TEXTURE_3D||O===n.TEXTURE_2D_ARRAY?n.texImage3D(ut,0,n.RGBA,1,1,j,0,n.RGBA,n.UNSIGNED_BYTE,pt):n.texImage2D(ut+Xt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,pt);return dt}let yt={};yt[n.TEXTURE_2D]=it(n.TEXTURE_2D,n.TEXTURE_2D,1),yt[n.TEXTURE_CUBE_MAP]=it(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),yt[n.TEXTURE_2D_ARRAY]=it(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),yt[n.TEXTURE_3D]=it(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),at(n.DEPTH_TEST),o.setFunc(br),te(!1),ee(bd),at(n.CULL_FACE),H(ss);function at(O){d[O]!==!0&&(n.enable(O),d[O]=!0)}function Nt(O){d[O]!==!1&&(n.disable(O),d[O]=!1)}function Ht(O,ut){return h[O]!==ut?(n.bindFramebuffer(O,ut),h[O]=ut,O===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=ut),O===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=ut),!0):!1}function Wt(O,ut){let K=p,j=!1;if(O){K=u.get(ut),K===void 0&&(K=[],u.set(ut,K));let pt=O.textures;if(K.length!==pt.length||K[0]!==n.COLOR_ATTACHMENT0){for(let dt=0,Xt=pt.length;dt<Xt;dt++)K[dt]=n.COLOR_ATTACHMENT0+dt;K.length=pt.length,j=!0}}else K[0]!==n.BACK&&(K[0]=n.BACK,j=!0);j&&n.drawBuffers(K)}function Re(O){return g!==O?(n.useProgram(O),g=O,!0):!1}let se={[As]:n.FUNC_ADD,[B0]:n.FUNC_SUBTRACT,[H0]:n.FUNC_REVERSE_SUBTRACT};se[V0]=n.MIN,se[G0]=n.MAX;let Be={[W0]:n.ZERO,[X0]:n.ONE,[q0]:n.SRC_COLOR,[bc]:n.SRC_ALPHA,[j0]:n.SRC_ALPHA_SATURATE,[Z0]:n.DST_COLOR,[K0]:n.DST_ALPHA,[Y0]:n.ONE_MINUS_SRC_COLOR,[Ec]:n.ONE_MINUS_SRC_ALPHA,[J0]:n.ONE_MINUS_DST_COLOR,[$0]:n.ONE_MINUS_DST_ALPHA,[Q0]:n.CONSTANT_COLOR,[tm]:n.ONE_MINUS_CONSTANT_COLOR,[em]:n.CONSTANT_ALPHA,[nm]:n.ONE_MINUS_CONSTANT_ALPHA};function H(O,ut,K,j,pt,dt,Xt,Oe,on,pe){if(O===ss){y===!0&&(Nt(n.BLEND),y=!1);return}if(y===!1&&(at(n.BLEND),y=!0),O!==k0){if(O!==m||pe!==_){if((f!==As||x!==As)&&(n.blendEquation(n.FUNC_ADD),f=As,x=As),pe)switch(O){case kn:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ce:n.blendFunc(n.ONE,n.ONE);break;case Ed:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Sd:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case kn:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ce:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Ed:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Sd:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}M=null,v=null,w=null,E=null,S.set(0,0,0),C=0,m=O,_=pe}return}pt=pt||ut,dt=dt||K,Xt=Xt||j,(ut!==f||pt!==x)&&(n.blendEquationSeparate(se[ut],se[pt]),f=ut,x=pt),(K!==M||j!==v||dt!==w||Xt!==E)&&(n.blendFuncSeparate(Be[K],Be[j],Be[dt],Be[Xt]),M=K,v=j,w=dt,E=Xt),(Oe.equals(S)===!1||on!==C)&&(n.blendColor(Oe.r,Oe.g,Oe.b,on),S.copy(Oe),C=on),m=O,_=!1}function Nn(O,ut){O.side===jt?Nt(n.CULL_FACE):at(n.CULL_FACE);let K=O.side===en;ut&&(K=!K),te(K),O.blending===kn&&O.transparent===!1?H(ss):H(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),o.setFunc(O.depthFunc),o.setTest(O.depthTest),o.setMask(O.depthWrite),r.setMask(O.colorWrite);let j=O.stencilWrite;a.setTest(j),j&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),Ce(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?at(n.SAMPLE_ALPHA_TO_COVERAGE):Nt(n.SAMPLE_ALPHA_TO_COVERAGE)}function te(O){b!==O&&(O?n.frontFace(n.CW):n.frontFace(n.CCW),b=O)}function ee(O){O!==F0?(at(n.CULL_FACE),O!==A&&(O===bd?n.cullFace(n.BACK):O===O0?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Nt(n.CULL_FACE),A=O}function Ft(O){O!==D&&(N&&n.lineWidth(O),D=O)}function Ce(O,ut,K){O?(at(n.POLYGON_OFFSET_FILL),(I!==ut||z!==K)&&(n.polygonOffset(ut,K),I=ut,z=K)):Nt(n.POLYGON_OFFSET_FILL)}function zt(O){O?at(n.SCISSOR_TEST):Nt(n.SCISSOR_TEST)}function L(O){O===void 0&&(O=n.TEXTURE0+U-1),Y!==O&&(n.activeTexture(O),Y=O)}function T(O,ut,K){K===void 0&&(Y===null?K=n.TEXTURE0+U-1:K=Y);let j=Q[K];j===void 0&&(j={type:void 0,texture:void 0},Q[K]=j),(j.type!==O||j.texture!==ut)&&(Y!==K&&(n.activeTexture(K),Y=K),n.bindTexture(O,ut||yt[O]),j.type=O,j.texture=ut)}function G(){let O=Q[Y];O!==void 0&&O.type!==void 0&&(n.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function J(){try{n.compressedTexImage2D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function nt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Z(){try{n.texSubImage2D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Ct(){try{n.texSubImage3D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ht(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function xt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function re(){try{n.texStorage2D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function st(){try{n.texStorage3D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function vt(){try{n.texImage2D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function kt(){try{n.texImage3D.apply(n,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Vt(O){Lt.equals(O)===!1&&(n.scissor(O.x,O.y,O.z,O.w),Lt.copy(O))}function _t(O){$.equals(O)===!1&&(n.viewport(O.x,O.y,O.z,O.w),$.copy(O))}function ne(O,ut){let K=c.get(ut);K===void 0&&(K=new WeakMap,c.set(ut,K));let j=K.get(O);j===void 0&&(j=n.getUniformBlockIndex(ut,O.name),K.set(O,j))}function Kt(O,ut){let j=c.get(ut).get(O);l.get(ut)!==j&&(n.uniformBlockBinding(ut,j,O.__bindingPointIndex),l.set(ut,j))}function we(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),d={},Y=null,Q={},h={},u=new WeakMap,p=[],g=null,y=!1,m=null,f=null,M=null,v=null,x=null,w=null,E=null,S=new rt(0,0,0),C=0,_=!1,b=null,A=null,D=null,I=null,z=null,Lt.set(0,0,n.canvas.width,n.canvas.height),$.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:at,disable:Nt,bindFramebuffer:Ht,drawBuffers:Wt,useProgram:Re,setBlending:H,setMaterial:Nn,setFlipSided:te,setCullFace:ee,setLineWidth:Ft,setPolygonOffset:Ce,setScissorTest:zt,activeTexture:L,bindTexture:T,unbindTexture:G,compressedTexImage2D:J,compressedTexImage3D:nt,texImage2D:vt,texImage3D:kt,updateUBOMapping:ne,uniformBlockBinding:Kt,texStorage2D:re,texStorage3D:st,texSubImage2D:Z,texSubImage3D:Ct,compressedTexSubImage2D:ht,compressedTexSubImage3D:xt,scissor:Vt,viewport:_t,reset:we}}function _f(n,t,e,i){let s=h_(i);switch(e){case Of:return n*t;case Bf:return n*t;case Hf:return n*t*2;case th:return n*t/s.components*s.byteLength;case eh:return n*t/s.components*s.byteLength;case Vf:return n*t*2/s.components*s.byteLength;case nh:return n*t*2/s.components*s.byteLength;case kf:return n*t*3/s.components*s.byteLength;case Zn:return n*t*4/s.components*s.byteLength;case ih:return n*t*4/s.components*s.byteLength;case ma:case ga:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case ya:case xa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Nc:case Fc:return Math.max(n,16)*Math.max(t,8)/4;case Uc:case zc:return Math.max(n,8)*Math.max(t,8)/2;case Oc:case kc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Bc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Hc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Vc:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Gc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Wc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Xc:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case qc:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Yc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Kc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case $c:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Zc:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Jc:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case jc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case Qc:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case tu:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case va:case eu:case nu:return Math.ceil(n/4)*Math.ceil(t/4)*16;case Gf:case iu:return Math.ceil(n/4)*Math.ceil(t/4)*8;case su:case ru:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function h_(n){switch(n){case Ui:case Nf:return{byteLength:1,components:1};case po:case zf:case Mo:return{byteLength:2,components:1};case ju:case Qu:return{byteLength:2,components:4};case Cs:case Ju:case hi:return{byteLength:4,components:1};case Ff:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function d_(n,t,e,i,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new bt,d=new WeakMap,h,u=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,T){return p?new OffscreenCanvas(L,T):ba("canvas")}function y(L,T,G){let J=1,nt=zt(L);if((nt.width>G||nt.height>G)&&(J=G/Math.max(nt.width,nt.height)),J<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let Z=Math.floor(J*nt.width),Ct=Math.floor(J*nt.height);h===void 0&&(h=g(Z,Ct));let ht=T?g(Z,Ct):h;return ht.width=Z,ht.height=Ct,ht.getContext("2d").drawImage(L,0,0,Z,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+Z+"x"+Ct+")."),ht}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),L;return L}function m(L){return L.generateMipmaps}function f(L){n.generateMipmap(L)}function M(L){return L.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?n.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function v(L,T,G,J,nt=!1){if(L!==null){if(n[L]!==void 0)return n[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let Z=T;if(T===n.RED&&(G===n.FLOAT&&(Z=n.R32F),G===n.HALF_FLOAT&&(Z=n.R16F),G===n.UNSIGNED_BYTE&&(Z=n.R8)),T===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.R8UI),G===n.UNSIGNED_SHORT&&(Z=n.R16UI),G===n.UNSIGNED_INT&&(Z=n.R32UI),G===n.BYTE&&(Z=n.R8I),G===n.SHORT&&(Z=n.R16I),G===n.INT&&(Z=n.R32I)),T===n.RG&&(G===n.FLOAT&&(Z=n.RG32F),G===n.HALF_FLOAT&&(Z=n.RG16F),G===n.UNSIGNED_BYTE&&(Z=n.RG8)),T===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.RG8UI),G===n.UNSIGNED_SHORT&&(Z=n.RG16UI),G===n.UNSIGNED_INT&&(Z=n.RG32UI),G===n.BYTE&&(Z=n.RG8I),G===n.SHORT&&(Z=n.RG16I),G===n.INT&&(Z=n.RG32I)),T===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),G===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),G===n.UNSIGNED_INT&&(Z=n.RGB32UI),G===n.BYTE&&(Z=n.RGB8I),G===n.SHORT&&(Z=n.RGB16I),G===n.INT&&(Z=n.RGB32I)),T===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),G===n.UNSIGNED_INT&&(Z=n.RGBA32UI),G===n.BYTE&&(Z=n.RGBA8I),G===n.SHORT&&(Z=n.RGBA16I),G===n.INT&&(Z=n.RGBA32I)),T===n.RGB&&G===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),T===n.RGBA){let Ct=nt?$a:oe.getTransfer(J);G===n.FLOAT&&(Z=n.RGBA32F),G===n.HALF_FLOAT&&(Z=n.RGBA16F),G===n.UNSIGNED_BYTE&&(Z=Ct===ge?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function x(L,T){let G;return L?T===null||T===Cs||T===wr?G=n.DEPTH24_STENCIL8:T===hi?G=n.DEPTH32F_STENCIL8:T===po&&(G=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Cs||T===wr?G=n.DEPTH_COMPONENT24:T===hi?G=n.DEPTH_COMPONENT32F:T===po&&(G=n.DEPTH_COMPONENT16),G}function w(L,T){return m(L)===!0||L.isFramebufferTexture&&L.minFilter!==Cn&&L.minFilter!==On?Math.log2(Math.max(T.width,T.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?T.mipmaps.length:1}function E(L){let T=L.target;T.removeEventListener("dispose",E),C(T),T.isVideoTexture&&d.delete(T)}function S(L){let T=L.target;T.removeEventListener("dispose",S),b(T)}function C(L){let T=i.get(L);if(T.__webglInit===void 0)return;let G=L.source,J=u.get(G);if(J){let nt=J[T.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&_(L),Object.keys(J).length===0&&u.delete(G)}i.remove(L)}function _(L){let T=i.get(L);n.deleteTexture(T.__webglTexture);let G=L.source,J=u.get(G);delete J[T.__cacheKey],o.memory.textures--}function b(L){let T=i.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),i.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(T.__webglFramebuffer[J]))for(let nt=0;nt<T.__webglFramebuffer[J].length;nt++)n.deleteFramebuffer(T.__webglFramebuffer[J][nt]);else n.deleteFramebuffer(T.__webglFramebuffer[J]);T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer[J])}else{if(Array.isArray(T.__webglFramebuffer))for(let J=0;J<T.__webglFramebuffer.length;J++)n.deleteFramebuffer(T.__webglFramebuffer[J]);else n.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&n.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let J=0;J<T.__webglColorRenderbuffer.length;J++)T.__webglColorRenderbuffer[J]&&n.deleteRenderbuffer(T.__webglColorRenderbuffer[J]);T.__webglDepthRenderbuffer&&n.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let G=L.textures;for(let J=0,nt=G.length;J<nt;J++){let Z=i.get(G[J]);Z.__webglTexture&&(n.deleteTexture(Z.__webglTexture),o.memory.textures--),i.remove(G[J])}i.remove(L)}let A=0;function D(){A=0}function I(){let L=A;return L>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+s.maxTextures),A+=1,L}function z(L){let T=[];return T.push(L.wrapS),T.push(L.wrapT),T.push(L.wrapR||0),T.push(L.magFilter),T.push(L.minFilter),T.push(L.anisotropy),T.push(L.internalFormat),T.push(L.format),T.push(L.type),T.push(L.generateMipmaps),T.push(L.premultiplyAlpha),T.push(L.flipY),T.push(L.unpackAlignment),T.push(L.colorSpace),T.join()}function U(L,T){let G=i.get(L);if(L.isVideoTexture&&Ft(L),L.isRenderTargetTexture===!1&&L.version>0&&G.__version!==L.version){let J=L.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{$(G,L,T);return}}e.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+T)}function N(L,T){let G=i.get(L);if(L.version>0&&G.__version!==L.version){$(G,L,T);return}e.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+T)}function W(L,T){let G=i.get(L);if(L.version>0&&G.__version!==L.version){$(G,L,T);return}e.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+T)}function F(L,T){let G=i.get(L);if(L.version>0&&G.__version!==L.version){it(G,L,T);return}e.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+T)}let Y={[di]:n.REPEAT,[ui]:n.CLAMP_TO_EDGE,[Lc]:n.MIRRORED_REPEAT},Q={[Cn]:n.NEAREST,[hm]:n.NEAREST_MIPMAP_NEAREST,[Oo]:n.NEAREST_MIPMAP_LINEAR,[On]:n.LINEAR,[kl]:n.LINEAR_MIPMAP_NEAREST,[Pi]:n.LINEAR_MIPMAP_LINEAR},ct={[mm]:n.NEVER,[Mm]:n.ALWAYS,[gm]:n.LESS,[Wf]:n.LEQUAL,[ym]:n.EQUAL,[_m]:n.GEQUAL,[xm]:n.GREATER,[vm]:n.NOTEQUAL};function Mt(L,T){if(T.type===hi&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===On||T.magFilter===kl||T.magFilter===Oo||T.magFilter===Pi||T.minFilter===On||T.minFilter===kl||T.minFilter===Oo||T.minFilter===Pi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(L,n.TEXTURE_WRAP_S,Y[T.wrapS]),n.texParameteri(L,n.TEXTURE_WRAP_T,Y[T.wrapT]),(L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY)&&n.texParameteri(L,n.TEXTURE_WRAP_R,Y[T.wrapR]),n.texParameteri(L,n.TEXTURE_MAG_FILTER,Q[T.magFilter]),n.texParameteri(L,n.TEXTURE_MIN_FILTER,Q[T.minFilter]),T.compareFunction&&(n.texParameteri(L,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(L,n.TEXTURE_COMPARE_FUNC,ct[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Cn||T.minFilter!==Oo&&T.minFilter!==Pi||T.type===hi&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let G=t.get("EXT_texture_filter_anisotropic");n.texParameterf(L,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function Lt(L,T){let G=!1;L.__webglInit===void 0&&(L.__webglInit=!0,T.addEventListener("dispose",E));let J=T.source,nt=u.get(J);nt===void 0&&(nt={},u.set(J,nt));let Z=z(T);if(Z!==L.__cacheKey){nt[Z]===void 0&&(nt[Z]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,G=!0),nt[Z].usedTimes++;let Ct=nt[L.__cacheKey];Ct!==void 0&&(nt[L.__cacheKey].usedTimes--,Ct.usedTimes===0&&_(T)),L.__cacheKey=Z,L.__webglTexture=nt[Z].texture}return G}function $(L,T,G){let J=n.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(J=n.TEXTURE_2D_ARRAY),T.isData3DTexture&&(J=n.TEXTURE_3D);let nt=Lt(L,T),Z=T.source;e.bindTexture(J,L.__webglTexture,n.TEXTURE0+G);let Ct=i.get(Z);if(Z.version!==Ct.__version||nt===!0){e.activeTexture(n.TEXTURE0+G);let ht=oe.getPrimaries(oe.workingColorSpace),xt=T.colorSpace===ns?null:oe.getPrimaries(T.colorSpace),re=T.colorSpace===ns||ht===xt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,re);let st=y(T.image,!1,s.maxTextureSize);st=Ce(T,st);let vt=r.convert(T.format,T.colorSpace),kt=r.convert(T.type),Vt=v(T.internalFormat,vt,kt,T.colorSpace,T.isVideoTexture);Mt(J,T);let _t,ne=T.mipmaps,Kt=T.isVideoTexture!==!0,we=Ct.__version===void 0||nt===!0,O=Z.dataReady,ut=w(T,st);if(T.isDepthTexture)Vt=x(T.format===Tr,T.type),we&&(Kt?e.texStorage2D(n.TEXTURE_2D,1,Vt,st.width,st.height):e.texImage2D(n.TEXTURE_2D,0,Vt,st.width,st.height,0,vt,kt,null));else if(T.isDataTexture)if(ne.length>0){Kt&&we&&e.texStorage2D(n.TEXTURE_2D,ut,Vt,ne[0].width,ne[0].height);for(let K=0,j=ne.length;K<j;K++)_t=ne[K],Kt?O&&e.texSubImage2D(n.TEXTURE_2D,K,0,0,_t.width,_t.height,vt,kt,_t.data):e.texImage2D(n.TEXTURE_2D,K,Vt,_t.width,_t.height,0,vt,kt,_t.data);T.generateMipmaps=!1}else Kt?(we&&e.texStorage2D(n.TEXTURE_2D,ut,Vt,st.width,st.height),O&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,st.width,st.height,vt,kt,st.data)):e.texImage2D(n.TEXTURE_2D,0,Vt,st.width,st.height,0,vt,kt,st.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){Kt&&we&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ut,Vt,ne[0].width,ne[0].height,st.depth);for(let K=0,j=ne.length;K<j;K++)if(_t=ne[K],T.format!==Zn)if(vt!==null)if(Kt){if(O)if(T.layerUpdates.size>0){let pt=_f(_t.width,_t.height,T.format,T.type);for(let dt of T.layerUpdates){let Xt=_t.data.subarray(dt*pt/_t.data.BYTES_PER_ELEMENT,(dt+1)*pt/_t.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,K,0,0,dt,_t.width,_t.height,1,vt,Xt)}T.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,K,0,0,0,_t.width,_t.height,st.depth,vt,_t.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,K,Vt,_t.width,_t.height,st.depth,0,_t.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Kt?O&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,K,0,0,0,_t.width,_t.height,st.depth,vt,kt,_t.data):e.texImage3D(n.TEXTURE_2D_ARRAY,K,Vt,_t.width,_t.height,st.depth,0,vt,kt,_t.data)}else{Kt&&we&&e.texStorage2D(n.TEXTURE_2D,ut,Vt,ne[0].width,ne[0].height);for(let K=0,j=ne.length;K<j;K++)_t=ne[K],T.format!==Zn?vt!==null?Kt?O&&e.compressedTexSubImage2D(n.TEXTURE_2D,K,0,0,_t.width,_t.height,vt,_t.data):e.compressedTexImage2D(n.TEXTURE_2D,K,Vt,_t.width,_t.height,0,_t.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Kt?O&&e.texSubImage2D(n.TEXTURE_2D,K,0,0,_t.width,_t.height,vt,kt,_t.data):e.texImage2D(n.TEXTURE_2D,K,Vt,_t.width,_t.height,0,vt,kt,_t.data)}else if(T.isDataArrayTexture)if(Kt){if(we&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ut,Vt,st.width,st.height,st.depth),O)if(T.layerUpdates.size>0){let K=_f(st.width,st.height,T.format,T.type);for(let j of T.layerUpdates){let pt=st.data.subarray(j*K/st.data.BYTES_PER_ELEMENT,(j+1)*K/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,j,st.width,st.height,1,vt,kt,pt)}T.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,vt,kt,st.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Vt,st.width,st.height,st.depth,0,vt,kt,st.data);else if(T.isData3DTexture)Kt?(we&&e.texStorage3D(n.TEXTURE_3D,ut,Vt,st.width,st.height,st.depth),O&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,vt,kt,st.data)):e.texImage3D(n.TEXTURE_3D,0,Vt,st.width,st.height,st.depth,0,vt,kt,st.data);else if(T.isFramebufferTexture){if(we)if(Kt)e.texStorage2D(n.TEXTURE_2D,ut,Vt,st.width,st.height);else{let K=st.width,j=st.height;for(let pt=0;pt<ut;pt++)e.texImage2D(n.TEXTURE_2D,pt,Vt,K,j,0,vt,kt,null),K>>=1,j>>=1}}else if(ne.length>0){if(Kt&&we){let K=zt(ne[0]);e.texStorage2D(n.TEXTURE_2D,ut,Vt,K.width,K.height)}for(let K=0,j=ne.length;K<j;K++)_t=ne[K],Kt?O&&e.texSubImage2D(n.TEXTURE_2D,K,0,0,vt,kt,_t):e.texImage2D(n.TEXTURE_2D,K,Vt,vt,kt,_t);T.generateMipmaps=!1}else if(Kt){if(we){let K=zt(st);e.texStorage2D(n.TEXTURE_2D,ut,Vt,K.width,K.height)}O&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,vt,kt,st)}else e.texImage2D(n.TEXTURE_2D,0,Vt,vt,kt,st);m(T)&&f(J),Ct.__version=Z.version,T.onUpdate&&T.onUpdate(T)}L.__version=T.version}function it(L,T,G){if(T.image.length!==6)return;let J=Lt(L,T),nt=T.source;e.bindTexture(n.TEXTURE_CUBE_MAP,L.__webglTexture,n.TEXTURE0+G);let Z=i.get(nt);if(nt.version!==Z.__version||J===!0){e.activeTexture(n.TEXTURE0+G);let Ct=oe.getPrimaries(oe.workingColorSpace),ht=T.colorSpace===ns?null:oe.getPrimaries(T.colorSpace),xt=T.colorSpace===ns||Ct===ht?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,xt);let re=T.isCompressedTexture||T.image[0].isCompressedTexture,st=T.image[0]&&T.image[0].isDataTexture,vt=[];for(let j=0;j<6;j++)!re&&!st?vt[j]=y(T.image[j],!0,s.maxCubemapSize):vt[j]=st?T.image[j].image:T.image[j],vt[j]=Ce(T,vt[j]);let kt=vt[0],Vt=r.convert(T.format,T.colorSpace),_t=r.convert(T.type),ne=v(T.internalFormat,Vt,_t,T.colorSpace),Kt=T.isVideoTexture!==!0,we=Z.__version===void 0||J===!0,O=nt.dataReady,ut=w(T,kt);Mt(n.TEXTURE_CUBE_MAP,T);let K;if(re){Kt&&we&&e.texStorage2D(n.TEXTURE_CUBE_MAP,ut,ne,kt.width,kt.height);for(let j=0;j<6;j++){K=vt[j].mipmaps;for(let pt=0;pt<K.length;pt++){let dt=K[pt];T.format!==Zn?Vt!==null?Kt?O&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt,0,0,dt.width,dt.height,Vt,dt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt,ne,dt.width,dt.height,0,dt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Kt?O&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt,0,0,dt.width,dt.height,Vt,_t,dt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt,ne,dt.width,dt.height,0,Vt,_t,dt.data)}}}else{if(K=T.mipmaps,Kt&&we){K.length>0&&ut++;let j=zt(vt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,ut,ne,j.width,j.height)}for(let j=0;j<6;j++)if(st){Kt?O&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,vt[j].width,vt[j].height,Vt,_t,vt[j].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,ne,vt[j].width,vt[j].height,0,Vt,_t,vt[j].data);for(let pt=0;pt<K.length;pt++){let Xt=K[pt].image[j].image;Kt?O&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt+1,0,0,Xt.width,Xt.height,Vt,_t,Xt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt+1,ne,Xt.width,Xt.height,0,Vt,_t,Xt.data)}}else{Kt?O&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Vt,_t,vt[j]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,ne,Vt,_t,vt[j]);for(let pt=0;pt<K.length;pt++){let dt=K[pt];Kt?O&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt+1,0,0,Vt,_t,dt.image[j]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,pt+1,ne,Vt,_t,dt.image[j])}}}m(T)&&f(n.TEXTURE_CUBE_MAP),Z.__version=nt.version,T.onUpdate&&T.onUpdate(T)}L.__version=T.version}function yt(L,T,G,J,nt,Z){let Ct=r.convert(G.format,G.colorSpace),ht=r.convert(G.type),xt=v(G.internalFormat,Ct,ht,G.colorSpace),re=i.get(T),st=i.get(G);if(st.__renderTarget=T,!re.__hasExternalTextures){let vt=Math.max(1,T.width>>Z),kt=Math.max(1,T.height>>Z);nt===n.TEXTURE_3D||nt===n.TEXTURE_2D_ARRAY?e.texImage3D(nt,Z,xt,vt,kt,T.depth,0,Ct,ht,null):e.texImage2D(nt,Z,xt,vt,kt,0,Ct,ht,null)}e.bindFramebuffer(n.FRAMEBUFFER,L),ee(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,J,nt,st.__webglTexture,0,te(T)):(nt===n.TEXTURE_2D||nt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,J,nt,st.__webglTexture,Z),e.bindFramebuffer(n.FRAMEBUFFER,null)}function at(L,T,G){if(n.bindRenderbuffer(n.RENDERBUFFER,L),T.depthBuffer){let J=T.depthTexture,nt=J&&J.isDepthTexture?J.type:null,Z=x(T.stencilBuffer,nt),Ct=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ht=te(T);ee(T)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ht,Z,T.width,T.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,ht,Z,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,Z,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ct,n.RENDERBUFFER,L)}else{let J=T.textures;for(let nt=0;nt<J.length;nt++){let Z=J[nt],Ct=r.convert(Z.format,Z.colorSpace),ht=r.convert(Z.type),xt=v(Z.internalFormat,Ct,ht,Z.colorSpace),re=te(T);G&&ee(T)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,re,xt,T.width,T.height):ee(T)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,re,xt,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,xt,T.width,T.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Nt(L,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,L),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let J=i.get(T.depthTexture);J.__renderTarget=T,(!J.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),U(T.depthTexture,0);let nt=J.__webglTexture,Z=te(T);if(T.depthTexture.format===vr)ee(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,nt,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,nt,0);else if(T.depthTexture.format===Tr)ee(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,nt,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,nt,0);else throw new Error("Unknown depthTexture format")}function Ht(L){let T=i.get(L),G=L.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==L.depthTexture){let J=L.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),J){let nt=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,J.removeEventListener("dispose",nt)};J.addEventListener("dispose",nt),T.__depthDisposeCallback=nt}T.__boundDepthTexture=J}if(L.depthTexture&&!T.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");Nt(T.__webglFramebuffer,L)}else if(G){T.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer[J]),T.__webglDepthbuffer[J]===void 0)T.__webglDepthbuffer[J]=n.createRenderbuffer(),at(T.__webglDepthbuffer[J],L,!1);else{let nt=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=T.__webglDepthbuffer[J];n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,nt,n.RENDERBUFFER,Z)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=n.createRenderbuffer(),at(T.__webglDepthbuffer,L,!1);else{let J=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,nt=T.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,nt),n.framebufferRenderbuffer(n.FRAMEBUFFER,J,n.RENDERBUFFER,nt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function Wt(L,T,G){let J=i.get(L);T!==void 0&&yt(J.__webglFramebuffer,L,L.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&Ht(L)}function Re(L){let T=L.texture,G=i.get(L),J=i.get(T);L.addEventListener("dispose",S);let nt=L.textures,Z=L.isWebGLCubeRenderTarget===!0,Ct=nt.length>1;if(Ct||(J.__webglTexture===void 0&&(J.__webglTexture=n.createTexture()),J.__version=T.version,o.memory.textures++),Z){G.__webglFramebuffer=[];for(let ht=0;ht<6;ht++)if(T.mipmaps&&T.mipmaps.length>0){G.__webglFramebuffer[ht]=[];for(let xt=0;xt<T.mipmaps.length;xt++)G.__webglFramebuffer[ht][xt]=n.createFramebuffer()}else G.__webglFramebuffer[ht]=n.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){G.__webglFramebuffer=[];for(let ht=0;ht<T.mipmaps.length;ht++)G.__webglFramebuffer[ht]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(Ct)for(let ht=0,xt=nt.length;ht<xt;ht++){let re=i.get(nt[ht]);re.__webglTexture===void 0&&(re.__webglTexture=n.createTexture(),o.memory.textures++)}if(L.samples>0&&ee(L)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let ht=0;ht<nt.length;ht++){let xt=nt[ht];G.__webglColorRenderbuffer[ht]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[ht]);let re=r.convert(xt.format,xt.colorSpace),st=r.convert(xt.type),vt=v(xt.internalFormat,re,st,xt.colorSpace,L.isXRRenderTarget===!0),kt=te(L);n.renderbufferStorageMultisample(n.RENDERBUFFER,kt,vt,L.width,L.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ht,n.RENDERBUFFER,G.__webglColorRenderbuffer[ht])}n.bindRenderbuffer(n.RENDERBUFFER,null),L.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),at(G.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Z){e.bindTexture(n.TEXTURE_CUBE_MAP,J.__webglTexture),Mt(n.TEXTURE_CUBE_MAP,T);for(let ht=0;ht<6;ht++)if(T.mipmaps&&T.mipmaps.length>0)for(let xt=0;xt<T.mipmaps.length;xt++)yt(G.__webglFramebuffer[ht][xt],L,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ht,xt);else yt(G.__webglFramebuffer[ht],L,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0);m(T)&&f(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let ht=0,xt=nt.length;ht<xt;ht++){let re=nt[ht],st=i.get(re);e.bindTexture(n.TEXTURE_2D,st.__webglTexture),Mt(n.TEXTURE_2D,re),yt(G.__webglFramebuffer,L,re,n.COLOR_ATTACHMENT0+ht,n.TEXTURE_2D,0),m(re)&&f(n.TEXTURE_2D)}e.unbindTexture()}else{let ht=n.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(ht=L.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(ht,J.__webglTexture),Mt(ht,T),T.mipmaps&&T.mipmaps.length>0)for(let xt=0;xt<T.mipmaps.length;xt++)yt(G.__webglFramebuffer[xt],L,T,n.COLOR_ATTACHMENT0,ht,xt);else yt(G.__webglFramebuffer,L,T,n.COLOR_ATTACHMENT0,ht,0);m(T)&&f(ht),e.unbindTexture()}L.depthBuffer&&Ht(L)}function se(L){let T=L.textures;for(let G=0,J=T.length;G<J;G++){let nt=T[G];if(m(nt)){let Z=M(L),Ct=i.get(nt).__webglTexture;e.bindTexture(Z,Ct),f(Z),e.unbindTexture()}}}let Be=[],H=[];function Nn(L){if(L.samples>0){if(ee(L)===!1){let T=L.textures,G=L.width,J=L.height,nt=n.COLOR_BUFFER_BIT,Z=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ct=i.get(L),ht=T.length>1;if(ht)for(let xt=0;xt<T.length;xt++)e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let xt=0;xt<T.length;xt++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(nt|=n.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(nt|=n.STENCIL_BUFFER_BIT)),ht){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[xt]);let re=i.get(T[xt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,re,0)}n.blitFramebuffer(0,0,G,J,0,0,G,J,nt,n.NEAREST),l===!0&&(Be.length=0,H.length=0,Be.push(n.COLOR_ATTACHMENT0+xt),L.depthBuffer&&L.resolveDepthBuffer===!1&&(Be.push(Z),H.push(Z),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,H)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Be))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ht)for(let xt=0;xt<T.length;xt++){e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[xt]);let re=i.get(T[xt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.TEXTURE_2D,re,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&l){let T=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[T])}}}function te(L){return Math.min(s.maxSamples,L.samples)}function ee(L){let T=i.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Ft(L){let T=o.render.frame;d.get(L)!==T&&(d.set(L,T),L.update())}function Ce(L,T){let G=L.colorSpace,J=L.format,nt=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||G!==Dr&&G!==ns&&(oe.getTransfer(G)===ge?(J!==Zn||nt!==Ui)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),T}function zt(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=D,this.setTexture2D=U,this.setTexture2DArray=N,this.setTexture3D=W,this.setTextureCube=F,this.rebindTextures=Wt,this.setupRenderTarget=Re,this.updateRenderTargetMipmap=se,this.updateMultisampleRenderTarget=Nn,this.setupDepthRenderbuffer=Ht,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=ee}function f_(n,t){function e(i,s=ns){let r,o=oe.getTransfer(s);if(i===Ui)return n.UNSIGNED_BYTE;if(i===ju)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Qu)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Ff)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Nf)return n.BYTE;if(i===zf)return n.SHORT;if(i===po)return n.UNSIGNED_SHORT;if(i===Ju)return n.INT;if(i===Cs)return n.UNSIGNED_INT;if(i===hi)return n.FLOAT;if(i===Mo)return n.HALF_FLOAT;if(i===Of)return n.ALPHA;if(i===kf)return n.RGB;if(i===Zn)return n.RGBA;if(i===Bf)return n.LUMINANCE;if(i===Hf)return n.LUMINANCE_ALPHA;if(i===vr)return n.DEPTH_COMPONENT;if(i===Tr)return n.DEPTH_STENCIL;if(i===th)return n.RED;if(i===eh)return n.RED_INTEGER;if(i===Vf)return n.RG;if(i===nh)return n.RG_INTEGER;if(i===ih)return n.RGBA_INTEGER;if(i===ma||i===ga||i===ya||i===xa)if(o===ge)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===ma)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ga)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===ma)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ga)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ya)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===xa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Uc||i===Nc||i===zc||i===Fc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Uc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Nc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===zc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Fc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Oc||i===kc||i===Bc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Oc||i===kc)return o===ge?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Bc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Hc||i===Vc||i===Gc||i===Wc||i===Xc||i===qc||i===Yc||i===Kc||i===$c||i===Zc||i===Jc||i===jc||i===Qc||i===tu)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Hc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Vc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Gc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Wc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Xc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===qc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Yc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Kc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===$c)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Zc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Jc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===jc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Qc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===tu)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===va||i===eu||i===nu)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===va)return o===ge?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===eu)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===nu)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Gf||i===iu||i===su||i===ru)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===va)return r.COMPRESSED_RED_RGTC1_EXT;if(i===iu)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===su)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ru)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===wr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var bu=class extends un{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},ie=class extends Qe{constructor(){super(),this.isGroup=!0,this.type="Group"}},p_={type:"move"},uo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ie,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ie,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ie,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let y of t.hand.values()){let m=e.getJointPose(y,i),f=this._getHandJoint(c,y);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=d.position.distanceTo(h.position),p=.02,g=.005;c.inputState.pinching&&u>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(p_)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new ie;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},m_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,g_=`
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

}`,Eu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){let s=new bn,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new nn({vertexShader:m_,fragmentShader:g_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new mt(new ue(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Su=class extends as{constructor(t,e){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,d=null,h=null,u=null,p=null,g=null,y=new Eu,m=e.getContextAttributes(),f=null,M=null,v=[],x=[],w=new bt,E=null,S=new un;S.viewport=new xe;let C=new un;C.viewport=new xe;let _=[S,C],b=new bu,A=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let it=v[$];return it===void 0&&(it=new uo,v[$]=it),it.getTargetRaySpace()},this.getControllerGrip=function($){let it=v[$];return it===void 0&&(it=new uo,v[$]=it),it.getGripSpace()},this.getHand=function($){let it=v[$];return it===void 0&&(it=new uo,v[$]=it),it.getHandSpace()};function I($){let it=x.indexOf($.inputSource);if(it===-1)return;let yt=v[it];yt!==void 0&&(yt.update($.inputSource,$.frame,c||o),yt.dispatchEvent({type:$.type,data:$.inputSource}))}function z(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",U);for(let $=0;$<v.length;$++){let it=x[$];it!==null&&(x[$]=null,v[$].disconnect(it))}A=null,D=null,y.reset(),t.setRenderTarget(f),p=null,u=null,h=null,s=null,M=null,Lt.stop(),i.isPresenting=!1,t.setPixelRatio(E),t.setSize(w.width,w.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(f=t.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",z),s.addEventListener("inputsourceschange",U),m.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(w),s.renderState.layers===void 0){let it={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,it),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new Ni(p.framebufferWidth,p.framebufferHeight,{format:Zn,type:Ui,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let it=null,yt=null,at=null;m.depth&&(at=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,it=m.stencil?Tr:vr,yt=m.stencil?wr:Cs);let Nt={colorFormat:e.RGBA8,depthFormat:at,scaleFactor:r};h=new XRWebGLBinding(s,e),u=h.createProjectionLayer(Nt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new Ni(u.textureWidth,u.textureHeight,{format:Zn,type:Ui,depthTexture:new Da(u.textureWidth,u.textureHeight,yt,void 0,void 0,void 0,void 0,void 0,void 0,it),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Lt.setContext(s),Lt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return y.getDepthTexture()};function U($){for(let it=0;it<$.removed.length;it++){let yt=$.removed[it],at=x.indexOf(yt);at>=0&&(x[at]=null,v[at].disconnect(yt))}for(let it=0;it<$.added.length;it++){let yt=$.added[it],at=x.indexOf(yt);if(at===-1){for(let Ht=0;Ht<v.length;Ht++)if(Ht>=x.length){x.push(yt),at=Ht;break}else if(x[Ht]===null){x[Ht]=yt,at=Ht;break}if(at===-1)break}let Nt=v[at];Nt&&Nt.connect(yt)}}let N=new P,W=new P;function F($,it,yt){N.setFromMatrixPosition(it.matrixWorld),W.setFromMatrixPosition(yt.matrixWorld);let at=N.distanceTo(W),Nt=it.projectionMatrix.elements,Ht=yt.projectionMatrix.elements,Wt=Nt[14]/(Nt[10]-1),Re=Nt[14]/(Nt[10]+1),se=(Nt[9]+1)/Nt[5],Be=(Nt[9]-1)/Nt[5],H=(Nt[8]-1)/Nt[0],Nn=(Ht[8]+1)/Ht[0],te=Wt*H,ee=Wt*Nn,Ft=at/(-H+Nn),Ce=Ft*-H;if(it.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(Ce),$.translateZ(Ft),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),Nt[10]===-1)$.projectionMatrix.copy(it.projectionMatrix),$.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let zt=Wt+Ft,L=Re+Ft,T=te-Ce,G=ee+(at-Ce),J=se*Re/L*zt,nt=Be*Re/L*zt;$.projectionMatrix.makePerspective(T,G,J,nt,zt,L),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function Y($,it){it===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(it.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let it=$.near,yt=$.far;y.texture!==null&&(y.depthNear>0&&(it=y.depthNear),y.depthFar>0&&(yt=y.depthFar)),b.near=C.near=S.near=it,b.far=C.far=S.far=yt,(A!==b.near||D!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),A=b.near,D=b.far),S.layers.mask=$.layers.mask|2,C.layers.mask=$.layers.mask|4,b.layers.mask=S.layers.mask|C.layers.mask;let at=$.parent,Nt=b.cameras;Y(b,at);for(let Ht=0;Ht<Nt.length;Ht++)Y(Nt[Ht],at);Nt.length===2?F(b,S,C):b.projectionMatrix.copy(S.projectionMatrix),Q($,b,at)};function Q($,it,yt){yt===null?$.matrix.copy(it.matrixWorld):($.matrix.copy(yt.matrixWorld),$.matrix.invert(),$.matrix.multiply(it.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(it.projectionMatrix),$.projectionMatrixInverse.copy(it.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=lu*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function($){l=$,u!==null&&(u.fixedFoveation=$),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=$)},this.hasDepthSensing=function(){return y.texture!==null},this.getDepthSensingMesh=function(){return y.getMesh(b)};let ct=null;function Mt($,it){if(d=it.getViewerPose(c||o),g=it,d!==null){let yt=d.views;p!==null&&(t.setRenderTargetFramebuffer(M,p.framebuffer),t.setRenderTarget(M));let at=!1;yt.length!==b.cameras.length&&(b.cameras.length=0,at=!0);for(let Ht=0;Ht<yt.length;Ht++){let Wt=yt[Ht],Re=null;if(p!==null)Re=p.getViewport(Wt);else{let Be=h.getViewSubImage(u,Wt);Re=Be.viewport,Ht===0&&(t.setRenderTargetTextures(M,Be.colorTexture,u.ignoreDepthValues?void 0:Be.depthStencilTexture),t.setRenderTarget(M))}let se=_[Ht];se===void 0&&(se=new un,se.layers.enable(Ht),se.viewport=new xe,_[Ht]=se),se.matrix.fromArray(Wt.transform.matrix),se.matrix.decompose(se.position,se.quaternion,se.scale),se.projectionMatrix.fromArray(Wt.projectionMatrix),se.projectionMatrixInverse.copy(se.projectionMatrix).invert(),se.viewport.set(Re.x,Re.y,Re.width,Re.height),Ht===0&&(b.matrix.copy(se.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),at===!0&&b.cameras.push(se)}let Nt=s.enabledFeatures;if(Nt&&Nt.includes("depth-sensing")){let Ht=h.getDepthInformation(yt[0]);Ht&&Ht.isValid&&Ht.texture&&y.init(t,Ht,s.renderState)}}for(let yt=0;yt<v.length;yt++){let at=x[yt],Nt=v[yt];at!==null&&Nt!==void 0&&Nt.update(at,it,c||o)}ct&&ct($,it),it.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:it}),g=null}let Lt=new Kf;Lt.setAnimationLoop(Mt),this.setAnimationLoop=function($){ct=$},this.dispose=function(){}}},ws=new yn,y_=new Jt;function x_(n,t){function e(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function i(m,f){f.color.getRGB(m.fogColor.value,Yf(n)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,M,v,x){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(m,f):f.isMeshToonMaterial?(r(m,f),h(m,f)):f.isMeshPhongMaterial?(r(m,f),d(m,f)):f.isMeshStandardMaterial?(r(m,f),u(m,f),f.isMeshPhysicalMaterial&&p(m,f,x)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),y(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(o(m,f),f.isLineDashedMaterial&&a(m,f)):f.isPointsMaterial?l(m,f,M,v):f.isSpriteMaterial?c(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,e(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===en&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,e(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===en&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,e(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,e(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let M=t.get(f),v=M.envMap,x=M.envMapRotation;v&&(m.envMap.value=v,ws.copy(x),ws.x*=-1,ws.y*=-1,ws.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(ws.y*=-1,ws.z*=-1),m.envMapRotation.value.setFromMatrix4(y_.makeRotationFromEuler(ws)),m.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,m.aoMapTransform))}function o(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform))}function a(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function l(m,f,M,v){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*M,m.scale.value=v*.5,f.map&&(m.map.value=f.map,e(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function c(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function d(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function h(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function u(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,M){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===en&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function y(m,f){let M=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function v_(n,t,e,i){let s={},r={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,v){let x=v.program;i.uniformBlockBinding(M,x)}function c(M,v){let x=s[M.id];x===void 0&&(g(M),x=d(M),s[M.id]=x,M.addEventListener("dispose",m));let w=v.program;i.updateUBOMapping(M,w);let E=t.render.frame;r[M.id]!==E&&(u(M),r[M.id]=E)}function d(M){let v=h();M.__bindingPointIndex=v;let x=n.createBuffer(),w=M.__size,E=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,x),n.bufferData(n.UNIFORM_BUFFER,w,E),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,v,x),x}function h(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(M){let v=s[M.id],x=M.uniforms,w=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,v);for(let E=0,S=x.length;E<S;E++){let C=Array.isArray(x[E])?x[E]:[x[E]];for(let _=0,b=C.length;_<b;_++){let A=C[_];if(p(A,E,_,w)===!0){let D=A.__offset,I=Array.isArray(A.value)?A.value:[A.value],z=0;for(let U=0;U<I.length;U++){let N=I[U],W=y(N);typeof N=="number"||typeof N=="boolean"?(A.__data[0]=N,n.bufferSubData(n.UNIFORM_BUFFER,D+z,A.__data)):N.isMatrix3?(A.__data[0]=N.elements[0],A.__data[1]=N.elements[1],A.__data[2]=N.elements[2],A.__data[3]=0,A.__data[4]=N.elements[3],A.__data[5]=N.elements[4],A.__data[6]=N.elements[5],A.__data[7]=0,A.__data[8]=N.elements[6],A.__data[9]=N.elements[7],A.__data[10]=N.elements[8],A.__data[11]=0):(N.toArray(A.__data,z),z+=W.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,D,A.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(M,v,x,w){let E=M.value,S=v+"_"+x;if(w[S]===void 0)return typeof E=="number"||typeof E=="boolean"?w[S]=E:w[S]=E.clone(),!0;{let C=w[S];if(typeof E=="number"||typeof E=="boolean"){if(C!==E)return w[S]=E,!0}else if(C.equals(E)===!1)return C.copy(E),!0}return!1}function g(M){let v=M.uniforms,x=0,w=16;for(let S=0,C=v.length;S<C;S++){let _=Array.isArray(v[S])?v[S]:[v[S]];for(let b=0,A=_.length;b<A;b++){let D=_[b],I=Array.isArray(D.value)?D.value:[D.value];for(let z=0,U=I.length;z<U;z++){let N=I[z],W=y(N),F=x%w,Y=F%W.boundary,Q=F+Y;x+=Y,Q!==0&&w-Q<W.storage&&(x+=w-Q),D.__data=new Float32Array(W.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=x,x+=W.storage}}}let E=x%w;return E>0&&(x+=w-E),M.__size=x,M.__cache={},this}function y(M){let v={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(v.boundary=4,v.storage=4):M.isVector2?(v.boundary=8,v.storage=8):M.isVector3||M.isColor?(v.boundary=16,v.storage=12):M.isVector4?(v.boundary=16,v.storage=16):M.isMatrix3?(v.boundary=48,v.storage=48):M.isMatrix4?(v.boundary=64,v.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),v}function m(M){let v=M.target;v.removeEventListener("dispose",m);let x=o.indexOf(v.__bindingPointIndex);o.splice(x,1),n.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function f(){for(let M in s)n.deleteBuffer(s[M]);o=[],s={},r={}}return{bind:l,update:c,dispose:f}}var La=class{constructor(t={}){let{canvas:e=Em(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let g=new Uint32Array(4),y=new Int32Array(4),m=null,f=null,M=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ue,this.toneMapping=rs,this.toneMappingExposure=1;let x=this,w=!1,E=0,S=0,C=null,_=-1,b=null,A=new xe,D=new xe,I=null,z=new rt(0),U=0,N=e.width,W=e.height,F=1,Y=null,Q=null,ct=new xe(0,0,N,W),Mt=new xe(0,0,N,W),Lt=!1,$=new go,it=!1,yt=!1,at=new Jt,Nt=new Jt,Ht=new P,Wt=new xe,Re={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},se=!1;function Be(){return C===null?F:1}let H=i;function Nn(R,k){return e.getContext(R,k)}try{let R={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",j,!1),e.addEventListener("webglcontextrestored",pt,!1),e.addEventListener("webglcontextcreationerror",dt,!1),H===null){let k="webgl2";if(H=Nn(k,R),H===null)throw Nn(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let te,ee,Ft,Ce,zt,L,T,G,J,nt,Z,Ct,ht,xt,re,st,vt,kt,Vt,_t,ne,Kt,we,O;function ut(){te=new Nx(H),te.init(),Kt=new f_(H,te),ee=new Cx(H,te,t,Kt),Ft=new u_(H,te),ee.reverseDepthBuffer&&u&&Ft.buffers.depth.setReversed(!0),Ce=new Ox(H),zt=new Jv,L=new d_(H,te,Ft,zt,ee,Kt,Ce),T=new Ix(x),G=new Ux(x),J=new Xm(H),we=new Ax(H,J),nt=new zx(H,J,Ce,we),Z=new Bx(H,nt,J,Ce),Vt=new kx(H,ee,L),st=new Px(zt),Ct=new Zv(x,T,G,te,ee,we,st),ht=new x_(x,zt),xt=new Qv,re=new r_(te),kt=new Tx(x,T,G,Ft,Z,p,l),vt=new l_(x,Z,ee),O=new v_(H,Ce,ee,Ft),_t=new Rx(H,te,Ce),ne=new Fx(H,te,Ce),Ce.programs=Ct.programs,x.capabilities=ee,x.extensions=te,x.properties=zt,x.renderLists=xt,x.shadowMap=vt,x.state=Ft,x.info=Ce}ut();let K=new Su(x,H);this.xr=K,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let R=te.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=te.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return F},this.setPixelRatio=function(R){R!==void 0&&(F=R,this.setSize(N,W,!1))},this.getSize=function(R){return R.set(N,W)},this.setSize=function(R,k,X=!0){if(K.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=R,W=k,e.width=Math.floor(R*F),e.height=Math.floor(k*F),X===!0&&(e.style.width=R+"px",e.style.height=k+"px"),this.setViewport(0,0,R,k)},this.getDrawingBufferSize=function(R){return R.set(N*F,W*F).floor()},this.setDrawingBufferSize=function(R,k,X){N=R,W=k,F=X,e.width=Math.floor(R*X),e.height=Math.floor(k*X),this.setViewport(0,0,R,k)},this.getCurrentViewport=function(R){return R.copy(A)},this.getViewport=function(R){return R.copy(ct)},this.setViewport=function(R,k,X,q){R.isVector4?ct.set(R.x,R.y,R.z,R.w):ct.set(R,k,X,q),Ft.viewport(A.copy(ct).multiplyScalar(F).round())},this.getScissor=function(R){return R.copy(Mt)},this.setScissor=function(R,k,X,q){R.isVector4?Mt.set(R.x,R.y,R.z,R.w):Mt.set(R,k,X,q),Ft.scissor(D.copy(Mt).multiplyScalar(F).round())},this.getScissorTest=function(){return Lt},this.setScissorTest=function(R){Ft.setScissorTest(Lt=R)},this.setOpaqueSort=function(R){Y=R},this.setTransparentSort=function(R){Q=R},this.getClearColor=function(R){return R.copy(kt.getClearColor())},this.setClearColor=function(){kt.setClearColor.apply(kt,arguments)},this.getClearAlpha=function(){return kt.getClearAlpha()},this.setClearAlpha=function(){kt.setClearAlpha.apply(kt,arguments)},this.clear=function(R=!0,k=!0,X=!0){let q=0;if(R){let B=!1;if(C!==null){let ot=C.texture.format;B=ot===ih||ot===nh||ot===eh}if(B){let ot=C.texture.type,ft=ot===Ui||ot===Cs||ot===po||ot===wr||ot===ju||ot===Qu,St=kt.getClearColor(),wt=kt.getClearAlpha(),Gt=St.r,qt=St.g,Tt=St.b;ft?(g[0]=Gt,g[1]=qt,g[2]=Tt,g[3]=wt,H.clearBufferuiv(H.COLOR,0,g)):(y[0]=Gt,y[1]=qt,y[2]=Tt,y[3]=wt,H.clearBufferiv(H.COLOR,0,y))}else q|=H.COLOR_BUFFER_BIT}k&&(q|=H.DEPTH_BUFFER_BIT),X&&(q|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",j,!1),e.removeEventListener("webglcontextrestored",pt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),xt.dispose(),re.dispose(),zt.dispose(),T.dispose(),G.dispose(),Z.dispose(),we.dispose(),O.dispose(),Ct.dispose(),K.dispose(),K.removeEventListener("sessionstart",pd),K.removeEventListener("sessionend",md),vs.stop()};function j(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function pt(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;let R=Ce.autoReset,k=vt.enabled,X=vt.autoUpdate,q=vt.needsUpdate,B=vt.type;ut(),Ce.autoReset=R,vt.enabled=k,vt.autoUpdate=X,vt.needsUpdate=q,vt.type=B}function dt(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Xt(R){let k=R.target;k.removeEventListener("dispose",Xt),Oe(k)}function Oe(R){on(R),zt.remove(R)}function on(R){let k=zt.get(R).programs;k!==void 0&&(k.forEach(function(X){Ct.releaseProgram(X)}),R.isShaderMaterial&&Ct.releaseShaderCache(R))}this.renderBufferDirect=function(R,k,X,q,B,ot){k===null&&(k=Re);let ft=B.isMesh&&B.matrixWorld.determinant()<0,St=U0(R,k,X,q,B);Ft.setMaterial(q,ft);let wt=X.index,Gt=1;if(q.wireframe===!0){if(wt=nt.getWireframeAttribute(X),wt===void 0)return;Gt=2}let qt=X.drawRange,Tt=X.attributes.position,ae=qt.start*Gt,Te=(qt.start+qt.count)*Gt;ot!==null&&(ae=Math.max(ae,ot.start*Gt),Te=Math.min(Te,(ot.start+ot.count)*Gt)),wt!==null?(ae=Math.max(ae,0),Te=Math.min(Te,wt.count)):Tt!=null&&(ae=Math.max(ae,0),Te=Math.min(Te,Tt.count));let Pe=Te-ae;if(Pe<0||Pe===1/0)return;we.setup(B,q,St,X,wt);let Mn,de=_t;if(wt!==null&&(Mn=J.get(wt),de=ne,de.setIndex(Mn)),B.isMesh)q.wireframe===!0?(Ft.setLineWidth(q.wireframeLinewidth*Be()),de.setMode(H.LINES)):de.setMode(H.TRIANGLES);else if(B.isLine){let Pt=q.linewidth;Pt===void 0&&(Pt=1),Ft.setLineWidth(Pt*Be()),B.isLineSegments?de.setMode(H.LINES):B.isLineLoop?de.setMode(H.LINE_LOOP):de.setMode(H.LINE_STRIP)}else B.isPoints?de.setMode(H.POINTS):B.isSprite&&de.setMode(H.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)de.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(te.get("WEBGL_multi_draw"))de.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Pt=B._multiDrawStarts,bi=B._multiDrawCounts,fe=B._multiDrawCount,qn=wt?J.get(wt).bytesPerElement:1,js=zt.get(q).currentProgram.getUniforms();for(let Tn=0;Tn<fe;Tn++)js.setValue(H,"_gl_DrawID",Tn),de.render(Pt[Tn]/qn,bi[Tn])}else if(B.isInstancedMesh)de.renderInstances(ae,Pe,B.count);else if(X.isInstancedBufferGeometry){let Pt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,bi=Math.min(X.instanceCount,Pt);de.renderInstances(ae,Pe,bi)}else de.render(ae,Pe)};function pe(R,k,X){R.transparent===!0&&R.side===jt&&R.forceSinglePass===!1?(R.side=en,R.needsUpdate=!0,Fo(R,k,X),R.side=Li,R.needsUpdate=!0,Fo(R,k,X),R.side=jt):Fo(R,k,X)}this.compile=function(R,k,X=null){X===null&&(X=R),f=re.get(X),f.init(k),v.push(f),X.traverseVisible(function(B){B.isLight&&B.layers.test(k.layers)&&(f.pushLight(B),B.castShadow&&f.pushShadow(B))}),R!==X&&R.traverseVisible(function(B){B.isLight&&B.layers.test(k.layers)&&(f.pushLight(B),B.castShadow&&f.pushShadow(B))}),f.setupLights();let q=new Set;return R.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let ot=B.material;if(ot)if(Array.isArray(ot))for(let ft=0;ft<ot.length;ft++){let St=ot[ft];pe(St,X,B),q.add(St)}else pe(ot,X,B),q.add(ot)}),v.pop(),f=null,q},this.compileAsync=function(R,k,X=null){let q=this.compile(R,k,X);return new Promise(B=>{function ot(){if(q.forEach(function(ft){zt.get(ft).currentProgram.isReady()&&q.delete(ft)}),q.size===0){B(R);return}setTimeout(ot,10)}te.get("KHR_parallel_shader_compile")!==null?ot():setTimeout(ot,10)})};let Xn=null;function Mi(R){Xn&&Xn(R)}function pd(){vs.stop()}function md(){vs.start()}let vs=new Kf;vs.setAnimationLoop(Mi),typeof self<"u"&&vs.setContext(self),this.setAnimationLoop=function(R){Xn=R,K.setAnimationLoop(R),R===null?vs.stop():vs.start()},K.addEventListener("sessionstart",pd),K.addEventListener("sessionend",md),this.render=function(R,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),K.enabled===!0&&K.isPresenting===!0&&(K.cameraAutoUpdate===!0&&K.updateCamera(k),k=K.getCamera()),R.isScene===!0&&R.onBeforeRender(x,R,k,C),f=re.get(R,v.length),f.init(k),v.push(f),Nt.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),$.setFromProjectionMatrix(Nt),yt=this.localClippingEnabled,it=st.init(this.clippingPlanes,yt),m=xt.get(R,M.length),m.init(),M.push(m),K.enabled===!0&&K.isPresenting===!0){let ot=x.xr.getDepthSensingMesh();ot!==null&&Ol(ot,k,-1/0,x.sortObjects)}Ol(R,k,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(Y,Q),se=K.enabled===!1||K.isPresenting===!1||K.hasDepthSensing()===!1,se&&kt.addToRenderList(m,R),this.info.render.frame++,it===!0&&st.beginShadows();let X=f.state.shadowsArray;vt.render(X,R,k),it===!0&&st.endShadows(),this.info.autoReset===!0&&this.info.reset();let q=m.opaque,B=m.transmissive;if(f.setupLights(),k.isArrayCamera){let ot=k.cameras;if(B.length>0)for(let ft=0,St=ot.length;ft<St;ft++){let wt=ot[ft];yd(q,B,R,wt)}se&&kt.render(R);for(let ft=0,St=ot.length;ft<St;ft++){let wt=ot[ft];gd(m,R,wt,wt.viewport)}}else B.length>0&&yd(q,B,R,k),se&&kt.render(R),gd(m,R,k);C!==null&&(L.updateMultisampleRenderTarget(C),L.updateRenderTargetMipmap(C)),R.isScene===!0&&R.onAfterRender(x,R,k),we.resetDefaultState(),_=-1,b=null,v.pop(),v.length>0?(f=v[v.length-1],it===!0&&st.setGlobalState(x.clippingPlanes,f.state.camera)):f=null,M.pop(),M.length>0?m=M[M.length-1]:m=null};function Ol(R,k,X,q){if(R.visible===!1)return;if(R.layers.test(k.layers)){if(R.isGroup)X=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(k);else if(R.isLight)f.pushLight(R),R.castShadow&&f.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||$.intersectsSprite(R)){q&&Wt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(Nt);let ft=Z.update(R),St=R.material;St.visible&&m.push(R,ft,St,X,Wt.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||$.intersectsObject(R))){let ft=Z.update(R),St=R.material;if(q&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),Wt.copy(R.boundingSphere.center)):(ft.boundingSphere===null&&ft.computeBoundingSphere(),Wt.copy(ft.boundingSphere.center)),Wt.applyMatrix4(R.matrixWorld).applyMatrix4(Nt)),Array.isArray(St)){let wt=ft.groups;for(let Gt=0,qt=wt.length;Gt<qt;Gt++){let Tt=wt[Gt],ae=St[Tt.materialIndex];ae&&ae.visible&&m.push(R,ft,ae,X,Wt.z,Tt)}}else St.visible&&m.push(R,ft,St,X,Wt.z,null)}}let ot=R.children;for(let ft=0,St=ot.length;ft<St;ft++)Ol(ot[ft],k,X,q)}function gd(R,k,X,q){let B=R.opaque,ot=R.transmissive,ft=R.transparent;f.setupLightsView(X),it===!0&&st.setGlobalState(x.clippingPlanes,X),q&&Ft.viewport(A.copy(q)),B.length>0&&zo(B,k,X),ot.length>0&&zo(ot,k,X),ft.length>0&&zo(ft,k,X),Ft.buffers.depth.setTest(!0),Ft.buffers.depth.setMask(!0),Ft.buffers.color.setMask(!0),Ft.setPolygonOffset(!1)}function yd(R,k,X,q){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[q.id]===void 0&&(f.state.transmissionRenderTarget[q.id]=new Ni(1,1,{generateMipmaps:!0,type:te.has("EXT_color_buffer_half_float")||te.has("EXT_color_buffer_float")?Mo:Ui,minFilter:Pi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:oe.workingColorSpace}));let ot=f.state.transmissionRenderTarget[q.id],ft=q.viewport||A;ot.setSize(ft.z,ft.w);let St=x.getRenderTarget();x.setRenderTarget(ot),x.getClearColor(z),U=x.getClearAlpha(),U<1&&x.setClearColor(16777215,.5),x.clear(),se&&kt.render(X);let wt=x.toneMapping;x.toneMapping=rs;let Gt=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),f.setupLightsView(q),it===!0&&st.setGlobalState(x.clippingPlanes,q),zo(R,X,q),L.updateMultisampleRenderTarget(ot),L.updateRenderTargetMipmap(ot),te.has("WEBGL_multisampled_render_to_texture")===!1){let qt=!1;for(let Tt=0,ae=k.length;Tt<ae;Tt++){let Te=k[Tt],Pe=Te.object,Mn=Te.geometry,de=Te.material,Pt=Te.group;if(de.side===jt&&Pe.layers.test(q.layers)){let bi=de.side;de.side=en,de.needsUpdate=!0,xd(Pe,X,q,Mn,de,Pt),de.side=bi,de.needsUpdate=!0,qt=!0}}qt===!0&&(L.updateMultisampleRenderTarget(ot),L.updateRenderTargetMipmap(ot))}x.setRenderTarget(St),x.setClearColor(z,U),Gt!==void 0&&(q.viewport=Gt),x.toneMapping=wt}function zo(R,k,X){let q=k.isScene===!0?k.overrideMaterial:null;for(let B=0,ot=R.length;B<ot;B++){let ft=R[B],St=ft.object,wt=ft.geometry,Gt=q===null?ft.material:q,qt=ft.group;St.layers.test(X.layers)&&xd(St,k,X,wt,Gt,qt)}}function xd(R,k,X,q,B,ot){R.onBeforeRender(x,k,X,q,B,ot),R.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),B.onBeforeRender(x,k,X,q,R,ot),B.transparent===!0&&B.side===jt&&B.forceSinglePass===!1?(B.side=en,B.needsUpdate=!0,x.renderBufferDirect(X,k,q,B,R,ot),B.side=Li,B.needsUpdate=!0,x.renderBufferDirect(X,k,q,B,R,ot),B.side=jt):x.renderBufferDirect(X,k,q,B,R,ot),R.onAfterRender(x,k,X,q,B,ot)}function Fo(R,k,X){k.isScene!==!0&&(k=Re);let q=zt.get(R),B=f.state.lights,ot=f.state.shadowsArray,ft=B.state.version,St=Ct.getParameters(R,B.state,ot,k,X),wt=Ct.getProgramCacheKey(St),Gt=q.programs;q.environment=R.isMeshStandardMaterial?k.environment:null,q.fog=k.fog,q.envMap=(R.isMeshStandardMaterial?G:T).get(R.envMap||q.environment),q.envMapRotation=q.environment!==null&&R.envMap===null?k.environmentRotation:R.envMapRotation,Gt===void 0&&(R.addEventListener("dispose",Xt),Gt=new Map,q.programs=Gt);let qt=Gt.get(wt);if(qt!==void 0){if(q.currentProgram===qt&&q.lightsStateVersion===ft)return _d(R,St),qt}else St.uniforms=Ct.getUniforms(R),R.onBeforeCompile(St,x),qt=Ct.acquireProgram(St,wt),Gt.set(wt,qt),q.uniforms=St.uniforms;let Tt=q.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Tt.clippingPlanes=st.uniform),_d(R,St),q.needsLights=z0(R),q.lightsStateVersion=ft,q.needsLights&&(Tt.ambientLightColor.value=B.state.ambient,Tt.lightProbe.value=B.state.probe,Tt.directionalLights.value=B.state.directional,Tt.directionalLightShadows.value=B.state.directionalShadow,Tt.spotLights.value=B.state.spot,Tt.spotLightShadows.value=B.state.spotShadow,Tt.rectAreaLights.value=B.state.rectArea,Tt.ltc_1.value=B.state.rectAreaLTC1,Tt.ltc_2.value=B.state.rectAreaLTC2,Tt.pointLights.value=B.state.point,Tt.pointLightShadows.value=B.state.pointShadow,Tt.hemisphereLights.value=B.state.hemi,Tt.directionalShadowMap.value=B.state.directionalShadowMap,Tt.directionalShadowMatrix.value=B.state.directionalShadowMatrix,Tt.spotShadowMap.value=B.state.spotShadowMap,Tt.spotLightMatrix.value=B.state.spotLightMatrix,Tt.spotLightMap.value=B.state.spotLightMap,Tt.pointShadowMap.value=B.state.pointShadowMap,Tt.pointShadowMatrix.value=B.state.pointShadowMatrix),q.currentProgram=qt,q.uniformsList=null,qt}function vd(R){if(R.uniformsList===null){let k=R.currentProgram.getUniforms();R.uniformsList=Mr.seqWithValue(k.seq,R.uniforms)}return R.uniformsList}function _d(R,k){let X=zt.get(R);X.outputColorSpace=k.outputColorSpace,X.batching=k.batching,X.batchingColor=k.batchingColor,X.instancing=k.instancing,X.instancingColor=k.instancingColor,X.instancingMorph=k.instancingMorph,X.skinning=k.skinning,X.morphTargets=k.morphTargets,X.morphNormals=k.morphNormals,X.morphColors=k.morphColors,X.morphTargetsCount=k.morphTargetsCount,X.numClippingPlanes=k.numClippingPlanes,X.numIntersection=k.numClipIntersection,X.vertexAlphas=k.vertexAlphas,X.vertexTangents=k.vertexTangents,X.toneMapping=k.toneMapping}function U0(R,k,X,q,B){k.isScene!==!0&&(k=Re),L.resetTextureUnits();let ot=k.fog,ft=q.isMeshStandardMaterial?k.environment:null,St=C===null?x.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Dr,wt=(q.isMeshStandardMaterial?G:T).get(q.envMap||ft),Gt=q.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,qt=!!X.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Tt=!!X.morphAttributes.position,ae=!!X.morphAttributes.normal,Te=!!X.morphAttributes.color,Pe=rs;q.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(Pe=x.toneMapping);let Mn=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,de=Mn!==void 0?Mn.length:0,Pt=zt.get(q),bi=f.state.lights;if(it===!0&&(yt===!0||R!==b)){let zn=R===b&&q.id===_;st.setState(q,R,zn)}let fe=!1;q.version===Pt.__version?(Pt.needsLights&&Pt.lightsStateVersion!==bi.state.version||Pt.outputColorSpace!==St||B.isBatchedMesh&&Pt.batching===!1||!B.isBatchedMesh&&Pt.batching===!0||B.isBatchedMesh&&Pt.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Pt.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Pt.instancing===!1||!B.isInstancedMesh&&Pt.instancing===!0||B.isSkinnedMesh&&Pt.skinning===!1||!B.isSkinnedMesh&&Pt.skinning===!0||B.isInstancedMesh&&Pt.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Pt.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Pt.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Pt.instancingMorph===!1&&B.morphTexture!==null||Pt.envMap!==wt||q.fog===!0&&Pt.fog!==ot||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==st.numPlanes||Pt.numIntersection!==st.numIntersection)||Pt.vertexAlphas!==Gt||Pt.vertexTangents!==qt||Pt.morphTargets!==Tt||Pt.morphNormals!==ae||Pt.morphColors!==Te||Pt.toneMapping!==Pe||Pt.morphTargetsCount!==de)&&(fe=!0):(fe=!0,Pt.__version=q.version);let qn=Pt.currentProgram;fe===!0&&(qn=Fo(q,k,B));let js=!1,Tn=!1,$r=!1,Ie=qn.getUniforms(),ai=Pt.uniforms;if(Ft.useProgram(qn.program)&&(js=!0,Tn=!0,$r=!0),q.id!==_&&(_=q.id,Tn=!0),js||b!==R){Ft.buffers.depth.getReversed()?(at.copy(R.projectionMatrix),wm(at),Tm(at),Ie.setValue(H,"projectionMatrix",at)):Ie.setValue(H,"projectionMatrix",R.projectionMatrix),Ie.setValue(H,"viewMatrix",R.matrixWorldInverse);let Ki=Ie.map.cameraPosition;Ki!==void 0&&Ki.setValue(H,Ht.setFromMatrixPosition(R.matrixWorld)),ee.logarithmicDepthBuffer&&Ie.setValue(H,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Ie.setValue(H,"isOrthographic",R.isOrthographicCamera===!0),b!==R&&(b=R,Tn=!0,$r=!0)}if(B.isSkinnedMesh){Ie.setOptional(H,B,"bindMatrix"),Ie.setOptional(H,B,"bindMatrixInverse");let zn=B.skeleton;zn&&(zn.boneTexture===null&&zn.computeBoneTexture(),Ie.setValue(H,"boneTexture",zn.boneTexture,L))}B.isBatchedMesh&&(Ie.setOptional(H,B,"batchingTexture"),Ie.setValue(H,"batchingTexture",B._matricesTexture,L),Ie.setOptional(H,B,"batchingIdTexture"),Ie.setValue(H,"batchingIdTexture",B._indirectTexture,L),Ie.setOptional(H,B,"batchingColorTexture"),B._colorsTexture!==null&&Ie.setValue(H,"batchingColorTexture",B._colorsTexture,L));let Zr=X.morphAttributes;if((Zr.position!==void 0||Zr.normal!==void 0||Zr.color!==void 0)&&Vt.update(B,X,qn),(Tn||Pt.receiveShadow!==B.receiveShadow)&&(Pt.receiveShadow=B.receiveShadow,Ie.setValue(H,"receiveShadow",B.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(ai.envMap.value=wt,ai.flipEnvMap.value=wt.isCubeTexture&&wt.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&k.environment!==null&&(ai.envMapIntensity.value=k.environmentIntensity),Tn&&(Ie.setValue(H,"toneMappingExposure",x.toneMappingExposure),Pt.needsLights&&N0(ai,$r),ot&&q.fog===!0&&ht.refreshFogUniforms(ai,ot),ht.refreshMaterialUniforms(ai,q,F,W,f.state.transmissionRenderTarget[R.id]),Mr.upload(H,vd(Pt),ai,L)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Mr.upload(H,vd(Pt),ai,L),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Ie.setValue(H,"center",B.center),Ie.setValue(H,"modelViewMatrix",B.modelViewMatrix),Ie.setValue(H,"normalMatrix",B.normalMatrix),Ie.setValue(H,"modelMatrix",B.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let zn=q.uniformsGroups;for(let Ki=0,$i=zn.length;Ki<$i;Ki++){let Md=zn[Ki];O.update(Md,qn),O.bind(Md,qn)}}return qn}function N0(R,k){R.ambientLightColor.needsUpdate=k,R.lightProbe.needsUpdate=k,R.directionalLights.needsUpdate=k,R.directionalLightShadows.needsUpdate=k,R.pointLights.needsUpdate=k,R.pointLightShadows.needsUpdate=k,R.spotLights.needsUpdate=k,R.spotLightShadows.needsUpdate=k,R.rectAreaLights.needsUpdate=k,R.hemisphereLights.needsUpdate=k}function z0(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(R,k,X){zt.get(R.texture).__webglTexture=k,zt.get(R.depthTexture).__webglTexture=X;let q=zt.get(R);q.__hasExternalTextures=!0,q.__autoAllocateDepthBuffer=X===void 0,q.__autoAllocateDepthBuffer||te.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(R,k){let X=zt.get(R);X.__webglFramebuffer=k,X.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(R,k=0,X=0){C=R,E=k,S=X;let q=!0,B=null,ot=!1,ft=!1;if(R){let wt=zt.get(R);if(wt.__useDefaultFramebuffer!==void 0)Ft.bindFramebuffer(H.FRAMEBUFFER,null),q=!1;else if(wt.__webglFramebuffer===void 0)L.setupRenderTarget(R);else if(wt.__hasExternalTextures)L.rebindTextures(R,zt.get(R.texture).__webglTexture,zt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Tt=R.depthTexture;if(wt.__boundDepthTexture!==Tt){if(Tt!==null&&zt.has(Tt)&&(R.width!==Tt.image.width||R.height!==Tt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");L.setupDepthRenderbuffer(R)}}let Gt=R.texture;(Gt.isData3DTexture||Gt.isDataArrayTexture||Gt.isCompressedArrayTexture)&&(ft=!0);let qt=zt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(qt[k])?B=qt[k][X]:B=qt[k],ot=!0):R.samples>0&&L.useMultisampledRTT(R)===!1?B=zt.get(R).__webglMultisampledFramebuffer:Array.isArray(qt)?B=qt[X]:B=qt,A.copy(R.viewport),D.copy(R.scissor),I=R.scissorTest}else A.copy(ct).multiplyScalar(F).floor(),D.copy(Mt).multiplyScalar(F).floor(),I=Lt;if(Ft.bindFramebuffer(H.FRAMEBUFFER,B)&&q&&Ft.drawBuffers(R,B),Ft.viewport(A),Ft.scissor(D),Ft.setScissorTest(I),ot){let wt=zt.get(R.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+k,wt.__webglTexture,X)}else if(ft){let wt=zt.get(R.texture),Gt=k||0;H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,wt.__webglTexture,X||0,Gt)}_=-1},this.readRenderTargetPixels=function(R,k,X,q,B,ot,ft){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let St=zt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&ft!==void 0&&(St=St[ft]),St){Ft.bindFramebuffer(H.FRAMEBUFFER,St);try{let wt=R.texture,Gt=wt.format,qt=wt.type;if(!ee.textureFormatReadable(Gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ee.textureTypeReadable(qt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=R.width-q&&X>=0&&X<=R.height-B&&H.readPixels(k,X,q,B,Kt.convert(Gt),Kt.convert(qt),ot)}finally{let wt=C!==null?zt.get(C).__webglFramebuffer:null;Ft.bindFramebuffer(H.FRAMEBUFFER,wt)}}},this.readRenderTargetPixelsAsync=async function(R,k,X,q,B,ot,ft){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let St=zt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&ft!==void 0&&(St=St[ft]),St){let wt=R.texture,Gt=wt.format,qt=wt.type;if(!ee.textureFormatReadable(Gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ee.textureTypeReadable(qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(k>=0&&k<=R.width-q&&X>=0&&X<=R.height-B){Ft.bindFramebuffer(H.FRAMEBUFFER,St);let Tt=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,Tt),H.bufferData(H.PIXEL_PACK_BUFFER,ot.byteLength,H.STREAM_READ),H.readPixels(k,X,q,B,Kt.convert(Gt),Kt.convert(qt),0);let ae=C!==null?zt.get(C).__webglFramebuffer:null;Ft.bindFramebuffer(H.FRAMEBUFFER,ae);let Te=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await Sm(H,Te,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,Tt),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,ot),H.deleteBuffer(Tt),H.deleteSync(Te),ot}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(R,k=null,X=0){R.isTexture!==!0&&(lo("WebGLRenderer: copyFramebufferToTexture function signature has changed."),k=arguments[0]||null,R=arguments[1]);let q=Math.pow(2,-X),B=Math.floor(R.image.width*q),ot=Math.floor(R.image.height*q),ft=k!==null?k.x:0,St=k!==null?k.y:0;L.setTexture2D(R,0),H.copyTexSubImage2D(H.TEXTURE_2D,X,0,0,ft,St,B,ot),Ft.unbindTexture()},this.copyTextureToTexture=function(R,k,X=null,q=null,B=0){R.isTexture!==!0&&(lo("WebGLRenderer: copyTextureToTexture function signature has changed."),q=arguments[0]||null,R=arguments[1],k=arguments[2],B=arguments[3]||0,X=null);let ot,ft,St,wt,Gt,qt,Tt,ae,Te,Pe=R.isCompressedTexture?R.mipmaps[B]:R.image;X!==null?(ot=X.max.x-X.min.x,ft=X.max.y-X.min.y,St=X.isBox3?X.max.z-X.min.z:1,wt=X.min.x,Gt=X.min.y,qt=X.isBox3?X.min.z:0):(ot=Pe.width,ft=Pe.height,St=Pe.depth||1,wt=0,Gt=0,qt=0),q!==null?(Tt=q.x,ae=q.y,Te=q.z):(Tt=0,ae=0,Te=0);let Mn=Kt.convert(k.format),de=Kt.convert(k.type),Pt;k.isData3DTexture?(L.setTexture3D(k,0),Pt=H.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(L.setTexture2DArray(k,0),Pt=H.TEXTURE_2D_ARRAY):(L.setTexture2D(k,0),Pt=H.TEXTURE_2D),H.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,k.flipY),H.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),H.pixelStorei(H.UNPACK_ALIGNMENT,k.unpackAlignment);let bi=H.getParameter(H.UNPACK_ROW_LENGTH),fe=H.getParameter(H.UNPACK_IMAGE_HEIGHT),qn=H.getParameter(H.UNPACK_SKIP_PIXELS),js=H.getParameter(H.UNPACK_SKIP_ROWS),Tn=H.getParameter(H.UNPACK_SKIP_IMAGES);H.pixelStorei(H.UNPACK_ROW_LENGTH,Pe.width),H.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Pe.height),H.pixelStorei(H.UNPACK_SKIP_PIXELS,wt),H.pixelStorei(H.UNPACK_SKIP_ROWS,Gt),H.pixelStorei(H.UNPACK_SKIP_IMAGES,qt);let $r=R.isDataArrayTexture||R.isData3DTexture,Ie=k.isDataArrayTexture||k.isData3DTexture;if(R.isRenderTargetTexture||R.isDepthTexture){let ai=zt.get(R),Zr=zt.get(k),zn=zt.get(ai.__renderTarget),Ki=zt.get(Zr.__renderTarget);Ft.bindFramebuffer(H.READ_FRAMEBUFFER,zn.__webglFramebuffer),Ft.bindFramebuffer(H.DRAW_FRAMEBUFFER,Ki.__webglFramebuffer);for(let $i=0;$i<St;$i++)$r&&H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,zt.get(R).__webglTexture,B,qt+$i),R.isDepthTexture?(Ie&&H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,zt.get(k).__webglTexture,B,Te+$i),H.blitFramebuffer(wt,Gt,ot,ft,Tt,ae,ot,ft,H.DEPTH_BUFFER_BIT,H.NEAREST)):Ie?H.copyTexSubImage3D(Pt,B,Tt,ae,Te+$i,wt,Gt,ot,ft):H.copyTexSubImage2D(Pt,B,Tt,ae,Te+$i,wt,Gt,ot,ft);Ft.bindFramebuffer(H.READ_FRAMEBUFFER,null),Ft.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else Ie?R.isDataTexture||R.isData3DTexture?H.texSubImage3D(Pt,B,Tt,ae,Te,ot,ft,St,Mn,de,Pe.data):k.isCompressedArrayTexture?H.compressedTexSubImage3D(Pt,B,Tt,ae,Te,ot,ft,St,Mn,Pe.data):H.texSubImage3D(Pt,B,Tt,ae,Te,ot,ft,St,Mn,de,Pe):R.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,B,Tt,ae,ot,ft,Mn,de,Pe.data):R.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,B,Tt,ae,Pe.width,Pe.height,Mn,Pe.data):H.texSubImage2D(H.TEXTURE_2D,B,Tt,ae,ot,ft,Mn,de,Pe);H.pixelStorei(H.UNPACK_ROW_LENGTH,bi),H.pixelStorei(H.UNPACK_IMAGE_HEIGHT,fe),H.pixelStorei(H.UNPACK_SKIP_PIXELS,qn),H.pixelStorei(H.UNPACK_SKIP_ROWS,js),H.pixelStorei(H.UNPACK_SKIP_IMAGES,Tn),B===0&&k.generateMipmaps&&H.generateMipmap(Pt),Ft.unbindTexture()},this.copyTextureToTexture3D=function(R,k,X=null,q=null,B=0){return R.isTexture!==!0&&(lo("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,q=arguments[1]||null,R=arguments[2],k=arguments[3],B=arguments[4]||0),lo('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(R,k,X,q,B)},this.initRenderTarget=function(R){zt.get(R).__webglFramebuffer===void 0&&L.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?L.setTextureCube(R,0):R.isData3DTexture?L.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?L.setTexture2DArray(R,0):L.setTexture2D(R,0),Ft.unbindTexture()},this.resetState=function(){E=0,S=0,C=null,Ft.reset(),we.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ii}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}},Ua=class n{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new rt(t),this.density=e}clone(){return new n(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Rr=class extends Qe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new yn,this.environmentIntensity=1,this.environmentRotation=new yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},wu=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=au,this.updateRanges=[],this.version=0,this.uuid=os()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=os()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=os()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},pn=new P,Na=class n{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)pn.fromBufferAttribute(this,e),pn.applyMatrix4(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)pn.fromBufferAttribute(this,e),pn.applyNormalMatrix(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)pn.fromBufferAttribute(this,e),pn.transformDirection(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=ci(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ye(i,this.array)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=ci(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=ci(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=ci(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=ci(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array),s=ye(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ye(e,this.array),i=ye(i,this.array),s=ye(s,this.array),r=ye(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Zt(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new n(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},En=class extends Jn{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new rt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},fr,eo=new P,pr=new P,mr=new P,gr=new bt,no=new bt,Qf=new Jt,ra=new P,io=new P,oa=new P,Mf=new bt,mc=new bt,bf=new bt,Pn=class extends Qe{constructor(t=new En){if(super(),this.isSprite=!0,this.type="Sprite",fr===void 0){fr=new Me;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new wu(e,5);fr.setIndex([0,1,2,0,2,3]),fr.setAttribute("position",new Na(i,3,0,!1)),fr.setAttribute("uv",new Na(i,2,3,!1))}this.geometry=fr,this.material=t,this.center=new bt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),pr.setFromMatrixScale(this.matrixWorld),Qf.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),mr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&pr.multiplyScalar(-mr.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let o=this.center;aa(ra.set(-.5,-.5,0),mr,o,pr,s,r),aa(io.set(.5,-.5,0),mr,o,pr,s,r),aa(oa.set(.5,.5,0),mr,o,pr,s,r),Mf.set(0,0),mc.set(1,0),bf.set(1,1);let a=t.ray.intersectTriangle(ra,io,oa,!1,eo);if(a===null&&(aa(io.set(-.5,.5,0),mr,o,pr,s,r),mc.set(0,1),a=t.ray.intersectTriangle(ra,oa,io,!1,eo),a===null))return;let l=t.ray.origin.distanceTo(eo);l<t.near||l>t.far||e.push({distance:l,point:eo.clone(),uv:is.getInterpolation(eo,ra,io,oa,Mf,mc,bf,new bt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function aa(n,t,e,i,s,r){gr.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(no.x=r*gr.x-s*gr.y,no.y=s*gr.x+r*gr.y):no.copy(gr),n.copy(t),n.x+=no.x,n.y+=no.y,n.applyMatrix4(Qf)}var Tu=class extends bn{constructor(t=null,e=1,i=1,s,r,o,a,l,c=Cn,d=Cn,h,u){super(null,o,a,l,c,d,s,r,h,u),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var za=class extends Zt{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},yr=new Jt,Ef=new Jt,la=[],Sf=new zi,__=new Jt,so=new mt,ro=new Fi,ls=class extends mt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new za(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,__)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new zi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,yr),Sf.copy(t.boundingBox).applyMatrix4(yr),this.boundingBox.union(Sf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Fi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,yr),ro.copy(t.boundingSphere).applyMatrix4(yr),this.boundingSphere.union(ro)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(t,e){let i=this.matrixWorld,s=this.count;if(so.geometry=this.geometry,so.material=this.material,so.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ro.copy(this.boundingSphere),ro.applyMatrix4(i),t.ray.intersectsSphere(ro)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,yr),Ef.multiplyMatrices(i,yr),so.matrixWorld=Ef,so.raycast(t,la);for(let o=0,a=la.length;o<a;o++){let l=la[o];l.instanceId=r,l.object=this,e.push(l)}la.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new za(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Tu(new Float32Array(s*this.count),s,this.count,th,hi));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;r[l]=a,r.set(i,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var yo=class extends Jn{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new rt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Fa=new P,Oa=new P,wf=new Jt,oo=new mo,ca=new Fi,gc=new P,Tf=new P,ka=class extends Qe{constructor(t=new Me,e=new yo){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)Fa.fromBufferAttribute(e,s-1),Oa.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=Fa.distanceTo(Oa);t.setAttribute("lineDistance",new me(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ca.copy(i.boundingSphere),ca.applyMatrix4(s),ca.radius+=r,t.ray.intersectsSphere(ca)===!1)return;wf.copy(s).invert(),oo.copy(t.ray).applyMatrix4(wf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,d=i.index,u=i.attributes.position;if(d!==null){let p=Math.max(0,o.start),g=Math.min(d.count,o.start+o.count);for(let y=p,m=g-1;y<m;y+=c){let f=d.getX(y),M=d.getX(y+1),v=ua(this,t,oo,l,f,M);v&&e.push(v)}if(this.isLineLoop){let y=d.getX(g-1),m=d.getX(p),f=ua(this,t,oo,l,y,m);f&&e.push(f)}}else{let p=Math.max(0,o.start),g=Math.min(u.count,o.start+o.count);for(let y=p,m=g-1;y<m;y+=c){let f=ua(this,t,oo,l,y,y+1);f&&e.push(f)}if(this.isLineLoop){let y=ua(this,t,oo,l,g-1,p);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function ua(n,t,e,i,s,r){let o=n.geometry.attributes.position;if(Fa.fromBufferAttribute(o,s),Oa.fromBufferAttribute(o,r),e.distanceSqToSegment(Fa,Oa,gc,Tf)>i)return;gc.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(gc);if(!(l<t.near||l>t.far))return{distance:l,point:Tf.clone().applyMatrix4(n.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:n}}var xo=class extends Jn{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new rt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Af=new Jt,Au=new mo,ha=new Fi,da=new P,Ps=class extends Qe{constructor(t=new Me,e=new xo){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ha.copy(i.boundingSphere),ha.applyMatrix4(s),ha.radius+=r,t.ray.intersectsSphere(ha)===!1)return;Af.copy(s).invert(),Au.copy(t.ray).applyMatrix4(Af);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,h=i.attributes.position;if(c!==null){let u=Math.max(0,o.start),p=Math.min(c.count,o.start+o.count);for(let g=u,y=p;g<y;g++){let m=c.getX(g);da.fromBufferAttribute(h,m),Rf(da,m,l,s,t,e,this)}}else{let u=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let g=u,y=p;g<y;g++)da.fromBufferAttribute(h,g),Rf(da,g,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Rf(n,t,e,i,s,r,o){let a=Au.distanceSqToPoint(n);if(a<e){let l=new P;Au.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Bn=class extends bn{constructor(t,e,i,s,r,o,a,l,c){super(t,e,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},jn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let i=this.getLengths(),s=0,r=i.length,o;e?o=e:o=t*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=i[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===o)return s/(r-1);let d=i[s],u=i[s+1]-d,p=(o-d)/u;return(s+p)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new bt:new P);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){let i=new P,s=[],r=[],o=[],a=new P,l=new Jt;for(let p=0;p<=t;p++){let g=p/t;s[p]=this.getTangentAt(g,new P)}r[0]=new P,o[0]=new P;let c=Number.MAX_VALUE,d=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=c&&(c=d,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),u<=c&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(cn(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(a,g))}o[p].crossVectors(s[p],r[p])}if(e===!0){let p=Math.acos(cn(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(p=-p);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],p*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Ba=class extends jn{constructor(t=0,e=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new bt){let i=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=l-this.aX,p=c-this.aY;l=u*d-p*h+this.aX,c=u*h+p*d+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Ru=class extends Ba{constructor(t,e,i,s,r,o){super(t,e,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function oh(){let n=0,t=0,e=0,i=0;function s(r,o,a,l){n=r,t=a,e=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,d,h){let u=(o-r)/c-(a-r)/(c+d)+(a-o)/d,p=(a-o)/d-(l-o)/(d+h)+(l-a)/h;u*=d,p*=d,s(o,a,u,p)},calc:function(r){let o=r*r,a=o*r;return n+t*r+e*o+i*a}}}var fa=new P,yc=new oh,xc=new oh,vc=new oh,vo=class extends jn{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new P){let i=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,d;this.closed||a>0?c=s[(a-1)%r]:(fa.subVectors(s[0],s[1]).add(s[0]),c=fa);let h=s[a%r],u=s[(a+1)%r];if(this.closed||a+2<r?d=s[(a+2)%r]:(fa.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=fa),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(h),p),y=Math.pow(h.distanceToSquared(u),p),m=Math.pow(u.distanceToSquared(d),p);y<1e-4&&(y=1),g<1e-4&&(g=y),m<1e-4&&(m=y),yc.initNonuniformCatmullRom(c.x,h.x,u.x,d.x,g,y,m),xc.initNonuniformCatmullRom(c.y,h.y,u.y,d.y,g,y,m),vc.initNonuniformCatmullRom(c.z,h.z,u.z,d.z,g,y,m)}else this.curveType==="catmullrom"&&(yc.initCatmullRom(c.x,h.x,u.x,d.x,this.tension),xc.initCatmullRom(c.y,h.y,u.y,d.y,this.tension),vc.initCatmullRom(c.z,h.z,u.z,d.z,this.tension));return i.set(yc.calc(l),xc.calc(l),vc.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new P().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Cf(n,t,e,i,s){let r=(i-t)*.5,o=(s-e)*.5,a=n*n,l=n*a;return(2*e-2*i+r+o)*l+(-3*e+3*i-2*r-o)*a+r*n+e}function M_(n,t){let e=1-n;return e*e*t}function b_(n,t){return 2*(1-n)*n*t}function E_(n,t){return n*n*t}function ho(n,t,e,i){return M_(n,t)+b_(n,e)+E_(n,i)}function S_(n,t){let e=1-n;return e*e*e*t}function w_(n,t){let e=1-n;return 3*e*e*n*t}function T_(n,t){return 3*(1-n)*n*n*t}function A_(n,t){return n*n*n*t}function fo(n,t,e,i,s){return S_(n,t)+w_(n,e)+T_(n,i)+A_(n,s)}var Cu=class extends jn{constructor(t=new bt,e=new bt,i=new bt,s=new bt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new bt){let i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(fo(t,s.x,r.x,o.x,a.x),fo(t,s.y,r.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Pu=class extends jn{constructor(t=new P,e=new P,i=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new P){let i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(fo(t,s.x,r.x,o.x,a.x),fo(t,s.y,r.y,o.y,a.y),fo(t,s.z,r.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Iu=class extends jn{constructor(t=new bt,e=new bt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new bt){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new bt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Du=class extends jn{constructor(t=new P,e=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new P){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Lu=class extends jn{constructor(t=new bt,e=new bt,i=new bt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new bt){let i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(ho(t,s.x,r.x,o.x),ho(t,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Cr=class extends jn{constructor(t=new P,e=new P,i=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new P){let i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(ho(t,s.x,r.x,o.x),ho(t,s.y,r.y,o.y),ho(t,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Uu=class extends jn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new bt){let i=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],d=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return i.set(Cf(a,l.x,c.x,d.x,h.x),Cf(a,l.y,c.y,d.y,h.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new bt().fromArray(s))}return this}},R_=Object.freeze({__proto__:null,ArcCurve:Ru,CatmullRomCurve3:vo,CubicBezierCurve:Cu,CubicBezierCurve3:Pu,EllipseCurve:Ba,LineCurve:Iu,LineCurve3:Du,QuadraticBezierCurve:Lu,QuadraticBezierCurve3:Cr,SplineCurve:Uu});var be=class n extends Me{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let d=[],h=[],u=[],p=[],g=0,y=[],m=i/2,f=0;M(),o===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(d),this.setAttribute("position",new me(h,3)),this.setAttribute("normal",new me(u,3)),this.setAttribute("uv",new me(p,2));function M(){let x=new P,w=new P,E=0,S=(e-t)/i;for(let C=0;C<=r;C++){let _=[],b=C/r,A=b*(e-t)+t;for(let D=0;D<=s;D++){let I=D/s,z=I*l+a,U=Math.sin(z),N=Math.cos(z);w.x=A*U,w.y=-b*i+m,w.z=A*N,h.push(w.x,w.y,w.z),x.set(U,S,N).normalize(),u.push(x.x,x.y,x.z),p.push(I,1-b),_.push(g++)}y.push(_)}for(let C=0;C<s;C++)for(let _=0;_<r;_++){let b=y[_][C],A=y[_+1][C],D=y[_+1][C+1],I=y[_][C+1];(t>0||_!==0)&&(d.push(b,A,I),E+=3),(e>0||_!==r-1)&&(d.push(A,D,I),E+=3)}c.addGroup(f,E,0),f+=E}function v(x){let w=g,E=new bt,S=new P,C=0,_=x===!0?t:e,b=x===!0?1:-1;for(let D=1;D<=s;D++)h.push(0,m*b,0),u.push(0,b,0),p.push(.5,.5),g++;let A=g;for(let D=0;D<=s;D++){let z=D/s*l+a,U=Math.cos(z),N=Math.sin(z);S.x=_*N,S.y=m*b,S.z=_*U,h.push(S.x,S.y,S.z),u.push(0,b,0),E.x=U*.5+.5,E.y=N*.5*b+.5,p.push(E.x,E.y),g++}for(let D=0;D<s;D++){let I=w+D,z=A+D;x===!0?d.push(z,z+1,I):d.push(z+1,z,I),C+=3}c.addGroup(f,C,x===!0?1:2),f+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},tn=class n extends be{constructor(t=1,e=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new n(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Nu=class n extends Me{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};let r=[],o=[];a(s),c(i),d(),this.setAttribute("position",new me(r,3)),this.setAttribute("normal",new me(r.slice(),3)),this.setAttribute("uv",new me(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(M){let v=new P,x=new P,w=new P;for(let E=0;E<e.length;E+=3)p(e[E+0],v),p(e[E+1],x),p(e[E+2],w),l(v,x,w,M)}function l(M,v,x,w){let E=w+1,S=[];for(let C=0;C<=E;C++){S[C]=[];let _=M.clone().lerp(x,C/E),b=v.clone().lerp(x,C/E),A=E-C;for(let D=0;D<=A;D++)D===0&&C===E?S[C][D]=_:S[C][D]=_.clone().lerp(b,D/A)}for(let C=0;C<E;C++)for(let _=0;_<2*(E-C)-1;_++){let b=Math.floor(_/2);_%2===0?(u(S[C][b+1]),u(S[C+1][b]),u(S[C][b])):(u(S[C][b+1]),u(S[C+1][b+1]),u(S[C+1][b]))}}function c(M){let v=new P;for(let x=0;x<r.length;x+=3)v.x=r[x+0],v.y=r[x+1],v.z=r[x+2],v.normalize().multiplyScalar(M),r[x+0]=v.x,r[x+1]=v.y,r[x+2]=v.z}function d(){let M=new P;for(let v=0;v<r.length;v+=3){M.x=r[v+0],M.y=r[v+1],M.z=r[v+2];let x=m(M)/2/Math.PI+.5,w=f(M)/Math.PI+.5;o.push(x,1-w)}g(),h()}function h(){for(let M=0;M<o.length;M+=6){let v=o[M+0],x=o[M+2],w=o[M+4],E=Math.max(v,x,w),S=Math.min(v,x,w);E>.9&&S<.1&&(v<.2&&(o[M+0]+=1),x<.2&&(o[M+2]+=1),w<.2&&(o[M+4]+=1))}}function u(M){r.push(M.x,M.y,M.z)}function p(M,v){let x=M*3;v.x=t[x+0],v.y=t[x+1],v.z=t[x+2]}function g(){let M=new P,v=new P,x=new P,w=new P,E=new bt,S=new bt,C=new bt;for(let _=0,b=0;_<r.length;_+=9,b+=6){M.set(r[_+0],r[_+1],r[_+2]),v.set(r[_+3],r[_+4],r[_+5]),x.set(r[_+6],r[_+7],r[_+8]),E.set(o[b+0],o[b+1]),S.set(o[b+2],o[b+3]),C.set(o[b+4],o[b+5]),w.copy(M).add(v).add(x).divideScalar(3);let A=m(w);y(E,b+0,M,A),y(S,b+2,v,A),y(C,b+4,x,A)}}function y(M,v,x,w){w<0&&M.x===1&&(o[v]=M.x-1),x.x===0&&x.z===0&&(o[v]=w/2/Math.PI+.5)}function m(M){return Math.atan2(M.z,-M.x)}function f(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.vertices,t.indices,t.radius,t.details)}};var cs=class n extends Nu{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new n(t.radius,t.detail)}};var ze=class n extends Me{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,d=[],h=new P,u=new P,p=[],g=[],y=[],m=[];for(let f=0;f<=i;f++){let M=[],v=f/i,x=0;f===0&&o===0?x=.5/e:f===i&&l===Math.PI&&(x=-.5/e);for(let w=0;w<=e;w++){let E=w/e;h.x=-t*Math.cos(s+E*r)*Math.sin(o+v*a),h.y=t*Math.cos(o+v*a),h.z=t*Math.sin(s+E*r)*Math.sin(o+v*a),g.push(h.x,h.y,h.z),u.copy(h).normalize(),y.push(u.x,u.y,u.z),m.push(E+x,1-v),M.push(c++)}d.push(M)}for(let f=0;f<i;f++)for(let M=0;M<e;M++){let v=d[f][M+1],x=d[f][M],w=d[f+1][M],E=d[f+1][M+1];(f!==0||o>0)&&p.push(v,x,E),(f!==i-1||l<Math.PI)&&p.push(x,w,E)}this.setIndex(p),this.setAttribute("position",new me(g,3)),this.setAttribute("normal",new me(y,3)),this.setAttribute("uv",new me(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Pr=class n extends Me{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let o=[],a=[],l=[],c=[],d=new P,h=new P,u=new P;for(let p=0;p<=i;p++)for(let g=0;g<=s;g++){let y=g/s*r,m=p/i*Math.PI*2;h.x=(t+e*Math.cos(m))*Math.cos(y),h.y=(t+e*Math.cos(m))*Math.sin(y),h.z=e*Math.sin(m),a.push(h.x,h.y,h.z),d.x=t*Math.cos(y),d.y=t*Math.sin(y),u.subVectors(h,d).normalize(),l.push(u.x,u.y,u.z),c.push(g/s),c.push(p/i)}for(let p=1;p<=i;p++)for(let g=1;g<=s;g++){let y=(s+1)*p+g-1,m=(s+1)*(p-1)+g-1,f=(s+1)*(p-1)+g,M=(s+1)*p+g;o.push(y,m,M),o.push(m,f,M)}this.setIndex(o),this.setAttribute("position",new me(a,3)),this.setAttribute("normal",new me(l,3)),this.setAttribute("uv",new me(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var Ha=class n extends Me{constructor(t=new Cr(new P(-1,-1,0),new P(-1,1,0),new P(1,1,0)),e=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new P,l=new P,c=new bt,d=new P,h=[],u=[],p=[],g=[];y(),this.setIndex(g),this.setAttribute("position",new me(h,3)),this.setAttribute("normal",new me(u,3)),this.setAttribute("uv",new me(p,2));function y(){for(let v=0;v<e;v++)m(v);m(r===!1?e:0),M(),f()}function m(v){d=t.getPointAt(v/e,d);let x=o.normals[v],w=o.binormals[v];for(let E=0;E<=s;E++){let S=E/s*Math.PI*2,C=Math.sin(S),_=-Math.cos(S);l.x=_*x.x+C*w.x,l.y=_*x.y+C*w.y,l.z=_*x.z+C*w.z,l.normalize(),u.push(l.x,l.y,l.z),a.x=d.x+i*l.x,a.y=d.y+i*l.y,a.z=d.z+i*l.z,h.push(a.x,a.y,a.z)}}function f(){for(let v=1;v<=e;v++)for(let x=1;x<=s;x++){let w=(s+1)*(v-1)+(x-1),E=(s+1)*v+(x-1),S=(s+1)*v+x,C=(s+1)*(v-1)+x;g.push(w,E,C),g.push(E,S,C)}}function M(){for(let v=0;v<=e;v++)for(let x=0;x<=s;x++)c.x=v/e,c.y=x/s,p.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new n(new R_[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var ke=class extends Jn{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new rt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=sh,this.normalScale=new bt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Va=class extends Jn{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=sh,this.normalScale=new bt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.combine=$u,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function pa(n,t,e){return!n||!e&&n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function C_(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Ir=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=e[++i],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}o=i,i=0;break e}break n}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},zu=class extends Ir{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:wd,endingEnd:wd}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Td:r=t,a=2*e-i;break;case Ad:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Td:o=t,l=2*i-e;break;case Ad:o=1,l=i+s[1]-s[0];break;default:o=t-1,l=e}let c=(i-e)*.5,d=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=r*d,this._offsetNext=o*d}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,d=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,p=this._weightNext,g=(i-e)/(s-e),y=g*g,m=y*g,f=-u*m+2*u*y-u*g,M=(1+u)*m+(-1.5-2*u)*y+(-.5+u)*g+1,v=(-1-p)*m+(1.5+p)*y+.5*g,x=p*m-p*y;for(let w=0;w!==a;++w)r[w]=f*o[d+w]+M*o[c+w]+v*o[l+w]+x*o[h+w];return r}},Fu=class extends Ir{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,d=(i-e)/(s-e),h=1-d;for(let u=0;u!==a;++u)r[u]=o[c+u]*h+o[l+u]*d;return r}},Ou=class extends Ir{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Qn=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=pa(e,this.TimeBufferType),this.values=pa(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:pa(t.times,Array),values:pa(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ou(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Fu(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new zu(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case _a:e=this.InterpolantFactoryMethodDiscrete;break;case ou:e=this.InterpolantFactoryMethodLinear;break;case Bl:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return _a;case this.InterpolantFactoryMethodLinear:return ou;case this.InterpolantFactoryMethodSmooth:return Bl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t}return this}trim(t,e){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&C_(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Bl,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],d=t[a+1];if(c!==d&&(a!==1||c!==t[0]))if(s)l=!0;else{let h=a*i,u=h-i,p=h+i;for(let g=0;g!==i;++g){let y=e[h+g];if(y!==e[u+g]||y!==e[p+g]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let h=a*i,u=o*i;for(let p=0;p!==i;++p)e[u+p]=e[h+p]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Qn.prototype.TimeBufferType=Float32Array;Qn.prototype.ValueBufferType=Float32Array;Qn.prototype.DefaultInterpolation=ou;var Is=class extends Qn{constructor(t,e,i){super(t,e,i)}};Is.prototype.ValueTypeName="bool";Is.prototype.ValueBufferType=Array;Is.prototype.DefaultInterpolation=_a;Is.prototype.InterpolantFactoryMethodLinear=void 0;Is.prototype.InterpolantFactoryMethodSmooth=void 0;var ku=class extends Qn{};ku.prototype.ValueTypeName="color";var Bu=class extends Qn{};Bu.prototype.ValueTypeName="number";var Hu=class extends Ir{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(s-e),c=t*a;for(let d=c+a;c!==d;c+=4)gn.slerpFlat(r,0,o,c-a,o,c,l);return r}},Ga=class extends Qn{InterpolantFactoryMethodLinear(t){return new Hu(this.times,this.values,this.getValueSize(),t)}};Ga.prototype.ValueTypeName="quaternion";Ga.prototype.InterpolantFactoryMethodSmooth=void 0;var Ds=class extends Qn{constructor(t,e,i){super(t,e,i)}};Ds.prototype.ValueTypeName="string";Ds.prototype.ValueBufferType=Array;Ds.prototype.DefaultInterpolation=_a;Ds.prototype.InterpolantFactoryMethodLinear=void 0;Ds.prototype.InterpolantFactoryMethodSmooth=void 0;var Vu=class extends Qn{};Vu.prototype.ValueTypeName="vector";var Gu=class{constructor(t,e,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.itemStart=function(d){a++,r===!1&&s.onStart!==void 0&&s.onStart(d,o,a),r=!0},this.itemEnd=function(d){o++,s.onProgress!==void 0&&s.onProgress(d,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,h){return c.push(d,h),this},this.removeHandler=function(d){let h=c.indexOf(d);return h!==-1&&c.splice(h,2),this},this.getHandler=function(d){for(let h=0,u=c.length;h<u;h+=2){let p=c[h],g=c[h+1];if(p.global&&(p.lastIndex=0),p.test(d))return g}return null}}},P_=new Gu,Wu=class{constructor(t){this.manager=t!==void 0?t:P_,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Wu.DEFAULT_MATERIAL_NAME="__DEFAULT";var _o=class extends Qe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new rt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Wa=class extends _o{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Qe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new rt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},_c=new Jt,Pf=new P,If=new P,Xa=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new bt(512,512),this.map=null,this.mapPass=null,this.matrix=new Jt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new go,this._frameExtents=new bt(1,1),this._viewportCount=1,this._viewports=[new xe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,i=this.matrix;Pf.setFromMatrixPosition(t.matrixWorld),e.position.copy(Pf),If.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(If),e.updateMatrixWorld(),_c.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(_c),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(_c)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Df=new Jt,ao=new P,Mc=new P,Xu=class extends Xa{constructor(){super(new un(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new bt(4,2),this._viewportCount=6,this._viewports=[new xe(2,1,1,1),new xe(0,1,1,1),new xe(3,1,1,1),new xe(1,1,1,1),new xe(3,0,1,1),new xe(1,0,1,1)],this._cubeDirections=[new P(1,0,0),new P(-1,0,0),new P(0,0,1),new P(0,0,-1),new P(0,1,0),new P(0,-1,0)],this._cubeUps=[new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,0,1),new P(0,0,-1)]}updateMatrices(t,e=0){let i=this.camera,s=this.matrix,r=t.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),ao.setFromMatrixPosition(t.matrixWorld),i.position.copy(ao),Mc.copy(i.position),Mc.add(this._cubeDirections[e]),i.up.copy(this._cubeUps[e]),i.lookAt(Mc),i.updateMatrixWorld(),s.makeTranslation(-ao.x,-ao.y,-ao.z),Df.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Df)}},qa=class extends _o{constructor(t,e,i=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new Xu}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},qu=class extends Xa{constructor(){super(new Pa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ya=class extends _o{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Qe.DEFAULT_UP),this.updateMatrix(),this.target=new Qe,this.shadow=new qu}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var ah="\\[\\]\\.:\\/",I_=new RegExp("["+ah+"]","g"),lh="[^"+ah+"]",D_="[^"+ah.replace("\\.","")+"]",L_=/((?:WC+[\/:])*)/.source.replace("WC",lh),U_=/(WCOD+)?/.source.replace("WCOD",D_),N_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",lh),z_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",lh),F_=new RegExp("^"+L_+U_+N_+z_+"$"),O_=["material","materials","bones","map"],Yu=class{constructor(t,e,i){let s=i||Le.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Le=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(I_,"")}static parseTrackName(t){let e=F_.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);O_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let d=0;d<t.length;d++)if(t[d].name===c){c=d;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Le.Composite=Yu;Le.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Le.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Le.prototype.GetterByBindingType=[Le.prototype._getValue_direct,Le.prototype._getValue_array,Le.prototype._getValue_arrayElement,Le.prototype._getValue_toArray];Le.prototype.SetterByBindingTypeAndVersioning=[[Le.prototype._setValue_direct,Le.prototype._setValue_direct_setNeedsUpdate,Le.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Le.prototype._setValue_array,Le.prototype._setValue_array_setNeedsUpdate,Le.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Le.prototype._setValue_arrayElement,Le.prototype._setValue_arrayElement_setNeedsUpdate,Le.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Le.prototype._setValue_fromArray,Le.prototype._setValue_fromArray_setNeedsUpdate,Le.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var SM=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var ep="w7-b5.1",ja=Object.freeze({title:{key:"title",art:"title",accent:"#e8c98a",ink:"#10202a",kicker:"灵墟 · 山门",title:"山门云阶",sub:"石阶自云里下来，人自石阶上进去。",tip:"沿石阶往上，宗门在云海尽头。"},scenes:{key:"scenes",art:"title",accent:"#e8c98a",ink:"#10202a",kicker:"灵墟 · 仙途",title:"山门云阶",sub:"第一笔落在这里，往后各凭灵根。",tip:"先看画，再落第一笔。"},yujian:{key:"yujian",art:"yujian",accent:"#f0d79a",ink:"#0b1a24",kicker:"御剑云游",title:"御剑穿云",sub:"山海在脚下，巨构在云中。",tip:"风从剑脊两侧过，别急着落。"},backhill:{key:"backhill",art:"backhill",accent:"#f0d79a",ink:"#0d1a18",kicker:"后山秘境",title:"三界门 · 心渊塔",sub:"三道门径并立，风从门里各走各的。",tip:"走近石坊，推门即入。"}}),Ja="./assets/art/w7/";function np(n){let t=n==="yujian"||n==="backhill"?n:"title";return{jpg16:`${Ja}keyart-${t}-16x9.jpg`,webp16:`${Ja}keyart-${t}-16x9.webp`,jpg9:`${Ja}keyart-${t}-9x16.jpg`,webp9:`${Ja}keyart-${t}-9x16.webp`}}function k_(){try{let n=JSON.parse(localStorage.getItem("lingxu.settings.v1")||"{}");return n&&typeof n=="object"?n:{}}catch{return{}}}function Ur(n){let t=k_(),e=typeof document<"u"?document.documentElement:null,i=null;try{i=new URLSearchParams(location.search)}catch{}let s=!!(i&&(i.get("lite")==="1"||i.get("lowq")==="1"||i.get("q")==="low")),r=!!(i&&i.get("full")==="1"),o=!!(n&&n.reduced)||!!t.reduceMotion||!!(e&&e.dataset.motion==="reduce")||typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,a=!1,l="";try{let u=navigator.connection||navigator.mozConnection||navigator.webkitConnection;u&&(u.saveData?(a=!0,l="save-data"):/^(slow-2g|2g|3g)$/.test(String(u.effectiveType||""))&&(a=!0,l=`net-${u.effectiveType}`))}catch{}let c=String(t.quality||"").toLowerCase()==="low",d=!r&&(s||c||a||!!(n&&n.lite));return{lite:d,reduced:o,reason:s?"forced-lite":c?"quality-low":l||(d?"lite":"")}}var ch=!1;function ip(){if(ch||typeof document>"u")return;if(document.getElementById("lx-w7b5-style")){ch=!0;return}let n=`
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
  `,t=document.createElement("style");t.id="lx-w7b5-style",t.textContent=n,document.head.appendChild(t),ch=!0}var tp=new Set;function B_(n){if(typeof document>"u"||!n)return;let t=ja[n];if(!t)return;let e=Ur();if(e.lite||e.reduced)return;let i=np(t.art),s=i.webp16;if(!tp.has(s)){tp.add(s);try{let r=new Image;r.decoding="async",r.src=i.webp16}catch{}}}var ti={active:!1,key:"",startedAt:0,duration:0,lite:!1,skipped:!1,done:!1},Qa=null;function H_(n,t){return t?"":`<picture><source media="(max-aspect-ratio: 3/4)" srcset="${n.webp9}" type="image/webp"><source media="(max-aspect-ratio: 3/4)" srcset="${n.jpg9}" type="image/jpeg"><source srcset="${n.webp16}" type="image/webp"><img src="${n.jpg16}" alt="" decoding="async"></picture>`}function sp(n,t,e={}){if(typeof document>"u"){location.href=n;return}let i=ja[t]||ja.title,s=Ur(e);if(s.reduced){ti={active:!1,key:i.key,startedAt:performance.now(),duration:0,lite:!0,skipped:!1,done:!0},window.__lxTransition=ti,e.replace?location.replace(n):location.href=n;return}if(ti.active)return;ip();let r=s.lite||!!e.lite,o=!!e.preview,a=o?Math.max(600,Math.min(5e3,Number(e.duration)||1600)):r?320:Math.max(600,Math.min(1100,Number(e.duration)||760)),l=document.createElement("div");l.className="lx-tr"+(r?" lite":"")+(e.still?" still":""),l.setAttribute("role","status"),l.setAttribute("aria-live","polite"),l.setAttribute("aria-label",`前往 ${i.title}`),l.style.setProperty("--lx-accent",i.accent),l.style.setProperty("--x",e.x!=null?`${Math.round(e.x)}px`:"50%"),l.style.setProperty("--y",e.y!=null?`${Math.round(e.y)}px`:"50%");let c=np(i.art);l.innerHTML=`
    <div class="lx-tr-art" style="background:${r?`radial-gradient(ellipse at 50% 44%, ${i.ink}, #04060a 72%)`:"#0a1016"}">${H_(c,r)}</div>
    <div class="lx-tr-wash"></div>
    <div class="lx-tr-shade"></div>
    <div class="lx-tr-card">
      <div class="lx-tr-kicker">${i.kicker}</div>
      <div class="lx-tr-title">${i.title}</div>
      <div class="lx-tr-ink"></div>
      <div class="lx-tr-sub">${i.sub}</div>
      <div class="lx-tr-hint">${r?"轻量过场 · 轻点即达":"轻点任意处 · 立即前往"}</div>
    </div>`,document.body.appendChild(l);let d=performance.now();ti={active:!0,key:i.key,startedAt:d,duration:a,lite:r,skipped:!1,done:!1},window.__lxTransition=ti;try{document.dispatchEvent(new CustomEvent("lx:transition-start",{detail:{...ti}}))}catch{}let h=!1,u=0,p=()=>{window.removeEventListener("keydown",m,!0),l.removeEventListener("pointerdown",y,!0),clearTimeout(u)},g=f=>{if(!h){h=!0,ti.skipped=!!f,ti.done=!0,ti.active=!1,ti.endedAt=performance.now(),p();try{document.dispatchEvent(new CustomEvent("lx:transition-end",{detail:{...ti}}))}catch{}if(Qa=null,e.onDone&&e.onDone(),o){try{l.remove()}catch{}return}e.replace?location.replace(n):location.href=n}};Qa=()=>g(!0);let y=f=>{f&&f.type==="keydown"&&f.key==="Tab"||(f&&f.preventDefault&&f.type==="pointerdown"&&f.preventDefault(),g(!0))},m=f=>{f.key!=="Tab"&&g(!0)};l.addEventListener("pointerdown",y,!0),window.addEventListener("keydown",m,!0),e.hold||(u=setTimeout(()=>g(!1),a))}function uh(n={}){let t=typeof window<"u"?window.__lxLoading:null,e=t&&t.real&&Number.isFinite(t.startedAt)?t.startedAt:performance.now(),i={real:!0,version:ep,startedAt:e,finishedAt:0,doneWeight:0,totalWeight:0,percent:0,phase:n.phase||"",lite:!!n.lite,tasks:[],finished:!1},s=new Map,r={root:n.root||null,bar:n.bar||null,pct:n.pct||null,phase:n.phaseEl||null,tip:n.tipEl||null};function o(){let p=i.totalWeight>0?Math.max(0,Math.min(100,Math.round(i.doneWeight/i.totalWeight*100))):0;i.percent=p,r.bar&&(r.bar.style.width=`${p}%`),r.pct&&(r.pct.textContent=`${p}%`),r.phase&&i.phase&&(r.phase.textContent=i.phase),r.root&&(r.root.dataset.percent=String(p))}function a(p,g,y=1){if(s.has(p))return s.get(p);let m={id:p,label:g||p,weight:Math.max(.01,Number(y)||1),done:!1,started:!1};return s.set(p,m),i.tasks.push(m),i.totalWeight+=m.weight,o(),m}function l(p){let g=s.get(p);g&&(g.started=!0,i.phase=g.label,o())}function c(p){let g=s.get(p);!g||g.done||(g.done=!0,g.doneAt=performance.now(),i.doneWeight+=g.weight,i.phase=g.label,o())}function d(p){let g=s.get(p);!g||g.done||(g.failed=!0,c(p))}function h(p){i.phase=String(p||""),o()}function u(){i.finished||(i.finished=!0,i.finishedAt=performance.now(),i.elapsedMs=Math.round(i.finishedAt-i.startedAt),o(),r.root&&r.root.classList.add("done"),window.__lxLoading=i)}return o(),window.__lxLoading=i,{state:i,register:a,start:l,complete:c,fail:d,setPhase:h,finish:u,paint:o}}function V_(n,t={}){return sp("#",n,Object.assign({still:!0},t,{preview:!0,hold:!0}))}function G_(){Qa&&Qa()}function W_(n={}){if(typeof document>"u"){n.onSwap?.(),n.onDone?.();return}let t=Ur(n),e=t.lite||!!n.lite;if(t.reduced||!!n.reduced){n.onSwap?.(),n.onDone?.(),window.__lxSceneTransition={active:!1,lite:!0,reduced:!0,duration:0,skipped:!1};return}ip();let s=e?300:760,r=e?150:500,o=n.name||"",a=n.sub||"",l=n.kicker||"灵墟 · 仙途",c=document.createElement("div");c.className="lx-tr scene-tr"+(e?" lite":"")+(n.still?" still":""),c.setAttribute("role","status"),c.setAttribute("aria-live","polite"),c.setAttribute("aria-label",`前往 ${o||l}`),c.style.setProperty("--lx-accent",n.accent||"#e8c98a"),c.style.setProperty("--x",n.x!=null?`${Math.round(n.x)}px`:"50%"),c.style.setProperty("--y",n.y!=null?`${Math.round(n.y)}px`:"50%");let d="";if(e)d=`<div class="lx-tr-art" style="background:radial-gradient(ellipse at 50% 44%, ${n.ink||"#10202a"}, #04060a 72%)"></div>`;else{let E=n.img||"",S=n.srcset||"",C=E?`<img src="${E}"${S?` srcset="${S}" sizes="100vw"`:""} alt="" decoding="async">`:"";d=`<div class="lx-tr-art" style="background:radial-gradient(ellipse at 50% 44%, ${n.ink||"#10202a"}, #04060a 72%)">${C}</div>`}c.innerHTML=`
    ${d}
    <div class="lx-tr-wash"></div>
    <div class="lx-tr-shade"></div>
    <div class="lx-tr-card">
      <div class="lx-tr-kicker">${l}</div>
      <div class="lx-tr-title">${o}</div>
      <div class="lx-tr-ink"></div>
      <div class="lx-tr-sub">${a}</div>
      <div class="lx-tr-hint">${e?"轻量过场 · 轻点即达":"轻点任意处 · 立即抵达"}</div>
    </div>`,document.body.appendChild(c);let h=performance.now(),u={active:!0,lite:e,reduced:!1,duration:s,name:o,startedAt:h,swapped:!1,skipped:!1,done:!1};window.__lxSceneTransition=u;try{document.dispatchEvent(new CustomEvent("lx:scene-transition-start",{detail:{...u}}))}catch{}let p=!1,g=!1,y=0,m=0,f=()=>{if(!g){g=!0,u.swapped=!0;try{n.onSwap?.()}catch(E){console.error("[w7b5] onSwap",E)}}},M=()=>{window.removeEventListener("keydown",w,!0),c.removeEventListener("pointerdown",x,!0),clearTimeout(y),clearTimeout(m)},v=E=>{if(!p){p=!0,u.skipped=!!E,u.done=!0,u.active=!1,u.endedAt=performance.now(),M(),f();try{c.remove()}catch{}try{document.dispatchEvent(new CustomEvent("lx:scene-transition-end",{detail:{...u}}))}catch{}try{n.onDone?.()}catch(S){console.error("[w7b5] onDone",S)}}},x=E=>{E&&E.preventDefault&&E.preventDefault(),v(!0)},w=E=>{E.key!=="Tab"&&v(!0)};c.addEventListener("pointerdown",x,!0),window.addEventListener("keydown",w,!0),y=setTimeout(f,r),!n.hold&&!(typeof window<"u"&&window.__lxSceneHold)&&(m=setTimeout(()=>v(!1),s))}typeof window<"u"&&(window.__lxW7B5=Object.assign(window.__lxW7B5||{},{version:ep,destinations:ja,detectMode:Ur,createLoader:uh,transitionTo:sp,previewTransition:V_,cancelTransition:G_,playSceneTransition:W_,prewarmDestination:B_}));var sn=Math.PI*2,X_=new Set;function Ae(n=1){let t=n>>>0||1;return function(){t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var le=(n,t,e)=>n<t?t:n>e?e:n,Qt=(n,t,e)=>n+(t-n)*e,$e=(n,t,e)=>{let i=le((e-n)/(t-n),0,1);return i*i*(3-2*i)};function tl(n,t,e=0){let i=Math.sin(n*127.1+t*311.7+e*74.7)*43758.5453;return i-Math.floor(i)}function q_(n,t,e=0){let i=Math.floor(n),s=Math.floor(t),r=n-i,o=t-s,a=r*r*(3-2*r),l=o*o*(3-2*o),c=tl(i,s,e),d=tl(i+1,s,e),h=tl(i,s+1,e),u=tl(i+1,s+1,e);return c+(d-c)*a+(h-c)*l+(c-d-h+u)*a*l}function Ke(n,t,e=4,i=0){let s=.5,r=0,o=0;for(let a=0;a<e;a++)r+=s*q_(n,t,i+a*13.7),o+=s,n*=2.03,t*=2.01,s*=.5;return r/o}function Nr(n,t,e=0){let i=0,s=[[1,2,.55],[2,3,.3],[4,5,.18],[7,6,.1],[11,9,.05]];for(let[r,o,a]of s)i+=a*Math.sin(sn*(r*n+o*t)+e*1.7+1.9*Math.sin(sn*(o*n-r*t)+e));return i/1.18}function Hn(n,t){let e=document.createElement("canvas");return e.width=n,e.height=t,e}function ei(n,t,e){let i=Hn(n,t),s=i.getContext("2d"),r=s.createImageData(n,t),o=r.data,a=0;for(let l=0;l<t;l++)for(let c=0;c<n;c++){let d=e(c/(n-1||1),l/(t-1||1),c,l);o[a++]=le(d[0],0,255),o[a++]=le(d[1],0,255),o[a++]=le(d[2],0,255),o[a++]=d.length>3?le(d[3]*255,0,255):255}return s.putImageData(r,0,0),i}function De(n,{wrap:t="repeat",shared:e=!0,aniso:i=4}={}){let s=new Bn(n);return s.colorSpace=Ue,t==="clamp"?s.wrapS=s.wrapT=ui:t==="x"?(s.wrapS=di,s.wrapT=ui):s.wrapS=s.wrapT=di,s.anisotropy=i,s.needsUpdate=!0,e&&X_.add(s),s}var dh='"Lingxu Serif", "Noto Serif SC", "Songti SC", "STSong", "SimSun", "NSimSun", serif';function fh(n,t,e,i,s,r,o="rgba(26,32,31,0.42)",a=1.2){let l=e,c=i,d=r;n.strokeStyle=o,n.lineWidth=a,n.beginPath(),n.moveTo(l,c);let h=4+Math.floor(t()*5);for(let u=0;u<h;u++)d+=(t()-.5)*1.1,l+=Math.cos(d)*(s/h),c+=Math.sin(d)*(s/h),n.lineTo(l,c);n.stroke()}function Y_(n=256,t=256,e=3){return ei(n,t,(i,s,r,o)=>{let a=Ke(r/46,o/46,4,e),l=Ke(r/6,o/6,2,e+11),c=Ke(r/90+5,o/90+2,3,e+23),d=.76+(a-.5)*.34+(l-.5)*.13+(c-.5)*.18;return[174*d,178*d,168*d]})}function K_(n){let t=n.getContext("2d"),e=Ae(77);for(let i=0;i<7;i++)fh(t,e,e()*n.width,e()*n.height,30+e()*60,e()*sn,"rgba(24,30,29,0.36)",1+e());for(let i=0;i<9;i++){let s=t.createRadialGradient(0,0,0,0,0,20+e()*34);s.addColorStop(0,"rgba(86,104,62,0.24)"),s.addColorStop(1,"rgba(86,104,62,0)"),t.save(),t.translate(e()*n.width,e()*n.height),t.fillStyle=s,t.fillRect(-60,-60,120,120),t.restore()}return n}function $_(n=512,t=512,e=7){let i=Hn(n,t),s=i.getContext("2d"),r=4,o=n/r,a=Ae(e*31+5);for(let l=0;l<r;l++)for(let c=0;c<r;c++){let d=.8+(a()-.5)*.18,h=[146*d,150*d,140*d];s.fillStyle=`rgb(${h[0]|0},${h[1]|0},${h[2]|0})`,s.fillRect(c*o,l*o,o,o);for(let u=0;u<900;u++){let p=c*o+a()*o,g=l*o+a()*o,y=.05+a()*.12;s.fillStyle=a()>.48?`rgba(235,232,215,${y})`:`rgba(24,30,28,${y})`;let m=.6+a()*1.6;s.fillRect(p,g,m,m)}for(let u=0;u<3;u++){let p=c*o+a()*o,g=l*o+a()*o,y=14+a()*34,m=s.createRadialGradient(p,g,0,p,g,y),f=a()>.4;m.addColorStop(0,f?"rgba(38,46,42,0.20)":"rgba(210,206,188,0.16)"),m.addColorStop(1,"rgba(0,0,0,0)"),s.fillStyle=m,s.fillRect(p-y,g-y,y*2,y*2)}a()>.35&&fh(s,a,c*o+a()*o,l*o+a()*o,20+a()*40,a()*sn,"rgba(22,28,27,0.38)",1+a()*.8)}s.strokeStyle="rgba(18,23,22,0.82)";for(let l=0;l<=r;l++)s.lineWidth=5,s.beginPath(),s.moveTo(0,l*o),s.lineTo(n,l*o),s.stroke(),s.beginPath(),s.moveTo(l*o,0),s.lineTo(l*o,t),s.stroke();s.strokeStyle="rgba(228,224,206,0.16)",s.lineWidth=1.2;for(let l=0;l<=r;l++)for(let c of[-3,0])s.beginPath(),s.moveTo(0,l*o+3+c),s.lineTo(n,l*o+3+c),s.stroke(),s.beginPath(),s.moveTo(l*o+3+c,0),s.lineTo(l*o+3+c,t),s.stroke();for(let l=0;l<42;l++){let c=a()>.5,d=Math.round(a()*r)*o+(a()-.5)*5,h=a()*(c?t:n),u=s.createRadialGradient(0,0,0,0,0,10+a()*22);u.addColorStop(0,`rgba(74,96,56,${.22+a()*.25})`),u.addColorStop(1,"rgba(74,96,56,0)"),s.save(),s.translate(c?d:h,c?h:d),s.fillStyle=u,s.fillRect(-40,-40,80,80),s.restore()}return i}function Z_(n=512,t=512,e=11){let i=ei(n,t,(o,a,l,c)=>{let d=Ke(l/30,c/90,4,e)*.6+Ke(l/90,c/26,3,e+7)*.4,h=Ke(l/13,c/13,3,e+31),u=.52+(d-.5)*.62+(h-.5)*.22,p=.04*Ke(l/70,c/70,2,e+44)-.02;return[112*u*(1+p),118*u,114*u*(1-p)]}),s=i.getContext("2d"),r=Ae(e*17+3);for(let o=0;o<16;o++){let a=r()*n,l=r()*t*.5,c=s.createLinearGradient(a,l,a+(r()-.5)*20,l+80+r()*120);c.addColorStop(0,"rgba(14,20,20,0.42)"),c.addColorStop(1,"rgba(14,20,20,0)"),s.strokeStyle=c,s.lineWidth=1+r()*2.4,s.beginPath(),s.moveTo(a,l),s.bezierCurveTo(a+(r()-.5)*16,l+30,a+(r()-.5)*22,l+70,a+(r()-.5)*28,l+110+r()*80),s.stroke()}for(let o=0;o<12;o++){let a=s.createRadialGradient(0,0,0,0,0,24+r()*46);a.addColorStop(0,`rgba(66,88,54,${.16+r()*.18})`),a.addColorStop(1,"rgba(66,88,54,0)"),s.save(),s.translate(r()*n,r()*t),s.fillStyle=a,s.fillRect(-80,-80,160,160),s.restore()}for(let o=0;o<10;o++)fh(s,r,r()*n,r()*t,30+r()*70,r()*sn,"rgba(8,12,12,0.55)",1+r()*1.6);return i}function J_(n=256,t=512,e=5){return ei(n,t,(i,s,r,o)=>{let a=.16*Nr(i*2,s*1,e)+.06*Nr(i*4,s*2,e+9),l=.5+.5*Math.sin(sn*(i*9+a*4)),c=.5+.5*Math.sin(sn*(i*31+a*9+.3)),d=Ke(r/26,o/40,2,e+3),h=.68+l*.26+(c-.5)*.1+(d-.5)*.16;return d>.72&&(h*=.82),[176*h,132*h,92*h]})}function j_(n=256,t=256,e=9){let i=ei(n,t,(l,c,d,h)=>{let p=.72+(Ke(d/30,h/30,3,e)-.5)*.3;return[62*p,74*p,78*p]}),s=i.getContext("2d"),r=Ae(e*7+1),o=8,a=n/o;for(let l=0;l<o;l++){let c=l*a,d=s.createLinearGradient(c,0,c+a,0);d.addColorStop(0,"rgba(10,14,15,0.62)"),d.addColorStop(.38,"rgba(182,196,196,0.22)"),d.addColorStop(.55,"rgba(182,196,196,0.10)"),d.addColorStop(.82,"rgba(8,12,13,0.55)"),d.addColorStop(1,"rgba(8,12,13,0.7)"),s.fillStyle=d,s.fillRect(c,0,a,t)}for(let l=0;l<t;l+=32){let c=s.createLinearGradient(0,l,0,l+32);c.addColorStop(0,"rgba(8,11,12,0.62)"),c.addColorStop(.16,"rgba(8,11,12,0.3)"),c.addColorStop(.34,"rgba(200,210,206,0.10)"),c.addColorStop(1,"rgba(8,11,12,0.12)"),s.fillStyle=c,s.fillRect(0,l,n,32)}for(let l=0;l<26;l++){let c=s.createRadialGradient(0,0,0,0,0,6+r()*16);c.addColorStop(0,`rgba(84,104,60,${.18+r()*.24})`),c.addColorStop(1,"rgba(84,104,60,0)"),s.save(),s.translate(r()*n,r()*t),s.fillStyle=c,s.fillRect(-30,-30,60,60),s.restore()}return i}function Q_(n=128,t=256,e=13){return ei(n,t,(i,s,r,o)=>{let a=Nr(i*5,s*1.2,e)*.5+.5,l=Nr(i*13+.2,s*2.5,e+5)*.5+.5,c=.42+a*.42+(l-.5)*.26,d=.06*a;return[118*c*(1+d),104*c,84*c]})}function t1(n=256,t=21){let e=Hn(n,n),i=e.getContext("2d"),s=Ae(t),r=["#1d3a32","#27493d","#335a48","#466b53","#5b7d5f"],o=[[.5,.5,1],[.28,.36,.62],[.72,.38,.6],[.38,.72,.56],[.68,.7,.58],[.18,.62,.45],[.84,.62,.42]];for(let[a,l,c]of o){let d=55+Math.floor(s()*25);for(let h=0;h<d;h++){let u=s()*sn,p=(.12+s()*.24)*n*c,g=a*n+(s()-.5)*14*c,y=l*n+(s()-.5)*14*c,m=(s()-.5)*.7,f=g+Math.cos(u)*p,M=y+Math.sin(u)*p,v=(g+f)/2+Math.cos(u+1.3+m)*p*.16,x=(y+M)/2+Math.sin(u+1.3+m)*p*.16;i.strokeStyle=r[Math.floor(s()*r.length)],i.lineWidth=1.1+s()*1.6,i.lineCap="round",i.beginPath(),i.moveTo(g,y),i.quadraticCurveTo(v,x,f,M),i.stroke()}}return e}function e1(n=256,t=31){let e=Hn(n,n),i=e.getContext("2d"),s=Ae(t),r=["#1f3c2c","#2a4c36","#355c40","#456d4a","#567c54","#3c5a3a"],o=[[.5,.5,1],[.27,.35,.66],[.72,.4,.64],[.36,.74,.6],[.7,.72,.58],[.16,.66,.46],[.84,.62,.44],[.5,.2,.5]];for(let[a,l,c]of o)for(let d=0;d<34;d++){let h=s()*sn,u=Math.sqrt(s())*.22*n*c,p=a*n+Math.cos(h)*u,g=l*n+Math.sin(h)*u*.8,y=s()*sn,m=(.035+s()*.05)*n*c;i.fillStyle=r[Math.floor(s()*r.length)],i.beginPath(),i.ellipse(p,g,m,m*(.34+s()*.16),y,0,sn),i.fill()}return e}function n1(n=128,t=41){let e=Hn(n,n),i=e.getContext("2d"),s=Ae(t),r=["#294638","#355746","#456a50","#54775a","#3a5a44"];for(let o=0;o<46;o++){let a=.2*n+s()*.6*n,l=(.3+s()*.58)*n,c=(s()-.5)*.5*n;i.strokeStyle=r[Math.floor(s()*r.length)],i.lineWidth=1.4+s()*1.6,i.lineCap="round",i.beginPath(),i.moveTo(a,n),i.quadraticCurveTo(a+c*.3,n-l*.55,a+c,n-l),i.stroke()}return e}function i1(n=256,t=51){return ei(n,n,(e,i)=>{let s=(e-.5)*2,r=(i-.5)*2,o=Math.sqrt(s*s+r*r*1.5),a=Ke(e*4.2+3,i*4.2+7,4,t),l=Ke(e*9+1,i*9+2,3,t+5),c=$e(.92,.18,o+(a-.5)*.5);return c*=.38+.62*$e(.28,.78,a*.7+l*.3),c=le(c*1.12,0,1),[255,255,255,c]})}function s1(n=128){return ei(n,n,(t,e)=>{let i=(t-.5)*2,s=(e-.5)*2,r=Math.min(1,Math.sqrt(i*i+s*s)),o=Math.pow(Math.max(0,1-r),2.6)+Math.pow(Math.max(0,1-r*2.4),1.6)*.5;return[255,255,255,le(o,0,1)]})}function r1(n=128){return ei(n,n,(t,e)=>{let i=(t-.5)*2,s=(e-.5)*2,r=Math.sqrt(i*i+s*s),o=Math.pow(Math.max(0,1-r*2.2),2.2),a=Math.exp(-Math.abs(i)*16)*Math.pow(Math.max(0,1-Math.abs(s)),3)+Math.exp(-Math.abs(s)*16)*Math.pow(Math.max(0,1-Math.abs(i)),3),l=Math.exp(-Math.abs(i-s)*22)*Math.pow(Math.max(0,1-Math.abs(i+s)*.9),4)+Math.exp(-Math.abs(i+s)*22)*Math.pow(Math.max(0,1-Math.abs(i-s)*.9),4);return[255,255,255,le(o+a*.65+l*.22,0,1)]})}function o1(n=64,t=256){return ei(n,t,(e,i)=>{let s=(e-.5)*2,r=Math.exp(-s*s*5.2),o=Math.pow(i,1.9)*$e(1,.86,i)+0;return[255,255,255,le(r*(.2+.8*o),0,1)]})}function hh(n=128,t=192,{warm:e=!0,seed:i=5,dense:s=!1}={}){let r=Hn(n,t),o=r.getContext("2d");if(e){let p=o.createRadialGradient(n*.5,t*.44,4,n*.5,t*.5,n*.78);p.addColorStop(0,"#fff0c8"),p.addColorStop(.45,"#ffd995"),p.addColorStop(.82,"#e8a960"),p.addColorStop(1,"#b57a3e"),o.fillStyle=p}else{let p=o.createLinearGradient(0,0,0,t);p.addColorStop(0,"#d8cba8"),p.addColorStop(1,"#8a7a5e"),o.fillStyle=p}o.fillRect(0,0,n,t);let a=Ae(i);for(let p=0;p<160;p++)o.fillStyle=`rgba(${a()>.5?"255,240,210":"70,40,20"},${.04+a()*.06})`,o.fillRect(a()*n,a()*t,1+a()*3,1+a()*2);o.strokeStyle="#231812",o.lineCap="square";let l=Math.max(4,n*.045),c=()=>{o.lineWidth=l*1.8,o.strokeRect(l*.7,l*.7,n-l*1.4,t-l*1.4)};o.lineWidth=l;let d=s?4:3,h=s?6:5;for(let p=1;p<d;p++){let g=n*p/d;o.beginPath(),o.moveTo(g,0),o.lineTo(g,t),o.stroke()}for(let p=1;p<h;p++){let g=t*p/h;o.beginPath(),o.moveTo(0,g),o.lineTo(n,g),o.stroke()}c(),o.lineWidth=l*.6;let u=Math.min(n,t)*.16;for(let[p,g,y,m]of[[0,0,1,1],[n,0,-1,1],[0,t,1,-1],[n,t,-1,-1]])o.strokeRect(p+y*u*.55,g+m*u*.55,y*u*.7,m*u*.9);return r}function rp(n,{w:t=512,h:e=176,size:i,sub:s="",seed:r=3}={}){let o=Hn(t,e),a=o.getContext("2d"),l=a.createLinearGradient(0,0,0,e);l.addColorStop(0,"#2a2018"),l.addColorStop(.5,"#1b1510"),l.addColorStop(1,"#120e0b"),a.fillStyle=l,a.fillRect(0,0,t,e);let c=Ae(r);for(let M=0;M<60;M++){a.strokeStyle=`rgba(${c()>.5?"120,90,55":"0,0,0"},${.04+c()*.08})`,a.lineWidth=1+c()*2,a.beginPath();let v=c()*e;a.moveTo(0,v),a.bezierCurveTo(t*.33,v+(c()-.5)*14,t*.66,v+(c()-.5)*14,t,v+(c()-.5)*8),a.stroke()}let d=a.createLinearGradient(0,0,0,e);d.addColorStop(0,"#f4dfa8"),d.addColorStop(.45,"#c9a86a"),d.addColorStop(1,"#8f7442"),a.strokeStyle=d,a.lineWidth=Math.max(3,e*.03),a.strokeRect(e*.06,e*.07,t-e*.12,e-e*.14),a.lineWidth=Math.max(1.5,e*.012),a.strokeStyle="rgba(201,168,106,0.65)",a.strokeRect(e*.115,e*.13,t-e*.23,e-e*.26),a.fillStyle="rgba(201,168,106,0.55)";for(let[M,v,x,w]of[[0,0,1,1],[t,0,-1,1],[0,e,1,-1],[t,e,-1,-1]])a.beginPath(),a.arc(M+x*e*.32,v+w*e*.32,e*.035,0,sn),a.fill();let h=[...n],u=t*.78,p=i||Math.min(e*.56,u/Math.max(h.length,1)*.92);a.font=`700 ${p}px ${dh}`,a.textAlign="center",a.textBaseline="middle";let g=p*.16,y=h.length*p+(h.length-1)*g,m=(t-y)/2+p/2,f=e*(s?.46:.5);for(let M of h){a.save(),a.shadowColor="rgba(0,0,0,0.75)",a.shadowBlur=p*.14,a.shadowOffsetY=p*.05;let v=a.createLinearGradient(0,f-p*.52,0,f+p*.52);v.addColorStop(0,"#fff2c8"),v.addColorStop(.42,"#f0d79a"),v.addColorStop(.72,"#c9a86a"),v.addColorStop(1,"#9b7d48"),a.fillStyle=v,a.fillText(M,m,f),a.restore(),a.strokeStyle="rgba(60,40,18,0.55)",a.lineWidth=1.2,a.strokeText(M,m,f),m+=p+g}return s&&(a.font=`500 ${p*.26}px ${dh}`,a.fillStyle="rgba(201,168,106,0.85)",a.textAlign="center",a.fillText(s,t/2,e*.82)),o}function op(n,{w:t=128,h:e=384,bg:i="#7b332b",bg2:s="#5a231e",fg:r="#f0d79a",seed:o=4}={}){let a=Hn(t,e),l=a.getContext("2d"),c=l.createLinearGradient(0,0,t,0);c.addColorStop(0,s),c.addColorStop(.22,i),c.addColorStop(.5,i),c.addColorStop(.78,i),c.addColorStop(1,s),l.fillStyle=c,l.fillRect(0,0,t,e);let d=l.getImageData(0,0,t,e),h=d.data;for(let m=0;m<e;m++)for(let f=0;f<t;f++){let M=(m*t+f)*4,v=.86+.24*Nr(f/t*2,m/e*6,o)+.08*Nr(f/t*8,m/e*3,o+5);h[M]=le(h[M]*v,0,255),h[M+1]=le(h[M+1]*v,0,255),h[M+2]=le(h[M+2]*v,0,255);let x=.7+.3*Math.sin(Math.PI*m/e);h[M]*=x,h[M+1]*=x,h[M+2]*=x}l.putImageData(d,0,0),l.fillStyle="rgba(201,168,106,0.9)",l.fillRect(t*.08,e*.025,t*.84,5),l.fillRect(t*.08,e*.955,t*.84,5),l.strokeStyle="rgba(201,168,106,0.45)",l.lineWidth=2,l.strokeRect(t*.12,e*.055,t*.76,e*.89);let u=[...n],p=Math.min(t*.6,e*.66/u.length);l.font=`700 ${p}px ${dh}`,l.textAlign="center",l.textBaseline="middle",l.shadowColor="rgba(0,0,0,0.5)",l.shadowBlur=4,l.fillStyle=r;let g=u.length*p*1.12,y=e*.12+(e*.76-g)/2+p*.56;for(let m of u)l.fillText(m,t/2,y),y+=p*1.12;l.shadowBlur=0,l.fillStyle="rgba(201,168,106,0.65)";for(let m=t*.14;m<t*.9;m+=t*.1)l.fillRect(m,e*.96,2.5,e*.035);return a}function ap({w:n=2048,h:t=512,seed:e=1,peaks:i=5,height:s=.72,base:r=.9,colorTop:o="#8ea6b0",colorBot:a="#6b8592",trees:l=!0,treeColor:c="#3d5760",fade:d=.55}={}){let h=Hn(n,t),u=h.getContext("2d"),p=Ae(e*101+7),g=(v,x,w,E=1.45)=>Math.pow(1-Math.abs(Math.sin(Math.PI*(v*x+w))),E),y=v=>{let x=g(v,i,.13+e*.07,1.6)*.62,w=g(v,i*2+1,.41+e*.11,1.5)*.26,E=g(v,i*3+2,.73+e*.17,1.4)*.12,S=x+w+E;return le(.18+S*.82,0,1)},m=v=>t*(r-y(v)*s),f=(v,x,w,E=1,S=c)=>{u.beginPath(),u.moveTo(0,t);for(let _=0;_<=n;_+=2)u.lineTo(_,v(_/n));u.lineTo(n,t),u.closePath();let C=u.createLinearGradient(0,0,0,t);if(C.addColorStop(0,x),C.addColorStop(1,w),u.globalAlpha=E,u.fillStyle=C,u.fill(),l){u.fillStyle=S;for(let _=0;_<n;_+=7+Math.floor(p()*12)){let b=_/n,A=v(b);if(A>t*.78)continue;let D=6+p()*14,I=2+p()*3.4;u.globalAlpha=E*(.55+p()*.35),u.beginPath(),u.moveTo(_,A+2),u.lineTo(_-I,A-D*.45),u.lineTo(_-I*.3,A-D*.5),u.lineTo(_-I*.8,A-D),u.lineTo(_+I*.2,A-D*.55),u.lineTo(_+I*.7,A-D*.6),u.lineTo(_+I,A-D*.35),u.closePath(),u.fill()}u.globalAlpha=E}u.save(),u.globalCompositeOperation="source-atop";for(let _=0;_<90;_++){let b=p()*n,A=v(b/n)+6+p()*80;u.strokeStyle=p()>.5?"rgba(255,255,255,0.055)":"rgba(6,14,18,0.12)",u.lineWidth=1+p()*2.4,u.beginPath(),u.moveTo(b,A),u.bezierCurveTo(b+(p()-.5)*18,A+18,b+(p()-.5)*24,A+40,b+(p()-.5)*40,A+60+p()*60),u.stroke()}u.lineWidth=2.4,u.strokeStyle="rgba(255,240,214,0.22)",u.beginPath();for(let _=0;_<=n;_+=3){let b=_/n,A=v(b);b===0?u.moveTo(_,A):u.lineTo(_,A)}u.stroke(),u.restore()};f(v=>{let x=g(v,i+2,.57+e*.13,1.3)*.6+g(v,i*2+3,.21,1.5)*.4;return t*(r-(.24+x*.72)*s*.86)},o,a,.72,c),u.globalAlpha=1,f(m,o,a,1,c),u.globalCompositeOperation="destination-out";let M=u.createLinearGradient(0,t*(r-s*.04),0,t);return M.addColorStop(0,"rgba(0,0,0,0)"),M.addColorStop(d,"rgba(0,0,0,0.5)"),M.addColorStop(1,"rgba(0,0,0,1)"),u.fillStyle=M,u.fillRect(0,0,n,t),u.globalCompositeOperation="source-over",h}function lp(n=1024,{ring:t=!0,glow:e=.9,tone:i="#ffe2ad",tone2:s="#ffb878",accent:r="#e8c078"}={}){let o=Hn(n,n),a=o.getContext("2d"),l=n/2,c=n/2,d=n*.46;a.translate(l,c);let h=i;a.strokeStyle=h,a.fillStyle=h,a.shadowColor=e?s:"transparent",a.shadowBlur=n*.012*e,a.lineCap="round",a.lineJoin="round";let u=(f,M,v=1)=>{a.globalAlpha=v,a.lineWidth=M,a.beginPath(),a.arc(0,0,f,0,sn),a.stroke(),a.globalAlpha=1};u(d,n*.011),u(d*.93,n*.004,.8);for(let f=0;f<64;f++){let M=f/64*sn,v=f%8===0,x=d*(v?.86:.895),w=d*.925;a.globalAlpha=v?.95:.55,a.lineWidth=v?n*.008:n*.004,a.beginPath(),a.moveTo(Math.cos(M)*x,Math.sin(M)*x),a.lineTo(Math.cos(M)*w,Math.sin(M)*w),a.stroke()}a.globalAlpha=1;let p=[[1,1,1],[1,1,0],[1,0,1],[1,0,0],[0,1,1],[0,1,0],[0,0,1],[0,0,0]],g=sn/8,y=d*.76;for(let f=0;f<8;f++){let M=-Math.PI/2+f*g;a.save(),a.translate(Math.cos(M)*y,Math.sin(M)*y),a.rotate(M+Math.PI/2);let v=n*.115,x=n*.022,w=n*.034;for(let E=0;E<3;E++){let S=(E-1)*w;a.globalAlpha=.95,a.lineWidth=x,p[f][E]?(a.beginPath(),a.moveTo(-v/2,S),a.lineTo(v/2,S),a.stroke()):(a.beginPath(),a.moveTo(-v/2,S),a.lineTo(-v*.13,S),a.stroke(),a.beginPath(),a.moveTo(v*.13,S),a.lineTo(v/2,S),a.stroke())}a.restore()}a.globalAlpha=1,u(d*.62,n*.008,.9),u(d*.56,n*.003,.7);let m=Ae(97);for(let f=0;f<8;f++){let M=-Math.PI/2+(f+.5)*g;a.save(),a.translate(Math.cos(M)*d*.67,Math.sin(M)*d*.67),a.rotate(M+Math.PI/2),a.strokeStyle=i,a.lineWidth=n*.007,a.globalAlpha=.9,a.beginPath();let v=n*.028;a.moveTo(-v*.6,-v),a.lineTo(v*.5,-v),a.lineTo(v*.5,-v*.2),a.lineTo(-v*.3,-v*.2),a.lineTo(-v*.3,v*.5),a.lineTo(v*.6,v*.5),a.moveTo(-v*.7,v),a.lineTo(v*.2,v),m()>.4&&(a.moveTo(0,-v*.1),a.lineTo(0,v*.8)),a.stroke(),a.restore()}a.globalAlpha=1,a.lineWidth=n*.008,a.globalAlpha=.9,a.beginPath();for(let f=0;f<=100;f++){let M=f/100,v=M*sn*2.2,x=d*(.1+.3*M),w=Math.cos(v)*x,E=Math.sin(v)*x;f===0?a.moveTo(w,E):a.lineTo(w,E)}a.stroke(),a.globalAlpha=1,u(d*.2,n*.006,.9),u(d*.11,n*.005,.85),a.globalAlpha=.32,a.lineWidth=n*.004,a.beginPath();for(let f=0;f<8;f++){let M=-Math.PI/2+f*3*g%sn,v=Math.cos(M)*d*.6,x=Math.sin(M)*d*.6;f===0?a.moveTo(v,x):a.lineTo(v,x)}return a.closePath(),a.stroke(),a.globalAlpha=1,a.shadowBlur=0,o}function a1(n=64){return ei(n,n,(t,e)=>{let i=(t-.5)*2,s=(e-.5)*2,r=Math.sqrt(i*i+s*s),o=Math.pow(Math.max(0,1-r),1.8)+Math.pow(Math.max(0,1-r*2.5),2)*.7;return[255,255,255,le(o,0,1)]})}var el=null;function _e(){if(el)return el;let n=K_(Y_(256,256,3)),t=$_(512,512,7),e=Z_(512,512,11),i=J_(256,512,5),s=j_(256,256,9),r=Q_(128,256,13),o=t1(256,21),a=e1(256,31),l=n1(128,41),c=i1(256,51),d=s1(128),h=r1(128),u=o1(64,256),p=a1(64);return el={stone:De(n,{aniso:4}),slab:De(t,{aniso:8}),cliff:De(e,{aniso:4}),wood:De(i,{aniso:4}),roof:De(s,{aniso:8}),bark:De(r,{aniso:2}),needle:De(o,{wrap:"clamp",aniso:2}),leaf:De(a,{wrap:"clamp",aniso:2}),grass:De(l,{wrap:"clamp",aniso:2}),cloud:De(c,{wrap:"clamp",aniso:1}),glow:De(d,{wrap:"clamp",aniso:1}),star:De(h,{wrap:"clamp",aniso:1}),beam:De(u,{wrap:"x",aniso:1}),spore:De(p,{wrap:"clamp",aniso:1}),latticeWarm:De(hh(128,192,{warm:!0,seed:5}),{wrap:"clamp",aniso:2}),latticeWarmTall:De(hh(128,256,{warm:!0,seed:8,dense:!0}),{wrap:"clamp",aniso:2}),latticeDim:De(hh(128,192,{warm:!1,seed:6}),{wrap:"clamp",aniso:2})},el}var l1=new P(0,1,0),up=new P,hp=new P,nl=new gn,il=new Jt,cp=new yn;function bo(n,t,e){let i=n.mats[t];return i||(i=e(),i.userData.sjKey=t,n.mats[t]=i),i}function Fe(n,t,e){return bo(n,t,()=>new ke(e))}function Us(n,t,e){return bo(n,t,()=>new ve(e))}function zr(n,t=10003357,e){let i=_e();return Fe(n,e||"stone_"+t,{map:i.stone,color:t,roughness:.94,metalness:.02})}function Ns(n,t=9081740,e){let i=_e();return Fe(n,e||"cliff_"+t,{map:i.cliff,color:t,roughness:.97,metalness:0})}function sl(n,t=7031350,e){let i=_e();return Fe(n,e||"wood_"+t,{map:i.wood,color:t,roughness:.86,metalness:.02})}function c1(n,t=16777215,e){let i=_e();return Fe(n,e||"roof_"+t,{map:i.roof,color:t,roughness:.7,metalness:.14,side:jt,shadowSide:jt})}function He(n,t="gold"){return Fe(n,t,{color:14202488,roughness:.36,metalness:.82,emissive:4862998,emissiveIntensity:.35})}function Eo(n,t="iron"){return Fe(n,t,{color:4870484,roughness:.52,metalness:.78,emissive:658960,emissiveIntensity:.3})}function ph(n,t="steel"){return Fe(n,t,{color:11056310,roughness:.3,metalness:.92,emissive:1713192,emissiveIntensity:.35})}function ni(n,t=1841688,e){return Fe(n,e||"dark_"+t,{color:t,roughness:.9,metalness:.05})}function So(n,{p:t=[0,0,0],r:e=[0,0,0],s:i=[1,1,1]}={}){cp.set(e[0],e[1],e[2],"YXZ"),nl.setFromEuler(cp);let s=typeof i=="number"?[i,i,i]:i;return il.compose(up.set(t[0],t[1],t[2]),nl,hp.set(s[0],s[1],s[2])),n.applyMatrix4(il),n}function fi(n){let t=[],e=0;for(let l of n){if(!l)continue;let c=l.index?l.toNonIndexed():l;t.push(c),e+=c.attributes.position.count}let i=new Float32Array(e*3),s=new Float32Array(e*3),r=new Float32Array(e*2),o=0;for(let l of t)i.set(l.attributes.position.array,o*3),l.attributes.normal&&s.set(l.attributes.normal.array,o*3),l.attributes.uv&&r.set(l.attributes.uv.array,o*2),o+=l.attributes.position.count;let a=new Me;return a.setAttribute("position",new Zt(i,3)),a.setAttribute("normal",new Zt(s,3)),a.setAttribute("uv",new Zt(r,2)),a.computeBoundingSphere(),a}function At(n,t,e,i=[1,1]){let s=new Ne(n,t,e);return(i[0]!==1||i[1]!==1)&&u1(s,i[0],i[1]),s}function u1(n,t,e){let i=n.attributes.uv;if(!i)return n;for(let s=0;s<i.count;s++)i.setXY(s,i.getX(s)*t,i.getY(s)*e);return i.needsUpdate=!0,n}function Ls(n,t,e,i=8,s=!1){return new be(n,t,e,i,1,s)}function tt(n,t,e,i={}){let s=new mt(t,e);return(i.x!==void 0||i.y!==void 0||i.z!==void 0)&&s.position.set(i.x||0,i.y||0,i.z||0),(i.rx||i.ry||i.rz)&&s.rotation.set(i.rx||0,i.ry||0,i.rz||0),i.s!==void 0&&(typeof i.s=="number"?s.scale.setScalar(i.s):s.scale.set(i.s[0],i.s[1],i.s[2])),s.castShadow=!!i.cast,s.receiveShadow=!!i.recv,i.order!==void 0&&(s.renderOrder=i.order),n.add(s),s}function Ve(n,t=0,e=0,i=0,s=0){let r=new ie;return r.position.set(t,e,i),r.rotation.y=s,n.add(r),r}function h1({w:n,d:t,h:e,rw:i=n*.42,lift:s=.5,seg:r=8,uSeg:o=8,tile:a=1.8,slopeTile:l=1.25}){let c=n/2*1.07,d=t/2*1.07,h=Math.max(.002,i/2),u=[],p=[],g=[],y=(E,S)=>e*(.3*E+.7*E*E)+s*Math.pow(1-E,3)*Math.pow(Math.abs(S),3),m=E=>Qt(c,h,E),f=E=>Qt(d,0,E),M=(E,S)=>{let C=u.length/3;for(let _=0;_<=r;_++){let b=_/r;for(let A=0;A<=o;A++){let D=A/o*2-1,I=E(b,D);u.push(I[0],I[1],I[2]);let z=S(b,D);p.push(z[0],z[1])}}for(let _=0;_<r;_++)for(let b=0;b<o;b++){let A=C+_*(o+1)+b,D=A+1,I=A+o+1,z=I+1;g.push(A,I,D,D,I,z)}},v=Math.hypot(d,e)/l,x=Math.hypot(c-h,e)/l;M((E,S)=>[S*m(E),y(E,S),f(E)],(E,S)=>[(S+1)/2*(c*2/a),E*v]),M((E,S)=>[-S*m(E),y(E,S),-f(E)],(E,S)=>[(S+1)/2*(c*2/a),E*v]),M((E,S)=>[-m(E),y(E,S),S*f(E)],(E,S)=>[(S+1)/2*(d*2/a),E*x]),M((E,S)=>[m(E),y(E,S),-S*f(E)],(E,S)=>[(S+1)/2*(d*2/a),E*x]);let w=new Me;return w.setAttribute("position",new me(u,3)),w.setAttribute("uv",new me(p,2)),w.setIndex(g),w.computeVertexNormals(),w}function Fr(n,t,e){let{x:i=0,y:s=0,z:r=0,ry:o=0,w:a,d:l,h:c,rw:d=a*.42,lift:h=.5,tileColor:u=16777215,ridgeColor:p=4016716,gold:g=!0,finial:y=!1,shadow:m=!0,tileScale:f=1,ridgeTint:M=16777215}=e,v=Ve(t,i,s,r,o),x=_e(),w=c1(n,u,"roof_"+u+"_"+f),E=h1({w:a,d:l,h:c,rw:d,lift:h,tile:Math.max(.8,1.8*f),slopeTile:Math.max(.7,1.25*f)});tt(v,E,w,{cast:m&&n.shadow});let S=Fe(n,"ridge_"+p,{color:p,roughness:.62,metalness:.2,map:x.roof,emissive:1053718,emissiveIntensity:.3}),C=a/2*1.07,_=l/2*1.07,b=le(.06+a*.011,.07,.17);if(d>.6){let A=d+.42;if(tt(v,At(A,.2+a*.008,.26),S,{y:c+.1,cast:!1}),g)for(let D of[-1,1]){tt(v,At(.16,.34+a*.008,.2),He(n),{x:D*(A/2-.04),y:c+.28,cast:!1});let I=new tn(.1,.36,4);tt(v,I,He(n),{x:D*(A/2+.02),y:c+.52,rz:D*-.35,cast:!1})}}else{let A=Ve(v,0,c+.06,0);tt(A,new ze(.2,12,10),g?He(n):S,{y:.14,s:[1,.85,1]}),tt(A,new be(.03,.1,.34,8),g?He(n):S,{y:.42}),tt(A,new ze(.075,10,8),g?He(n):S,{y:.62})}if(y&&d>.6&&(tt(v,new ze(.17,12,10),He(n),{y:c+.36,s:[1,.9,1],cast:!1}),tt(v,new tn(.09,.34,8),He(n),{y:c+.62,cast:!1})),h>.08){let A=Fe(n,"hip_"+p,{color:p,roughness:.6,metalness:.22,map:x.roof,side:jt});for(let D of[-1,1])for(let I of[-1,1]){let z=[];for(let W=0;W<=6;W++){let F=1-W/6,Y=1,Q=c*(.3*F+.7*F*F)+h*Math.pow(1-F,3)*1;z.push(new P(D*Qt(C,d/2,F),Q+.06,I*Qt(_,0,F)))}let U=new vo(z),N=new Ha(U,12,b,5,!1);tt(v,N,A,{cast:!1}),g&&(tt(v,new ze(b*1.55,8,6),He(n),{x:D*C,y:h+.06+b,z:I*_,cast:!1}),tt(v,new tn(b*1.1,b*4.6,5),He(n),{x:D*(C+.04),y:h+.2+b*1.8,z:I*(_+.04),rx:I*-.55,rz:D*-.55,cast:!1}))}}return v}function mh(n,t,{x:e=0,y:i=0,z:s=0,ry:r=0,s:o=1,color:a=16763274,glow:l=1,stone:c=10134426}={}){let d=Ve(t,e,i,s,r);d.scale.setScalar(o);let h=zr(n,c,"lampstone"),u=ni(n,2762274,"lampdark");tt(d,At(.62,.16,.62),h,{y:.08,cast:n.shadow,recv:!0}),tt(d,At(.46,.12,.46),h,{y:.22}),tt(d,At(.22,1,.22),h,{y:.76,cast:n.shadow}),tt(d,At(.5,.12,.5),h,{y:1.32});let p=Us(n,"lamp_glow_"+a,{color:a,toneMapped:!1});tt(d,At(.36,.4,.36),p,{y:1.58});for(let[y,m]of[[-1,-1],[1,-1],[-1,1],[1,1]])tt(d,At(.07,.46,.07),u,{x:y*.2,y:1.58,z:m*.2});tt(d,At(.52,.08,.52),h,{y:1.84});let g=new tn(.46,.34,4);if(tt(d,g,h,{y:2.06,ry:Math.PI/4,cast:n.shadow}),tt(d,new ze(.06,8,6),He(n),{y:2.28}),l>0){let y=_e(),m=new En({map:y.glow,color:a,transparent:!0,opacity:.62*l,blending:ce,depthWrite:!1,toneMapped:!1}),f=new Pn(m);f.scale.set(2.4,2.4,1),f.position.set(0,1.6,0),f.renderOrder=6,d.add(f),n.anims.push(M=>{m.opacity=(.5+.12*Math.sin(M*2.1+e*.7+s))*l})}return d}function rl(n,t,{x:e=0,y:i=0,z:s=0,s:r=1,color:o=16759144,glow:a=1,hang:l=0,tassel:c=!0}={}){let d=Ve(t,e,i,s);d.scale.setScalar(r);let h=_e(),u=Us(n,"lantern_"+o,{color:o,toneMapped:!1});tt(d,new ze(.26,14,10),u,{s:[1,1.16,1]});let p=ni(n,2825234,"lanternrib");for(let y=0;y<6;y++){let m=y/6*Math.PI*2;tt(d,new Pr(.262,.011,4,12,Math.PI),p,{rz:Math.PI/2,ry:m,s:[1,1.16,1],cast:!1})}let g=He(n);if(tt(d,Ls(.13,.17,.09,10),g,{y:.32}),tt(d,Ls(.17,.13,.09,10),g,{y:-.32}),c&&(tt(d,Ls(.014,.014,.26,5),ni(n,6957602,"tassel"),{y:-.48}),tt(d,new ze(.05,8,6),ni(n,9058860,"tassel2"),{y:-.64,s:[.8,1.5,.8]})),l>0&&tt(d,Ls(.012,.012,l,5),ni(n,2366486,"cord"),{y:.36+l/2}),a>0){let y=new En({map:h.glow,color:o,transparent:!0,opacity:.6*a,blending:ce,depthWrite:!1,toneMapped:!1}),m=new Pn(y);m.scale.set(2.6*r,2.6*r,1),m.renderOrder=6,d.add(m),n.anims.push(f=>{y.opacity=(.48+.14*Math.sin(f*2.4+e*1.3))*a})}return d}function ol(n,t,{text:e,x:i=0,y:s=0,z:r=0,w:o=2.4,h:a=.82,ry:l=0,sub:c="",frame:d=!0,rx:h=0}={}){let u=De(rp(e,{w:512,h:c?200:176,sub:c}),{wrap:"clamp",shared:!1,aniso:8}),p=new ve({map:u,toneMapped:!1}),g=new ie;if(g.position.set(i,s,r),g.rotation.set(h,l,0),t.add(g),tt(g,new ue(o,a),p),d){let y=sl(n,2891028,"plaque_frame");tt(g,At(o+.14,.09,.12),y,{y:a/2+.035,z:-.03}),tt(g,At(o+.14,.09,.12),y,{y:-a/2-.035,z:-.03}),tt(g,At(.09,a+.16,.12),y,{x:o/2+.035,z:-.03}),tt(g,At(.09,a+.16,.12),y,{x:-o/2-.035,z:-.03})}return g}function zs(n,t,{text:e,x:i=0,y:s=0,z:r=0,ry:o=0,h:a=6.6,w:l=.95,clothH:c=3,bg:d="#7b332b",bg2:h="#57231d",fg:u="#f0d79a",pole:p=!0,seed:g=1}={}){let y=Ve(t,i,s,r,o),m=sl(n,4863271,"banner_pole"),f=zr(n,9607826,"banner_base");if(p){tt(y,At(.62,.22,.62),f,{y:.11,recv:!0,cast:n.shadow}),tt(y,At(.4,.16,.4),f,{y:.3});let b=Ls(.055,.075,a,7);tt(y,b,m,{y:a/2+.2,cast:n.shadow}),tt(y,Ls(.04,.04,l+.5,6),m,{y:a-.15,rz:Math.PI/2}),tt(y,new tn(.09,.34,6),He(n),{y:a+.42}),tt(y,new ze(.075,8,6),He(n),{y:a+.2}),y.userData.clothTop=[0,a-.18,.06]}else y.userData.clothTop=[0,0,0];let M=op(e,{w:128,h:384,bg:d,bg2:h,fg:u,seed:g}),v=De(M,{wrap:"clamp",shared:!1,aniso:4}),x=new ke({map:v,side:jt,roughness:.94,metalness:0,emissive:16777215,emissiveMap:v,emissiveIntensity:.12}),w=new ue(l,c,4,10);w.translate(0,-c/2,0);let E=new mt(w,x),S=y.userData.clothTop;E.position.set(S[0]+0,S[1]+.02,S[2]),E.castShadow=n.shadow,y.add(E);let C=w.attributes.position.array.slice(),_=g*1.7+i*.4;return n.anims.push(b=>{let A=w.attributes.position.array;for(let D=0;D<A.length;D+=3){let I=C[D],z=C[D+1],U=C[D+2],N=-z/c,W=Math.sin(b*2+N*3.2+_)*.26*N*N+Math.sin(b*1.27+I*2.1+_*.6)*.1*N;A[D]=I+Math.sin(b*1.6+N*2.4+_)*.1*N*N,A[D+1]=z,A[D+2]=U+W}w.attributes.position.needsUpdate=!0,w.computeVertexNormals()}),y.userData.cloth=E,y}function us(n,t,e,i,s,r=6){let o=up.copy(e).sub(t),a=o.length();if(a<1e-4)return;let l=new be(s,i,a,r,1,!1);nl.setFromUnitVectors(l1,o.clone().normalize()),il.compose(hp.copy(t).add(e).multiplyScalar(.5),nl,new P(1,1,1)),l.applyMatrix4(il),n.push(l)}function wo(n,t,{x:e=0,y:i=0,z:s=0,h:r=8,lean:o=[.2,0],seed:a=1,scale:l=1,shadow:c=!0,sparse:d=!1,color:h=16777215}={}){let u=Ae(a*77+13),p=Ve(t,e,i,s),g=[],y=[],m=.17+r*.017,f=.045,M=5,v=[];for(let D=0;D<=M;D++){let I=D/M;v.push(new P(o[0]*Math.pow(I,1.55)*r*.36+(u()-.5)*.28*(1-I*.5),I*r*.97,o[1]*Math.pow(I,1.55)*r*.36+(u()-.5)*.28*(1-I*.5)))}for(let D=0;D<M;D++){let I=v[D],z=v[D+1];us(g,I,z,Qt(m,f,D/M),Qt(m,f,(D+1)/M),7)}for(let D=0;D<3;D++){let I=D/3*Math.PI*2+u();us(g,new P(Math.cos(I)*m*.4,.05,Math.sin(I)*m*.4),new P(Math.cos(I)*m*2.1,-.12,Math.sin(I)*m*2.1),m*.55,m*.22,5)}let x=(D,I,z=4)=>{for(let U=0;U<z;U++){let N=u()*Math.PI*2,W=-Math.PI/2+(u()-.5)*.55+(U===0?0:(u()-.5)*.9),F=I*(.8+u()*.5),Y=F*(.68+u()*.2),Q=new ue(F,Y,1,1);So(Q,{p:[D.x+(u()-.5)*I*.55,D.y+(u()-.5)*I*.26,D.z+(u()-.5)*I*.55],r:[W,N,(u()-.5)*.5]}),y.push(Q)}},w=d?4:6;for(let D=0;D<w;D++){let I=.34+.58*(D/Math.max(1,w-1))+(u()-.5)*.08,z=D*2.35+u()*.9+a*.7,U=v[Math.min(M,Math.round(I*M))].clone();U.y=I*r*.97;let N=(1.2+u()*1.5)*(.75+r*.045),W=.25+u()*.5,F=new P(U.x+Math.cos(z)*N,U.y+N*W*.55,U.z+Math.sin(z)*N),Y=new P((U.x+F.x)/2,(U.y+F.y)/2-N*.1,(U.z+F.z)/2);us(g,U,Y,.085*(.6+r*.045),.05*(.6+r*.045),5),us(g,Y,F,.05*(.6+r*.045),.022,5);let Q=(1.5+u()*1)*(.72+r*.045);x(F,Q,4),u()>.45&&x(new P(Qt(U.x,F.x,.55),Qt(U.y,F.y,.55)+.15,Qt(U.z,F.z,.55)),Q*.75,3)}let E=v[M].clone();x(new P(E.x,E.y+.2,E.z),(1.6+u()*.8)*(.72+r*.045),5),x(new P(E.x+(u()-.5)*1.4,E.y-.5,E.z+(u()-.5)*1.4),1.5*(.72+r*.045),3);let S=_e(),C=Fe(n,"bark",{map:S.bark,color:9075304,roughness:.96,metalness:0}),_=bo(n,"pineleaf",()=>new ke({map:S.needle,color:h,alphaTest:.34,side:jt,roughness:1,metalness:0,transparent:!1})),b=tt(p,fi(g),C,{cast:c&&n.shadow,recv:!1}),A=tt(p,fi(y),_,{cast:c&&n.shadow});return p.scale.setScalar(l),p.userData={tMesh:b,lMesh:A},p}function gh(n,t,{x:e=0,y:i=0,z:s=0,h:r=9,r:o=.45,seed:a=2,canopyY:l=.68,canopyR:c=1.1,leafSize:d=3.4,shadow:h=!0,roots:u=!0,lean:p=[.1,0],color:g=16777215,fog:y=!0}={}){let m=Ae(a*53+9),f=Ve(t,e,i,s),M=[],v=[],x=5,w=[];for(let z=0;z<=x;z++){let U=z/x;w.push(new P(p[0]*Math.pow(U,1.4)*r*.3+(m()-.5)*.3*(1-U*.6),U*r,p[1]*Math.pow(U,1.4)*r*.3+(m()-.5)*.3*(1-U*.6)))}for(let z=0;z<x;z++){let U=w[z],N=w[z+1];us(M,U,N,Qt(o,o*.6,z/x),Qt(o,o*.6,(z+1)/x),8)}if(u)for(let z=0;z<5;z++){let U=z/5*Math.PI*2+m()*.6,N=o*(2.2+m()*1.4);us(M,new P(Math.cos(U)*o*.35,o*.55,Math.sin(U)*o*.35),new P(Math.cos(U)*N,-.18,Math.sin(U)*N),o*.55,o*.2,6)}let E=w[Math.round(x*l*.9)].clone(),S=w[x],C=5,_=[];for(let z=0;z<C;z++){let U=z/C*Math.PI*2+m()*.8,N=r*(.16+m()*.14)*c,W=new P(E.x+Math.cos(U)*N,E.y+N*(.55+m()*.35),E.z+Math.sin(U)*N),F=new P((E.x+W.x)/2,(E.y+W.y)/2+.2,(E.z+W.z)/2);us(M,E,F,o*.5,o*.32,6),us(M,F,W,o*.32,o*.12,5),_.push(W)}_.push(new P(S.x,S.y+.3,S.z));let b=(z,U)=>{for(let N=0;N<5;N++){let W=U*(.75+m()*.55),F=new ue(W,W*(.72+m()*.3));So(F,{p:[z.x+(m()-.5)*U*.8,z.y+(m()-.5)*U*.6,z.z+(m()-.5)*U*.8],r:[-Math.PI/2+(m()-.5)*1.3,m()*Math.PI*2,(m()-.5)*.8]}),v.push(F)}};for(let z of _)b(z,d*(.8+m()*.4));b(new P(S.x,S.y-.6,S.z),d*1.1);let A=_e(),D=Fe(n,"bark2",{map:A.bark,color:9075304,roughness:.96,metalness:0}),I=bo(n,"broadleaf",()=>new ke({map:A.leaf,color:g,alphaTest:.34,side:jt,roughness:1,metalness:0}));return tt(f,fi(M),D,{cast:h&&n.shadow}),tt(f,fi(v),I,{cast:h&&n.shadow}),f}function pi(n,t,{x:e=0,y:i=0,z:s=0,sx:r=1,sy:o=1,sz:a=1,seed:l=1,ry:c=0,color:d=9081740,shadow:h=!1,detail:u=2,mat:p,flat:g=!1}={}){let y=Ae(l*31+3),m=new cs(1,u),f=m.attributes.position,M=y()*10,v=y()*10,x=y()*5,w=y()*5;for(let S=0;S<f.count;S++){let C=f.getX(S),_=f.getY(S),b=f.getZ(S),D=.72+d1(C*1.7+x,_*1.7+M,b*1.7+v,3)*.56;C*=D,_*=D,b*=D,_<-.3&&(_=-.3+(_+.3)*.5),f.setXYZ(S,C,_,b)}m.computeVertexNormals(),m.scale(r,o,a);let E=p||Ns(n,d);return tt(t,m,E,{x:e,y:i,z:s,ry:c,cast:h,recv:!0})}function d1(n,t,e,i=3){let s=0,r=.5,o=0;for(let a=0;a<i;a++)s+=r*(.5+.5*Math.sin(n*1.7+a*2.1)*Math.cos(t*1.9+a*1.3)*Math.sin(e*1.5+a*.7)),o+=r,r*=.5,n*=1.9,t*=1.9,e*=1.9;return s/o}function yh(n,t,{x:e=0,y:i=0,z:s=0,w:r=5,n:o=12,rise:a=.18,run:l=.42,mat:c,shadow:d=!0}={}){let h=c||zr(n,10134172,"stepstone"),u=[];for(let y=0;y<o;y++){let m=At(r,a+.02,l+.02,[r/2.2,.85]);So(m,{p:[0,(y+.5)*a,-(y+.5)*l]}),u.push(m)}let p=fi(u);return{mesh:tt(t,p,h,{x:e,y:i,z:s,cast:d&&n.shadow,recv:!0}),top:i+o*a,endZ:s-o*l}}function To(n,t,{x0:e,z0:i,x1:s,z1:r,y:o=0,h:a=1,mat:l,posts:c=!0,postEvery:d=1.6,thick:h=.09}={}){let u=s-e,p=r-i,g=Math.hypot(u,p),y=Math.atan2(u,p),m=Math.atan2(-p,u),f=Ve(t,e,o,i,m),M=l||sl(n,5060135,"railwood");tt(f,At(g,h,h*1.1),M,{x:g/2,y:a,cast:n.shadow}),tt(f,At(g,h*.8,h),M,{x:g/2,y:a*.55}),tt(f,At(g,h*.9,h),M,{x:g/2,y:a*.18});let v=Math.max(2,Math.round(g/d));for(let x=0;x<=v;x++){let w=x/v*g;tt(f,At(h*1.5,a+.16,h*1.5),M,{x:w,y:(a+.16)/2,cast:n.shadow}),tt(f,new tn(h*1.3,.18,4),He(n),{x:w,y:a+.26,ry:Math.PI/4})}return f}function al(n,t,{x:e=0,y:i=0,z:s=0,len:r=1.9,tilt:o=.14,tiltZ:a=0,yaw:l=0,scale:c=1,glow:d=0,giant:h=!1,stoneBase:u=!1,mat:p,runeGlow:g=0}={}){let y=Ve(t,e,i,s,l),m=p||ph(n),f=He(n),M=ni(n,2760474,"swordwrap"),v=Ve(y),x=r*.76,w=h?r*.085:.085,E=h?r*.022:.022,S=At(w,x,E,[1,1]);tt(v,S,m,{y:r*.18+x/2});let C=new tn(w*.71,r*.1,4);if(tt(v,C,m,{y:r*.18+x+r*.05,ry:Math.PI/4,s:[1,1,E/w*1.1]}),tt(v,At(h?r*.24:.28,h?.22:.045,h?.2:.075),f,{y:r*.18-.02}),tt(v,Ls(h?.085:.034,h?.1:.04,r*.18,7),M,{y:r*.18-r*.09}),tt(v,new ze(h?.13:.055,8,6),f,{y:r*.18-r*.185}),g>0||h){let _=Us(n,"sword_rune",{color:16769704,toneMapped:!1,transparent:!0,opacity:.75,blending:ce,depthWrite:!1});for(let b=0;b<(h?6:3);b++){let A=r*.3+x*(b+.5)/(h?6:3)*.8;tt(v,At(w*.34,h?.42:.12,E*1.4),_,{y:A,order:4})}}if(v.rotation.x=o,v.rotation.z=a,v.position.y=-r*.16,y.scale.setScalar(c),u){let _=Ns(n,8358018,"swordstone");tt(y,new cs(.42,1),_,{y:.06,s:[1.1,.5,1],recv:!0})}if(d>0){let _=_e(),b=new En({map:_.star,color:14216432,transparent:!0,opacity:.5*d,blending:ce,depthWrite:!1,toneMapped:!1}),A=new Pn(b);A.scale.setScalar((h?3.4:.85)*d*(.8+.4*f1(e+s))),A.position.set(0,r*.62,.08),A.renderOrder=5,y.add(A);let D=e*1.3+s*.7;n.anims.push(I=>{let z=.5+.5*Math.sin(I*1.7+D);b.opacity=(.12+.5*z*z)*d,A.scale.setScalar((h?3.4:.85)*d*(.7+.5*z))})}return y}function f1(n){let t=Math.sin(n*127.1+311.7)*43758.5453;return t-Math.floor(t)}function xh(n,t,{from:e,to:i,sag:s=.8,links:r=0,mat:o,radius:a=.065,thickness:l=.02,spacing:c=.16}={}){let d=new P(...e),h=new P(...i),u=d.distanceTo(h),p=r||Math.max(5,Math.round(u/c)),g=o||Eo(n,"chainiron"),y=d.clone().add(h).multiplyScalar(.5);y.y-=s*2;let m=new Cr(d,y,h),f=new Pr(a,l,5,10),M=new ls(f,g,p),v=new Jt,x=new gn,w=new P,E=new P,S=new P,C=new P,_=new P,b=new P(0,1,0);for(let A=0;A<p;A++){let D=(A+.5)/p;m.getPoint(D,w),m.getTangent(D,E).normalize(),S.copy(E);let I=A%2===0?1:-1;_.crossVectors(S,b),_.lengthSq()<1e-4&&_.set(1,0,0),_.normalize(),I<0&&_.multiplyScalar(-1),C.crossVectors(_,S).normalize(),v.makeBasis(S.clone().multiplyScalar(1.45),C,_),v.setPosition(w),M.setMatrixAt(A,v)}return M.instanceMatrix.needsUpdate=!0,M.castShadow=!1,t.add(M),M}function In(n,t,{x:e=0,y:i=0,z:s=0,color:r=16761466,size:o=2,opacity:a=.5,map:l="glow",order:c=6,pulse:d=0,phase:h=0}={}){let u=_e(),p=new En({map:u[l],color:r,transparent:!0,opacity:a,blending:ce,depthWrite:!1,toneMapped:!1}),g=new Pn(p);return g.position.set(e,i,s),g.scale.set(o,o,1),g.renderOrder=c,t.add(g),d&&n.anims.push(y=>{p.opacity=a*(1-d+d*(.5+.5*Math.sin(y*2.3+h)))}),g}var vh=(n,t)=>{let e=n&&n.quality?n.quality.mob:n&&n.mobile?.5:1;return e>=1?t:Math.max(e<.5?2:3,Math.round(t*e))},m1=`
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,g1=`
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
}`;function dp(n,t={}){let{top:e="#243a4e",mid:i="#5b7688",horizon:s="#d8c4a6",bottom:r="#8a9490",sunDir:o=[.4,.18,-.85],sunColor:a="#ffd9a8",sunGlow:l=1,sunPow:c=1400,cloudColor:d="#f2e6d0",cloudDark:h="#66727e",cloudWarm:u="#ffd0a0",cloudAmt:p=.5,cloudScale:g=1.15,stars:y=0,horizonBand:m=.6}=t,f={uTop:{value:new rt(e)},uMid:{value:new rt(i)},uHorizon:{value:new rt(s)},uBottom:{value:new rt(r)},uSunColor:{value:new rt(a)},uSunDir:{value:new P(o[0],o[1],o[2]).normalize()},uCloudColor:{value:new rt(d)},uCloudDark:{value:new rt(h)},uCloudWarm:{value:new rt(u)},uTime:{value:0},uSunPow:{value:c},uSunGlow:{value:l},uCloudAmt:{value:p},uCloudScale:{value:g},uStars:{value:y},uFlash:{value:0},uHorizonBand:{value:m}},M=new nn({uniforms:f,vertexShader:m1,fragmentShader:g1,side:en,depthWrite:!1,depthTest:!1,fog:!1}),v=new mt(new ze(320,40,24),M);return v.frustumCulled=!1,v.renderOrder=-100,v.position.copy(n.camera.position),n.scene.add(v),n.sky={mesh:v,u:f},n.anims.push(x=>{f.uTime.value=x,v.position.copy(n.camera.position)}),n.sky}function fp(n,t={}){let{radius:e=220,height:i=92,y:s=-38,seed:r=1,peaks:o=5,colorTop:a="#93aab2",colorBot:l="#6f8794",trees:c=!0,treeColor:d="#3f5964",opacity:h=1,renderOrder:u=-20,heroIndex:p=null}=t,g=ap({w:2048,h:512,seed:r,peaks:o,colorTop:a,colorBot:l,trees:c,treeColor:d,height:.8,base:.95,fade:.55}),y=De(g,{wrap:"x",shared:!1,aniso:2}),m=new be(e,e,i,64,1,!0),f=new ve({map:y,transparent:!0,depthWrite:!1,side:en,fog:!1,opacity:h,toneMapped:!0}),M=new mt(m,f);return M.position.y=s+i/2,M.renderOrder=u,M.frustumCulled=!1,n.scene.add(M),M}function ll(n,t,e={}){let{count:i=8,x:s=[-20,20],y:r=[.5,3],z:o=[-20,0],size:a=[10,22],color:l="#e2e8e2",opacity:c=.2,seed:d=1,order:h=20,drift:u=[1.2,.35],speed:p=1}=e,g=_e(),y=Ae(d*71+3),m=new En({map:g.cloud,color:l,transparent:!0,opacity:c,depthWrite:!1,fog:!1,toneMapped:!0}),f=Ve(t),M=[],v=vh(n,i);for(let x=0;x<v;x++){let w=new Pn(m),E=Qt(a[0],a[1],y());w.scale.set(E,E*(.42+y()*.2),1);let S=Qt(s[0],s[1],y()),C=Qt(r[0],r[1],y()),_=Qt(o[0],o[1],y());w.position.set(S,C,_),w.renderOrder=h+Math.floor(y()*3),f.add(w),M.push({sp:w,bx:S,by:C,bz:_,ph:y()*Math.PI*2,k:.5+y()*.7})}return n.anims.push(x=>{for(let w of M)w.sp.position.x=w.bx+Math.sin(x*.07*p+w.ph)*u[0]*w.k*3,w.sp.position.y=w.by+Math.sin(x*.11*p+w.ph*1.7)*.5,w.sp.position.z=w.bz+Math.cos(x*.05*p+w.ph)*u[1]*w.k*3}),f}function pp(n,t,e={}){let{y:i=-7,spread:s=7,rMin:r=16,rMax:o=58,count:a=24,size:l=[16,34],color:c="#f2ead8",opacity:d=.42,seed:h=1,angle:u=[-Math.PI,Math.PI],plane:p=null,order:g=-5,drift:y=3}=e,m=_e(),f=Ae(h*37+11),M=Ve(t);if(p){let{y:E=i+1.5,size:S=240,opacity:C=.5,color:_=c}=p,b=m.cloud.clone();b.wrapS=b.wrapT=di,b.repeat.set(5,5),b.needsUpdate=!0;let A=new ue(S,S,1,1),D=new ve({map:b,color:_,transparent:!0,opacity:C,depthWrite:!1,fog:!1,toneMapped:!0}),I=new mt(A,D);I.rotation.x=-Math.PI/2,I.position.y=E,I.renderOrder=g-2,M.add(I),n.anims.push(z=>{b.offset.x=z*.004%1,b.offset.y=z*.002%1})}let v=new En({map:m.cloud,color:c,transparent:!0,opacity:d,depthWrite:!1,fog:!1,toneMapped:!0}),x=[],w=vh(n,a);for(let E=0;E<w;E++){let S=new Pn(v),C=Qt(u[0],u[1],f()),_=Qt(r,o,Math.pow(f(),.8)),b=Qt(l[0],l[1],f());S.scale.set(b,b*(.34+f()*.18),1);let A=Math.cos(C)*_,D=Math.sin(C)*_,I=i+(f()-.5)*s;S.position.set(A,I,D),S.renderOrder=g+Math.floor(f()*3),M.add(S),x.push({sp:S,bx:A,by:I,bz:D,ph:f()*Math.PI*2,k:.5+f()*.8})}return n.anims.push(E=>{for(let S of x)S.sp.position.x=S.bx+Math.sin(E*.045+S.ph)*y*S.k,S.sp.position.z=S.bz+Math.cos(E*.04+S.ph*1.4)*y*.6*S.k,S.sp.position.y=S.by+Math.sin(E*.09+S.ph)*.4}),M}function Ao(n,t,e={}){let{count:i=40,area:s={x:[-6,6],y:[.4,3.2],z:[-6,6]},center:r=[0,0,0],color:o=16769162,size:a=.17,opacity:l=.9,speed:c=.35,rise:d=.12,seed:h=1,twinkle:u=.6,order:p=0,additive:g=!0}=e,y=_e(),m=Ae(h*43+5),f=vh(n,i),M=new Float32Array(f*3),v=new Float32Array(f*3),x=[],w=new rt(o);for(let _=0;_<f;_++){let b=r[0]+Qt(s.x[0],s.x[1],m()),A=r[1]+Qt(s.y[0],s.y[1],m()),D=r[2]+Qt(s.z[0],s.z[1],m());x.push({bx:b,by:A,bz:D,ph:m()*Math.PI*2,k:.4+m()*.8,y0:A}),M[_*3]=b,M[_*3+1]=A,M[_*3+2]=D}let E=new Me;E.setAttribute("position",new Zt(M,3)),E.setAttribute("color",new Zt(v,3));let S=new xo({map:y.spore,color:16777215,size:a,sizeAttenuation:!0,transparent:!0,opacity:l,blending:g?ce:kn,depthWrite:!1,toneMapped:!1,vertexColors:!0}),C=new Ps(E,S);return C.frustumCulled=!1,C.renderOrder=p,t.add(C),n.anims.push(_=>{let b=E.attributes.position.array,A=E.attributes.color.array;for(let D=0;D<x.length;D++){let I=x[D];b[D*3]=I.bx+Math.sin(_*.33*I.k+I.ph)*.7+Math.sin(_*.71+I.ph*2.1)*.25,b[D*3+1]=I.by+Math.sin(_*.41*I.k+I.ph*1.7)*.4+d*Math.sin(_*.13+I.ph),b[D*3+2]=I.bz+Math.cos(_*.27*I.k+I.ph*1.3)*.7;let z=.45+.55*Math.pow(.5+.5*Math.sin(_*(.9+I.k*.8)+I.ph*3),2),U=1-u+u*z;A[D*3]=w.r*U,A[D*3+1]=w.g*U,A[D*3+2]=w.b*U}E.attributes.position.needsUpdate=!0,E.attributes.color.needsUpdate=!0}),C}var mp=`
varying vec2 vUv; varying float vDist; varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`,y1=`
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
}`;function gp(n,t,e={}){let{x:i=0,y:s=.02,z:r=0,w:o=10,d:a=8,ry:l=0,deep:c="#12343a",shallow:d="#3f6f72",sky:h="#b6cfc8",opacity:u=.86,speed:p=.6,ripple:g=1,warm:y="#ffb266",warmAmt:m=0}=e,f=n.scene.fog,M=new nn({uniforms:{uTime:{value:0},uOpacity:{value:u},uSpeed:{value:p},uRipple:{value:g},uDeep:{value:new rt(c)},uShallow:{value:new rt(d)},uSky:{value:new rt(h)},uWarm:{value:new rt(y)},uWarmAmt:{value:m},uFog:{value:f?f.color:new rt("#9aadae")},uFogDensity:{value:f&&f.isFogExp2?f.density:.01}},vertexShader:mp,fragmentShader:y1,transparent:!0,depthWrite:!1,fog:!1}),v=new mt(new ue(o,a,1,1),M);return v.rotation.x=-Math.PI/2,v.rotation.z=l,v.position.set(i,s,r),v.renderOrder=1,t.add(v),n.anims.push(x=>{M.uniforms.uTime.value=x}),v}var x1=`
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
}`;function yp(n,t,e={}){let{x:i=0,y:s=0,z:r=0,w:o=3.4,h:a=11,ry:l=0,dark:c="#4c737c",light:d="#e6f2f0",opacity:h=.95}=e,u=n.scene.fog,p=new nn({uniforms:{uTime:{value:0},uOpacity:{value:h},uDark:{value:new rt(c)},uLight:{value:new rt(d)},uFog:{value:u?u.color:new rt("#9aadae")},uFogDensity:{value:u&&u.isFogExp2?u.density:.01}},vertexShader:mp,fragmentShader:x1,transparent:!0,depthWrite:!1,side:jt,fog:!1}),g=new ue(o,a,1,1);g.translate(0,a/2,0);let y=new mt(g,p);return y.position.set(i,s,r),y.rotation.y=l,y.renderOrder=3,t.add(y),n.anims.push(m=>{p.uniforms.uTime.value=m}),y}function _h(n,t,{id:e,label:i,x:s,y:r,z:o,color:a="#ffe4b2",phase:l=0,beam:c=!0}={}){let d=_e(),h=Ve(t,s,r,o),u=new rt(a),p=(S,C,_,b,A,D)=>{let I=new En({map:d[S],color:C,transparent:!0,opacity:_,blending:ce,depthWrite:!1,toneMapped:!1}),z=new Pn(I);return z.scale.set(b,A,1),z.renderOrder=D,h.add(z),{sp:z,m:I}},g=p("glow",u,.52,1.32,1.32,7),y=p("star",new rt("#fff3d6"),.66,1.12,1.12,8),m=p("glow",new rt("#fff9ec"),.8,.42,.42,9),f=null;c&&(f=p("beam",u,.52,.92,4.2,6),f.sp.center.set(.5,.08),f.sp.position.y=0);let M=new ue(1.6,1.6),v=new ve({map:d.glow,color:u,transparent:!0,opacity:.32,blending:ce,depthWrite:!1,toneMapped:!1}),x=new mt(M,v);x.rotation.x=-Math.PI/2,x.position.y=-1.2,x.renderOrder=5,h.add(x);let w=r;n.anims.push(S=>{let C=Math.sin(S*1.05+l)*.11;h.position.y=w+C;let _=.5+.5*Math.sin(S*1.55+l*1.7);g.m.opacity=.42+.22*_,g.sp.scale.setScalar(1.22+.24*_),y.m.opacity=.48+.34*_,y.sp.scale.setScalar(.98+.36*_),y.sp.material.rotation=S*.22+l,m.m.opacity=.68+.18*_,f&&(f.m.opacity=.4+.2*_),v.opacity=.2+.14*_,x.scale.setScalar(.9+.14*_)});let E={id:e,label:i,root:h,pos:new P(s,r,o),phase:l,el:null,seen:!1,near:!1};return n.points.push(E),E}function Mh(n,t,e={}){let{x:i=0,y:s=.04,z:r=0,size:o=13,opacity:a=.85,spin:l=.025,pulse:c=.22,order:d=2,tone:h="#ffe2ad",tone2:u="#ffb878",color:p=16777215}=e,g=lp(1024,{tone:h,tone2:u,glow:.9}),y=De(g,{wrap:"clamp",shared:!1,aniso:8}),m=new ve({map:y,color:p,transparent:!0,opacity:a,blending:ce,depthWrite:!1,toneMapped:!1,side:jt}),f=new ue(o,o,1,1),M=new mt(f,m);return M.rotation.x=-Math.PI/2,M.position.set(i,s,r),M.renderOrder=d,t.add(M),n.anims.push(v=>{l&&(M.rotation.z=v*l),m.opacity=a*(1-c*.5+c*.5*Math.sin(v*1.35))}),M}function Fs(n,t,{x:e=0,y:i=2,z:s=0,color:r=16757865,intensity:o=10,distance:a=12,decay:l=2,flicker:c=0,phase:d=0}={}){let h=new qa(new rt(r),o,a,l);if(h.position.set(e,i,s),t.add(h),c){let u=o;n.anims.push(p=>{h.intensity=u*(1-c+c*(.55+.45*Math.sin(p*7.3+d)*Math.sin(p*3.1+d*1.7)))})}return h}function vp(){let n=[];return{arr:n,add:(e,i,s,r)=>n.push(So(e,{p:i||[0,0,0],r:s||[0,0,0],s:r===void 0?1:r}))}}function _p(n,t,{x:e=0,y:i=0,z:s=0,ry:r=0,s:o=.86,color:a=10003098}={}){let l=Ve(t,e,i,s,r);l.scale.setScalar(o);let c=zr(n,a,"lionstone"),d=ni(n,2301724,"lioneye"),h=vp(),u=(f,M=12)=>new ze(f,M,Math.max(7,M-2)),p=(f,M,v)=>new Ne(f,M,v);h.add(p(1.42,.2,1.96),[0,.1,0]),h.add(p(1.16,.52,1.66),[0,.46,0]),h.add(p(1.5,.16,2.04),[0,.8,0]);for(let f of[-1,1])for(let M of[-1,1])h.add(u(.12,8),[f*.62,.5,M*.74],null,[1,.9,1]);let g=.88;h.add(u(.52,14),[0,g+.5,-.36],null,[.96,1.14,1.16]),h.add(u(.46,14),[0,g+.76,.06],null,[.96,1.06,1.28]),h.add(u(.44,14),[0,g+.92,.34],null,[.9,1,.96]);for(let f of[-1,1])h.add(new be(.13,.17,.8,8),[f*.27,g+.42,.52],[.14,0,f*-.05]),h.add(u(.16,10),[f*.27,g+.09,.65],null,[1.18,.66,1.36]),h.add(u(.16,10),[f*.33,g+.09,-.2],null,[1.12,.66,1.4]),h.add(new be(.17,.22,.44,8),[f*.33,g+.26,-.24],[.35,0,0]);let y=g+1.38;h.add(u(.37,16),[0,y,.35],null,[.98,.98,1.02]),h.add(u(.28,12),[0,y-.09,.67],null,[.88,.74,.84]),h.add(u(.13,10),[0,y-.01,.86],null,[1.05,.82,.7]),h.add(p(.36,.11,.22),[0,y+.13,.63],[.22,0,0]),h.add(u(.16,10),[0,y-.27,.62],null,[1.02,.74,.82]);for(let f of[-1,1])h.add(new tn(.1,.24,6),[f*.28,y+.3,.28],[.15,0,f*-.45]);for(let f=0;f<12;f++){let M=f/12*Math.PI*2;h.add(u(.16,8),[Math.cos(M)*.43,y+.12+Math.sin(M*2+.4)*.17,.1+Math.sin(M)*.34],null,[1,.92,1])}for(let f=0;f<7;f++){let M=(f/6-.5)*2.3;h.add(u(.17,8),[Math.sin(M)*.46,y-.22-Math.abs(M)*.12,.06+Math.cos(M)*.12],null,[.95,1.04,.95])}for(let f=0;f<4;f++)h.add(u(.15-f*.012,8),[.05*f,g+.86+f*.03,-.72-f*.09],null,[1,.9,1]);h.add(u(.17,12),[.27,g+.14,.76],null,[1,1,1]),tt(l,fi(h.arr),c,{cast:n.shadow,recv:!0});let m=vp();for(let f of[-1,1])m.add(u(.052,8),[f*.17,y+.07,.69]);return tt(l,fi(m.arr),d,{}),l}function v1(n){let i=Hn(256,640),s=i.getContext("2d"),r=s.createLinearGradient(0,0,0,640);r.addColorStop(0,"#414b48"),r.addColorStop(.5,"#38423f"),r.addColorStop(1,"#2c3432"),s.fillStyle=r,s.fillRect(0,0,256,640);let o=Ae(77);for(let d=0;d<240;d++){let h=o()*256,u=o()*640,p=1+o()*8;s.fillStyle=o()>.5?`rgba(200,205,190,${.02+o()*.05})`:`rgba(10,14,12,${.05+o()*.1})`,s.beginPath(),s.arc(h,u,p,0,7),s.fill()}for(let d=0;d<26;d++){let h=o()*256,u=o()*640*.5;s.strokeStyle=`rgba(20,26,20,${.12+o()*.16})`,s.lineWidth=1+o()*2,s.beginPath(),s.moveTo(h,u),s.lineTo(h+(o()-.5)*10,u+40+o()*160),s.stroke()}for(let d=0;d<40;d++){let h=o()*256,u=640-o()*90;s.fillStyle=`rgba(70,96,58,${.15+o()*.3})`,s.beginPath(),s.arc(h,u,4+o()*14,0,7),s.fill()}let a=4,l=3;s.textAlign="center",s.textBaseline="middle",s.font='600 42px "Lingxu Serif","Noto Serif SC","Songti SC","STSong","SimSun",serif';for(let d=0;d<a;d++){let h=206-d*52;for(let u=0;u<l;u++){let p=n[(d*l+u)%n.length],g=92+u*150;s.fillStyle="rgba(8,10,9,0.85)",s.fillText(p,h+2,g+2),s.fillStyle="rgba(214,201,168,0.68)",s.fillText(p,h,g)}}s.strokeStyle="rgba(8,10,9,0.7)",s.lineWidth=2,s.beginPath(),s.moveTo(0,60),s.lineTo(60,90),s.lineTo(96,80),s.lineTo(130,120),s.stroke(),s.beginPath(),s.moveTo(210,0),s.lineTo(190,60),s.lineTo(220,100),s.stroke();let c=s.createLinearGradient(0,640*.72,0,640);return c.addColorStop(0,"rgba(0,0,0,0)"),c.addColorStop(1,"rgba(6,10,9,0.75)"),s.fillStyle=c,s.fillRect(0,0,256,640),i}function cl(n,t,{x:e=0,y:i=0,z:s=0,ry:r=0,tilt:o=.1,h:a=2.5,w:l=1.05,names:c=["陆青崖","沈无咎","柳三更","白露","顾长风","谢无衣","陈拾","阿蘅","周衍","苏晚","闻人渡","小满"],seed:d=1,text:h=!0}={}){let u=Ve(t,e,i,s,r),p=zr(n,6910831,"stele_stone"),g=Ns(n,6187365,"stele_cliff");tt(u,At(l+.62,.32,.78,[2,1]),p,{y:.16,cast:n.shadow,recv:!0}),tt(u,At(l+.34,.2,.6,[2,1]),p,{y:.42,cast:n.shadow,recv:!0});let y=Ve(u,0,.52,0);y.rotation.x=o,y.rotation.z=o*.7;let m=a*.78;if(tt(y,At(l,m,.26,[1.2,2.4]),p,{y:m/2,cast:n.shadow,recv:!0}),h){let f=De(v1(c),{wrap:"clamp",shared:!1,aniso:8}),M=new ke({map:f,roughness:.92,metalness:.02,emissive:16777215,emissiveMap:f,emissiveIntensity:.1});tt(y,new ue(l*.94,m*.96),M,{y:m/2,z:.136})}return tt(y,At(l*.86,.36,.24),g,{x:-.1,y:m+.12,z:.02,rx:.22,rz:-.16,cast:n.shadow}),tt(y,At(l*.5,.3,.22),g,{x:.24,y:m+.06,z:-.06,rx:.1,rz:.3,cast:n.shadow}),tt(u,new cs(.34,1),g,{x:.72,y:.14,z:.5,s:[1.1,.55,.9],recv:!0}),tt(u,new cs(.24,1),g,{x:-.78,y:.1,z:.42,s:[1.2,.5,.9],recv:!0}),u}var ki=[{id:"gate_duel",zone:"gate",name:"山门试剑",foe:"守山石傀",insightId:"duel_gate",insightLabel:"山门试剑",insightText:"石傀收臂退开，山门风定。石阶云海让出一线，像在替你记下这一剑。",lingshi:8,color:"#ffb878",spot:{x:8.4,z:47.5,y:3},lines:{prep:"石傀举臂，剑脊上浮起一线金光。",hit:"石屑迸开，石傀退了半步。",miss:"石傀一臂扫空，风声擦着耳侧过去。"}},{id:"sword_duel",zone:"sword",name:"剑冢引剑",foe:"残阵剑影",insightId:"duel_sword",insightLabel:"剑冢引剑",insightText:"残阵归位，万剑低鸣。冢心那柄折剑，仿佛也替你应了一声。",lingshi:10,color:"#bcdff0",spot:{x:21.5,z:-11.5,y:3.2},lines:{prep:"残阵剑影聚形，九柄插剑同时轻颤。",hit:"剑影散了一缕，残阵重新排开。",miss:"剑影贴着肩头掠过，带起一串火星。"}},{id:"backhill_duel",zone:"backhill",name:"三界问剑",foe:"心渊剑影",insightId:"duel_backhill",insightLabel:"三界问剑",insightText:"三界门里风停了半息。心渊剑影收势，潭灯照见你的剑锋。",lingshi:12,color:"#c7efe6",spot:{x:10.4,z:-33.2,y:3},lines:{prep:"心渊剑影自潭雾里立起，三道门风一齐收声。",hit:"剑影晃了一晃，潭面灯影碎开又合。",miss:"剑影从三界门缝里穿回，冷气贴上手腕。"}}];function bh(n,t={}){return n?{id:n.id,def:n,phase:"prep",round:0,hits:0,misses:0,whiffs:0,roundT:0,elapsedMs:0,hitRounds:[!1,!1,!1],roundResults:["","",""],outcome:null,done:!1,attempts:Math.max(1,Math.round(Number(t.attempts)||1)),reduceMotion:!!t.reduceMotion,lowQ:!!t.lowQ,hitFlash:0,event:"start"}:null}function Mp(n){return!n||n.done||n.phase==="result"?{ok:!1,reason:"ended",hits:n?n.hits:0}:n.phase==="window"&&!n.hitRounds[n.round]?(n.hitRounds[n.round]=!0,n.roundResults[n.round]="hit",n.hits+=1,n.hitFlash=1,n.event="hit",{ok:!0,reason:"hit",round:n.round,hits:n.hits,outcome:null}):(n.whiffs+=1,n.event="whiff",{ok:!1,reason:n.phase==="window"?"repeat":"early",round:n.round,hits:n.hits})}function bp(n,t){if(!n||n.done)return n;let e=Math.max(0,Number(t)||0),i=e;for(;e>0&&!n.done;){let r=(n.phase==="prep"?2e3:1200)-n.roundT;if(e<r){n.roundT+=e,n.elapsedMs+=e,e=0;break}n.roundT=0,n.elapsedMs+=r,e-=r,n.phase==="prep"?(n.phase="window",n.event="window"):(n.hitRounds[n.round]||(n.misses+=1,n.roundResults[n.round]="miss"),n.round+=1,n.round>=3?(n.round=3,n.phase="result",n.outcome=n.hits>=3?"win":"lose",n.done=!0,n.event="finish"):(n.phase="prep",n.event="next"))}return n.hitFlash=Math.max(0,n.hitFlash-i/220),n}function Ep(n){return!n||!n.def?null:bh(n.def,{reduceMotion:n.reduceMotion,lowQ:n.lowQ,attempts:(n.attempts||1)+1})}function Eh(n){if(!n)return null;let t=n.phase,e=t==="result"?3:Math.min(3,n.round+1),i=t==="prep"?Math.min(1,n.roundT/2e3):t==="window"?Math.min(1,n.roundT/1200):1;return{phase:t,round:e,total:3,inWindow:t==="window",progress:i,hits:n.hits,misses:n.misses,whiffs:n.whiffs,outcome:n.outcome,attempts:n.attempts,done:n.done,elapsedMs:Math.round(n.elapsedMs),reduced:!!(n.reduceMotion||n.lowQ),hitFlash:n.hitFlash}}var wh=[{id:"gate",ch:"壹",name:"山门 · 云阶",sub:"石阶自云里下来，人自石阶上进去。"},{id:"sword",ch:"贰",name:"剑冢 · 万剑",sub:"千百柄剑插在土里，都在等一个能拔它们的人。"},{id:"backhill",ch:"叁",name:"后山 · 三界门",sub:"三界门径并立在山坳里，风从三道门里各走各的。"}],Dn={x:0,z:-27,r:10},We={x:0,z:-58,y:-.8,rx:24,rz:12.5},Vs=[{id:"gate_arch",label:"山门牌坊",zone:"gate",text:"三十丈牌坊，匾书「灵墟」。石阶自云里下来，人自石阶上进去。"},{id:"gate_steps",label:"石阶云海",zone:"gate",text:"云海在阶下翻涌。山门之外，已是人间。"},{id:"giant_sword",label:"剑冢巨剑",zone:"sword",text:"四十二丈折剑镇于冢心，四条粗铁索锁着山骨。"},{id:"sword_array",label:"剑阵石台",zone:"sword",text:"残阵尚转，九柄插剑在土里等一个能拔它们的人。"},{id:"three_gates",label:"三界门",zone:"backhill",text:"心渊、剑狱、烬灯，三道门径并立；风从三道门里各走各的。"},{id:"heart_tower",label:"心渊塔",zone:"backhill",text:"塔立深潭之心，三层灯火照不见底。"}],Th=320,Ah=200,hs=128,ds=96,Os=Th/2,ks=Ah/2,Bs=Th/hs,Hs=Ah/ds,Vn=hs+1,Sp=ds+1,Bi={grassA:new rt("#3f5442"),grassB:new rt("#788b5c"),rock:new rt("#747e75"),rockD:new rt("#46555a"),slab:new rt("#8f9188"),scorch:new rt("#181410"),scorchGold:new rt("#3c2a1a"),scorchCyan:new rt("#1e2d32"),bed:new rt("#243638")};function Sh(n,t,e,i,s,r,o){return(1-$e(s,s+o,Math.abs(n-e)))*(1-$e(r,r+o,Math.abs(t-i)))}function Hi(n,t,e,i,s,r){let o=s-e,a=r-i,l=le(((n-e)*o+(t-i)*a)/(o*o+a*a||1),0,1);return Math.hypot(n-(e+o*l),t-(i+a*l))}function M1(n,t,e,i,s,r,o,a){let l=(p,g,y,m)=>p*m-g*y,c=l(e-n,i-t,s-n,r-t),d=l(e-n,i-t,o-n,a-t),h=l(o-s,a-r,n-s,t-r),u=l(o-s,a-r,e-s,i-r);return(c>0&&d<0||c<0&&d>0)&&(h>0&&u<0||h<0&&u>0)?0:Math.min(Hi(n,t,s,r,o,a),Hi(e,i,s,r,o,a),Hi(s,r,n,t,e,i),Hi(o,a,n,t,e,i))}function b1(n,t){let e=Ke(n*.018,t*.018,4,11)*2.6+.3;e+=$e(48,134,Math.abs(n))*27*(.55+.45*Ke(n*.026,t*.026,3,3)),e+=$e(66,100,t)*21*(.6+.4*Ke(n*.02,t*.02,3,7)),e+=$e(68,100,-t)*34*(.55+.45*Ke(n*.024,t*.02,3,9)),e=Qt(e,.45,Sh(n,t,0,50,10,8,4)*.93),e=Qt(e,1.6,Sh(n,t,0,38.5,9,4.6,3.2)*.97);{let i=Hi(n,t,0,33,14,4),r=1.6+le((33-t)/29,0,1)*4.4;e=Qt(e,r,(1-$e(3.2,11.5,i))*.9)}{let i=Math.hypot(n-14,t+12);e=Qt(e,6,(1-$e(14,30,i))*.95);let s=Math.hypot(n-14,t+14);e+=(1-$e(3.5,12,s))*2}e=Qt(e,3,Sh(n,t,0,-34,14,8.5,3.2)*.97);{let i=Math.hypot((n-We.x)/We.rx,(t-We.z)/We.rz);e=Qt(e,-3.6,(1-$e(.72,1.18,i))*.96)}return e+=$e(65,76,-t)*19*(.72+.28*Ke(n*.03,t*.02,3,5)),e+=$e(74,100,-t)*12,e}function E1(){let n=document.createElement("canvas");n.width=128,n.height=128;let t=n.getContext("2d"),e=t.createImageData(128,128),i=Ae(91);for(let r=0;r<128;r++)for(let o=0;o<128;o++){let a=(r*128+o)*4,l=205+Math.floor((Ke(o*.09,r*.09,3,3)*.5+.5)*42+(i()-.5)*10);e.data[a]=e.data[a+1]=e.data[a+2]=le(l,150,255),e.data[a+3]=255}t.putImageData(e,0,0);let s=new Bn(n);return s.wrapS=s.wrapT=di,s.colorSpace=Ue,s.anisotropy=4,s}function S1(){let n=document.createElement("canvas");n.width=64,n.height=96;let t=n.getContext("2d"),e=Ae(77);for(let s=0;s<9;s++){let r=8+e()*48,o=r+(e()-.5)*28,a=44+e()*46,l=2+e()*2.4,c=t.createLinearGradient(0,96,0,96-a);c.addColorStop(0,"rgba(112,112,112,0.95)"),c.addColorStop(.55,"rgba(190,190,190,0.95)"),c.addColorStop(1,"rgba(255,255,255,0.92)"),t.fillStyle=c,t.beginPath(),t.moveTo(r-l,96),t.quadraticCurveTo(r-l*.4,96-a*.55,o,96-a),t.quadraticCurveTo(r+l*.5,96-a*.5,r+l,96),t.closePath(),t.fill()}let i=new Bn(n);return i.colorSpace=Ue,i.minFilter=Pi,i.magFilter=On,i}function w1(n,t){let e=new ue(Th,Ah,hs,ds);e.rotateX(-Math.PI/2);let i=e.attributes.position,s=new Float32Array(Vn*Sp),r=new Int32Array(Vn*Sp);for(let f=0;f<i.count;f++){let M=i.getX(f),v=i.getZ(f),x=le(Math.round((M+Os)/Bs),0,hs),E=le(Math.round((v+ks)/Hs),0,ds)*Vn+x,S=b1(M,v);i.setY(f,S),s[E]=S,r[E]=f}e.computeVertexNormals();let o=new Float32Array(i.count*3),a=new rt,l=Ae(424242);for(let f=0;f<i.count;f++){let M=i.getX(f),v=i.getZ(f),x=i.getY(f),w=le(Math.round((M+Os)/Bs),0,hs),E=le(Math.round((v+ks)/Hs),0,ds),S=s[E*Vn+Math.max(0,w-1)],C=s[E*Vn+Math.min(hs,w+1)],_=s[Math.max(0,E-1)*Vn+w],b=s[Math.min(ds,E+1)*Vn+w],A=Math.hypot((C-S)/(2*Bs),(b-_)/(2*Hs)),D=Ke(M*.05,v*.05,3,5);a.copy(Bi.grassA).lerp(Bi.grassB,le(.5+.5*D,0,1)),a.lerp(Bi.rock,$e(.55,1.35,A+x/90)*.88),A>1.4&&a.lerp(Bi.rockD,.5),x<-.6&&a.lerp(Bi.bed,$e(-.6,-3.2,x)*.8);let I=0;Math.abs(M)<8.6&&v>33&&v<45.5&&(I=.95),Math.abs(M)<7.2&&v>=45.5&&v<58&&(I=.6),Hi(M,v,0,33,14,4)<3&&(I=Math.max(I,.68)),Math.hypot(M-14,v+12)<19&&(I=Math.max(I,.55*(1-$e(12,19,Math.hypot(M-14,v+12))))),Math.abs(M)<15&&v>-44&&v<-23&&(I=Math.max(I,.42)),Math.abs(M)<3.4&&v>-44&&v<-23&&(I=.72),Math.hypot(M-Dn.x,v-Dn.z)<7.2&&(I=.88),I>0&&a.lerp(Bi.slab,I);let z=.9+l()*.18;o[f*3]=a.r*z,o[f*3+1]=a.g*z,o[f*3+2]=a.b*z}e.setAttribute("color",new Zt(o,3));let c=e.attributes.color,d=o.slice(),h=s.slice(),u=new ke({vertexColors:!0,roughness:.97,metalness:0,map:E1()});u.map.repeat.set(26,18);let p=new mt(e,u);p.receiveShadow=t,p.castShadow=!1,n.add(p);function g(f,M){let v=(f+Os)/Bs,x=(M+ks)/Hs,w=le(Math.floor(v),0,hs-1),E=le(Math.floor(x),0,ds-1),S=le(v-w,0,1),C=le(x-E,0,1),_=s[E*Vn+w],b=s[E*Vn+w+1],A=s[(E+1)*Vn+w],D=s[(E+1)*Vn+w+1];return Qt(Qt(_,b,S),Qt(A,D,S),C)}function y(f,M,v,x,w={}){let E=w.tint==="gold"?Bi.scorchGold:w.tint==="cyan"?Bi.scorchCyan:Bi.scorch,S=v+3,C=Math.max(0,Math.floor((f-S+Os)/Bs)),_=Math.min(hs,Math.ceil((f+S+Os)/Bs)),b=Math.max(0,Math.floor((M-S+ks)/Hs)),A=Math.min(ds,Math.ceil((M+S+ks)/Hs));for(let D=b;D<=A;D++)for(let I=C;I<=_;I++){let z=D*Vn+I,U=-Os+I*Bs,N=-ks+D*Hs,W=Math.hypot(U-f,N-M);if(W>S)continue;let F=1-$e(0,S,W),Y=Math.pow(F,1.35);s[z]-=x*Y;let Q=r[z];if(Q===void 0)continue;i.setY(Q,s[z]);let ct=le(Y*1.3,0,1);c.setXYZ(Q,Qt(c.getX(Q),E.r,ct),Qt(c.getY(Q),E.g,ct),Qt(c.getZ(Q),E.b,ct))}i.needsUpdate=!0,c.needsUpdate=!0,e.computeVertexNormals()}function m(){s.set(h);for(let f=0;f<s.length;f++){let M=r[f];M!==void 0&&i.setY(M,s[f])}c.array.set(d),i.needsUpdate=!0,c.needsUpdate=!0,e.computeVertexNormals()}return{mesh:p,geo:e,heightAt:g,crater:y,reset:m,H:s,interior:(f,M)=>Math.abs(f)<Os||Math.abs(M)<ks}}function T1(n,t,e){let i=Ae(20261216),s=[],r=0;for(;s.length<6200&&r<42e3;){r++;let S=(i()*2-1)*64,C=-84+i()*154,_=t.heightAt(S,C);_<-.55||Math.abs(S)<9.2&&C>32&&C<59||Hi(S,C,0,33,14,4)<4.6||Math.hypot(S-14,C+12)<16||Math.abs(S)<16&&C>-46&&C<-22||((S-We.x)/(We.rx+2))**2+((C-We.z)/(We.rz+2))**2<1||Math.hypot(t.heightAt(S+1.5,C)-t.heightAt(S-1.5,C),t.heightAt(S,C+1.5)-t.heightAt(S,C-1.5))/3>.85||s.push([S,_,C])}let o=new ue(.95,1);o.translate(0,.5,0);let a=o.attributes.position.count;o.setAttribute("color",new Zt(new Float32Array(a*3).fill(1),3));let l=new Va({map:S1(),alphaTest:.32,side:jt,transparent:!1,vertexColors:!0}),c={value:0},d={value:new P(0,0,0)};l.onBeforeCompile=S=>{S.uniforms.uTime=c,S.uniforms.uPlayer=d,S.vertexShader=S.vertexShader.replace("#include <common>",`#include <common>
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
        }`)},l.customProgramCacheKey=()=>"yj-grass";let h=new ls(o,l,s.length);h.frustumCulled=!1,h.receiveShadow=e;let u=new Jt,p=new gn,g=new P,y=new P,m=new rt,f=new rt("#597047"),M=new rt("#96a468"),v=[],x=new rt("#2b231d");for(let S=0;S<s.length;S++){let[C,_,b]=s[S],A=.75+i()*.95,D=.55+i()*.9,I=i()<.5?-1:1,z=f.clone().lerp(M,i()).multiplyScalar(.8+i()*.35);v.push({x:C,h:_,z:b,sc:A,sy:D,flip:I,baseCol:z}),y.set(C,_-.04,b),g.set(A*I,D,1),u.compose(y,p.identity(),g),h.setMatrixAt(S,u),h.setColorAt(S,z)}h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0),n.add(h);function w(S,C,_){if(!(_>0))return;let b=_*_,A=!1;for(let D=0;D<v.length;D++){let I=v[D],z=I.x-S,U=I.z-C,N=z*z+U*U;if(N>b)continue;let F=Math.sqrt(N)<_*.8,Y=t.heightAt(I.x,I.z)-.04,Q=F?.15:1;y.set(I.x,Y,I.z),g.set(I.sc*I.flip*Q,I.sy*(F?.32:.9),1),u.compose(y,p.identity(),g),h.setMatrixAt(D,u),F&&h.setColorAt(D,x),A=!0}A&&(h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0))}function E(){for(let S=0;S<v.length;S++){let C=v[S];y.set(C.x,C.h-.04,C.z),g.set(C.sc*C.flip,C.sy,1),u.compose(y,p.identity(),g),h.setMatrixAt(S,u),h.setColorAt(S,C.baseCol)}h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0)}return{mesh:h,uTime:c,uPlayer:d,relevel:w,resetGrass:E}}function hn(n){return{id:n.id,label:n.label,kind:n.kind,hp:n.hp,maxHp:n.hp,radius:n.radius,center:n.center,group:n.group,alive:!0,giant:!!n.giant,cracked:!1,shake:0,phase:Math.random()*6.28,basePos:n.group.position.clone(),debris:n.debris||{count:12,size:.5,color:null}}}function Rh(n,t,e,i,s,r={}){let o=new ie;return o.position.set(e,i,s),t.add(o),mh(n,o,{x:0,y:0,z:0,s:r.s||1.08,color:r.color||16763274,glow:1}),In(n,o,{x:0,y:2.05,z:0,color:r.color||16765850,size:3,opacity:.34,map:"glow"}),o}function A1(n,t,e,i){let s=(y,m)=>e.heightAt(y,m),r=Fe(n,"yj_slab",{map:_e().slab,color:10989738,roughness:.95}),o=Fe(n,"yj_stone",{map:_e().stone,color:10134172,roughness:.9}),a=Ns(n,7701375,"yj_cliff"),l=Fe(n,"yj_wood",{map:_e().wood,color:9072470,roughness:.86}),c=He(n),d=1.6;tt(t,At(18.4,.5,9.6,[8,4]),r,{y:d-.25,z:38.4,recv:!0,cast:n.shadow}),yh(n,t,{x:0,y:.4,z:44.6,w:8.6,n:6,rise:.2,run:.5,mat:r,shadow:n.shadow}),To(n,t,{x0:-5.6,z0:44.6,x1:-5.6,z1:41.5,y:.42,h:.92,mat:o,postEvery:1.1}),To(n,t,{x0:5.6,z0:44.6,x1:5.6,z1:41.5,y:.42,h:.92,mat:o,postEvery:1.1});let h=Ve(t,0,d,41.5,0),u=10.4;for(let y of[-6.8,-2.6,2.6,6.8])tt(h,At(.86,u,.86),o,{x:y,y:u/2,z:0,cast:n.shadow,recv:!0}),tt(h,At(1.3,.72,1.3),o,{x:y,y:.36,z:0,recv:!0,cast:n.shadow}),tt(h,At(1.1,.32,1.1),o,{x:y,y:u+.16,z:0}),tt(h,At(1.14,.14,1.14),c,{x:y,y:u+.4,z:0});tt(h,At(15.6,.52,.78),l,{y:u-1.05,z:0,cast:n.shadow}),tt(h,At(15.8,.1,.86),c,{y:u-.72,z:0}),tt(h,At(14.4,.4,.6),l,{y:u-3.2,z:0}),tt(h,At(14.6,.08,.66),c,{y:u-2.94,z:0}),tt(h,At(10.2,.32,.46),l,{y:u-4.2,z:0}),ol(n,h,{text:"灵墟",x:0,y:u-2.1,z:.62,w:3.1,h:1.12,sub:""}),In(n,h,{x:0,y:u-2.1,z:1.05,color:16767398,size:4.6,opacity:.3,map:"glow"}),Fs(n,h,{x:0,y:u-1.8,z:2.4,color:16765600,intensity:10,distance:22,flicker:.16,phase:1.3}),Fr(n,h,{x:0,y:u+.72,z:0,w:10.6,d:3.2,h:1.36,rw:4.1,lift:.8,tileColor:"#3b464a",ridgeColor:"#1f2528",gold:!0,finial:!0,tileScale:.86,shadow:n.shadow});for(let y of[-5.25,5.25])Fr(n,h,{x:y,y:u+.16,z:0,w:4.9,d:2.5,h:.9,rw:1.9,lift:.5,tileColor:"#3b464a",ridgeColor:"#1f2528",gold:!0,finial:!0,tileScale:.8,shadow:n.shadow});for(let y of[-3.1,3.1])rl(n,h,{x:y,y:u-2.9,z:.68,s:.82,hang:.55}),In(n,h,{x:y,y:u-3.55,z:.72,color:16759144,size:2.2,opacity:.32,map:"glow"});for(let y of[-4.7,4.7]){let m=new ie;m.position.set(y,d,40.2),t.add(m),_p(n,m,{x:0,y:0,z:0,ry:y<0?.22:-.22,s:1.25}),i.push(hn({id:"lion_"+(y<0?"l":"r"),label:"石狮",kind:"lion",hp:2,radius:1.7,center:new P(y,d+1.2,40.2),group:m,debris:{count:12,size:.5}}))}for(let y of[-1,1]){let m=new ie;t.add(m),To(n,m,{x0:y*9.1,z0:35.6,x1:y*9.1,z1:42.2,y:d,h:.98,mat:o,postEvery:1.7}),i.push(hn({id:"gate_rail_"+y,label:"石栏杆",kind:"rail",hp:2,radius:2.8,center:new P(y*9.1,d+.8,38.9),group:m,debris:{count:12,size:.42}}))}[[5.6,46.6],[-5.6,46.6],[5.9,52.4],[-5.9,52.4],[6.2,57.5],[-6.2,57.5]].forEach(([y,m],f)=>{let M=s(y,m)-.04,v=Rh(n,t,y,M,m,{s:1.06});f<4&&i.push(hn({id:"gate_lamp_"+f,label:"石灯",kind:"lamp",hp:2,radius:1.5,center:new P(y,M+1.5,m),group:v,debris:{count:14,size:.55}}))});for(let y of[-7.4,7.4]){let f=new ie;f.position.set(y,s(y,49.5)-.05,49.5),t.add(f),cl(n,f,{x:0,y:0,z:0,ry:y<0?.22:-.22,tilt:.1,h:2.8,w:1.18,seed:y<0?4:9}),i.push(hn({id:"gate_stele_"+(y<0?"l":"r"),label:"山门碑",kind:"stele",hp:2,radius:1.7,center:new P(y,s(y,49.5)+1.4,49.5),group:f,debris:{count:14,size:.55}}))}let g=[[-14.5,44,10.5,.24,3],[-16.5,38,12,-.22,7],[-17,50,8.2,.28,11],[17.2,49,8.8,-.3,13],[-21,60,7.2,.15,17],[21.5,59,7.6,-.15,19],[-12.5,28,10.5,.18,23],[31,23,11.5,-.18,29],[-27,37,9.2,.3,31],[30,36,9.6,-.3,37],[24,68,7.2,.2,41],[-24,69,7.6,-.2,43]];for(let[y,m,f,M,v]of g)wo(n,t,{x:y,y:s(y,m)-.12,z:m,h:f,lean:[M,M*.5],seed:v,shadow:n.shadow});gh(n,t,{x:-19,y:s(-19,33)-.1,z:33,h:9.6,r:.5,seed:5,canopyR:1.2,leafSize:3.8,shadow:n.shadow}),gh(n,t,{x:29,y:s(29,30)-.1,z:30,h:10.2,r:.55,seed:8,canopyR:1.25,leafSize:3.8,shadow:n.shadow});for(let[y,m,f,M]of[[-15,38,2.6,1.7],[15.5,42,3,1.9],[-13.5,57,2,1.3],[14,58,2.4,1.6],[-19,31,3.5,2.4],[19.5,29,3.8,2.6],[-29,48,3.4,2.1],[30,50,3.8,2.3]])pi(n,t,{x:y,y:s(y,m)-.2,z:m,sx:f,sy:M,sz:f*.9,seed:y*7+m*3|0||3,color:9081740,shadow:n.shadow,detail:2});return zs(n,t,{text:"问道",x:-8.6,y:s(-8.6,47.8),z:47.8,ry:.1,h:7,w:.95,clothH:3,seed:3}),zs(n,t,{text:"登仙",x:8.6,y:s(8.6,47.8),z:47.8,ry:-.1,h:7,w:.95,clothH:3,seed:5}),{TOP:d}}function R1(n,t,e,i,s){let r=(x,w)=>e.heightAt(x,w),o=Fe(n,"yj_slab",{map:_e().slab,color:10989738,roughness:.95}),a=Fe(n,"yj_stone",{map:_e().stone,color:10134172,roughness:.9}),l=Eo(n),c=ph(n),d=14,h=-14,u=r(d,h)+.6;pi(n,t,{x:d,y:u-.4,z:h,sx:7.5,sy:2.8,sz:6.5,seed:21,color:8224888,shadow:n.shadow,detail:3});let p=new ie;p.position.set(0,0,0),t.add(p);let g=new ke({color:12833494,roughness:.34,metalness:.55,emissive:3494492,emissiveIntensity:.55});al(n,p,{x:d,y:u+.8,z:h,len:42,tilt:.06,tiltZ:.02,yaw:.42,scale:1,glow:1,giant:!0,mat:g,runeGlow:1}),Mh(n,t,{x:d,y:r(d,-13)+.14,z:-13,size:27,opacity:.32,spin:.02,pulse:.22,tone:"#ffd7a2",tone2:"#c98a52"}),In(n,t,{x:d,y:u+17,z:h+1.5,color:16767400,size:13,opacity:.26,map:"star"}),Fs(n,t,{x:d,y:u+9,z:h+5,color:16765850,intensity:16,distance:42,flicker:.16,phase:2.1});let y=hn({id:"giant_sword",label:"镇冢巨剑",kind:"giant",hp:12,radius:7,center:new P(d,u+6,h),group:p,giant:!0,debris:{count:20,size:.9}});i.push(y),s&&s.push(y),[[-7,-2,2.6],[35,-5,2.8],[-18,-26,3],[43,-30,2.8]].forEach(([x,w,E],S)=>{let C=r(x,w);pi(n,t,{x,y:C+.2,z:w,sx:4.6,sy:3*E,sz:4.2,seed:x*3+w|0||5,color:7632751,shadow:n.shadow,detail:3});let _=new ie;t.add(_),xh(n,_,{from:[d+(x<d?-.9:.9),u+15+(w<h?3:7),h+(w<h?-.8:.8)],to:[x,C+4.2*E,w],sag:2.7,mat:l,radius:.09,thickness:.03,spacing:.22});let b=hn({id:"chain_"+S,label:"锁山铁链",kind:"chain",hp:1,radius:2,center:new P((d+x)/2,(u+15+C+4.2*E)/2,(h+w)/2),group:_,debris:{count:18,size:.5}});b.line={x1:d,z1:h,x2:x,z2:w},i.push(b)}),[[5,2],[23,0],[6.5,-7],[22,-8],[1,-12],[27,-15],[8.5,-21],[20.5,-22],[-1,-22]].forEach(([x,w],E)=>{let S=r(x,w)+.25,C=new ie;C.position.set(x,S,w),t.add(C);let _=4.6+E%3*.5;al(n,C,{x:0,y:0,z:0,len:_,tilt:.16+E%4*.045,tiltZ:(E%3-1)*.07,yaw:E*.9,scale:1,glow:0,mat:c,runeGlow:0}),pi(n,C,{x:0,y:-.1,z:0,sx:.9,sy:.45,sz:.8,seed:E+5,color:8619132,shadow:n.shadow}),i.push(hn({id:"sword_"+E,label:"插剑",kind:"sword",hp:2,radius:2,center:new P(x,S+1.9,w),group:C,debris:{count:12,size:.42}}))});for(let[x,w,E]of[[-5,-8,.9],[33,-10,1],[-9,-23,1.05],[37,-28,.95],[14,-31,1.1],[4,-36,.9],[24,-38,1],[-2,8,.85],[30,10,.9],[9,-1,.62],[19,-2.5,.66]])al(n,t,{x,y:r(x,w)-.1,z:w,len:5.8*E,tilt:.2+(x+w)%5*.02,tiltZ:(x-w)%3*.03,yaw:x*.6+w*.3,glow:0,mat:c,runeGlow:0});[[3.5,7,.3],[24.5,6,-.3],[-2,-16,.4],[29,-18,-.42],[7,-27,.18],[21,-28,-.2],[-4,0,.12],[32,-2,-.16]].forEach(([x,w,E],S)=>{let C=r(x,w)-.06,_=new ie;_.position.set(x,C,w),t.add(_),cl(n,_,{x:0,y:0,z:0,ry:E,tilt:.1+S%3*.04,h:2.5+S%2*.55,w:1.06,seed:3+S*2}),i.push(hn({id:"sword_stele_"+S,label:"剑碑",kind:"stele",hp:2,radius:1.7,center:new P(x,C+1.35,w),group:_,debris:{count:14,size:.52}}))}),[[-2.5,4,6.2,3],[31,2,6.6,5]].forEach(([x,w,E,S],C)=>{let _=r(x,w)-.1,b=new ie;b.position.set(x,_,w),t.add(b),wo(n,b,{x:0,y:0,z:0,h:E,lean:[.25,.1],seed:S,sparse:!0,color:13222578,shadow:n.shadow}),i.push(hn({id:"deadpine_"+C,label:"枯松",kind:"tree",hp:2,radius:1.7,center:new P(x,_+2,w),group:b,debris:{count:12,size:.44}}))});for(let[x,w]of[[7.5,12.5],[21,12.5]]){let E=r(x,w)-.03,S=Rh(n,t,x,E,w,{s:1});i.push(hn({id:"sword_lamp_"+(x<14?"l":"r"),label:"石灯",kind:"lamp",hp:2,radius:1.5,center:new P(x,E+1.5,w),group:S,debris:{count:12,size:.5}}))}for(let x of[-1,1]){let w=new ie;t.add(w),To(n,w,{x0:14+x*6,z0:7.5,x1:14+x*16,z1:8.6,y:r(14+x*12,8)+.05,h:1,mat:a,postEvery:2}),i.push(hn({id:"sword_rail_"+x,label:"石栏杆",kind:"rail",hp:2,radius:3.2,center:new P(14+x*11,r(14+x*11,8)+.9,8.1),group:w,debris:{count:12,size:.42}}))}for(let[x,w,E,S]of[[-12,16,6.5,3],[42,16,7,5],[-16,-36,6,9],[44,-38,6.4,13],[-10,-28,5.6,17],[38,-2,5.8,19],[-18,4,6.8,23],[46,2,7,29],[-6,-4,4.8,31],[34,12,5,37]])wo(n,t,{x,y:r(x,w)-.1,z:w,h:E,lean:[.25,.1],seed:S,sparse:!0,color:13222578,shadow:n.shadow});for(let[x,w,E,S]of[[-8,28,2.8,1.6],[36,29,2.4,1.4],[-20,-8,3.8,2.4],[48,-16,4,2.5],[-14,-34,3.8,2.4],[42,-36,3.6,2.2]])pi(n,t,{x,y:r(x,w)-.2,z:w,sx:E,sy:S,sz:E*.9,seed:x*5+w*7|0||7,color:8158582,shadow:n.shadow,detail:2});zs(n,t,{text:"剑冢",x:4.4,y:r(4.4,16.5),z:16.5,ry:.12,h:6,w:.9,clothH:2.6,bg:"#4a3b32",bg2:"#332822",fg:"#e8d5a6",seed:3}),zs(n,t,{text:"万剑",x:23.6,y:r(23.6,16.5),z:16.5,ry:-.12,h:6,w:.9,clothH:2.6,bg:"#4a3b32",bg2:"#332822",fg:"#e8d5a6",seed:5})}function C1(n,t,e,i,s,{text:r,accent:o,accentCss:a},l){let c=new ie;c.position.set(e,i,s),t.add(c);let d=Fe(n,"yj_stone",{map:_e().stone,color:10134172,roughness:.9}),h=ni(n,1843750,"yj_dark"),u=Fe(n,"yj_wood",{map:_e().wood,color:9072470,roughness:.86}),p=He(n);tt(c,At(4.6,.46,2.6),d,{y:.23,z:.5,recv:!0,cast:n.shadow}),tt(c,At(3.9,.26,1),d,{y:.13,z:1.85,recv:!0});for(let m of[-1.78,1.78])tt(c,At(.56,4.8,.56),d,{x:m,y:2.78,z:0,cast:n.shadow,recv:!0}),tt(c,At(.8,.38,.8),d,{x:m,y:5.3,z:0}),tt(c,At(.72,.11,.72),p,{x:m,y:5.54,z:0});tt(c,At(3.3,4.3,.38),h,{y:2.6,z:-.24}),tt(c,At(4.5,.44,.62),u,{y:4.92,z:0,cast:n.shadow}),tt(c,At(4.6,.09,.68),p,{y:5.16,z:0});let g=new ve({color:o,transparent:!0,opacity:.42,blending:ce,depthWrite:!1,side:jt,toneMapped:!1});for(let m of[-.86,.86]){let f=new mt(new ue(1.56,4.1),g);f.position.set(m,2.55,0),c.add(f)}let y=new mt(new ue(.14,4),new ve({color:a,transparent:!0,opacity:.85,blending:ce,depthWrite:!1,toneMapped:!1}));y.position.set(0,2.55,.06),c.add(y),ol(n,c,{text:r,x:0,y:4.46,z:.38,w:1.66,h:.58}),Fr(n,c,{x:0,y:5.6,z:0,w:5.2,d:2.3,h:.88,rw:2.05,lift:.46,tileColor:"#333c40",ridgeColor:"#1b2124",gold:!0,finial:!0,tileScale:.72,shadow:n.shadow});for(let m of[-2.5,2.5])rl(n,c,{x:m,y:3.65,z:.55,s:.66,color:o,hang:.5}),In(n,c,{x:m,y:3.25,z:.6,color:o,size:2,opacity:.34,map:"glow"});return In(n,c,{x:0,y:2.5,z:.34,color:o,size:4.8,opacity:.24,map:"glow"}),l.push(hn({id:"gate_"+r,label:r+"门",kind:"giant",hp:6,radius:3,center:new P(e,i+2.9,s),group:c,giant:!0,debris:{count:18,size:.62}})),c}function P1(n,t,e,i,s){let r=(_,b)=>e.heightAt(_,b),o=Fe(n,"yj_stone",{map:_e().stone,color:10134172,roughness:.9}),a=Fe(n,"yj_slab",{map:_e().slab,color:10989738,roughness:.95}),l=Ns(n,6187879,"yj_cliff"),c=He(n),d=Eo(n),h=3,u=[{x:-7.4,text:"心渊",accent:8380624,accentCss:"#9ff2e4"},{x:0,text:"剑狱",accent:10471423,accentCss:"#c2dcff"},{x:7.4,text:"烬灯",accent:16758122,accentCss:"#ffc98a"}];for(let _ of u){let b=C1(n,t,_.x,h,-41.5,_,i);s.push(i[i.length-1]),yh(n,t,{x:_.x,y:h-.1,z:-37.5,w:3.8,n:3,rise:.14,run:.46,mat:a,shadow:n.shadow})}ol(n,t,{text:"三界门径",x:0,y:h+7.4,z:-42.7,w:2.8,h:.78}),Fs(n,t,{x:0,y:h+3.4,z:-38.6,color:12183260,intensity:9,distance:22,flicker:.2,phase:1.1});let p=0,g=-58,y=-1.4;tt(t,At(10.4,3.8,10.4,[4,4]),l,{x:p,y:y-1.6,z:g,recv:!0,cast:n.shadow}),tt(t,At(9.2,.6,9.2,[4,4]),a,{x:p,y:y+.3,z:g,recv:!0,cast:n.shadow});let m=Ve(t,p,y+.6,g,0),f=Us(n,"yj_win",{color:16768166,toneMapped:!1,transparent:!0,opacity:.9}),M=0,v=[{w:6.8,h:5.8},{w:5.4,h:5},{w:4.2,h:4.4}];for(let _=0;_<v.length;_++){let{w:b,h:A}=v[_];tt(m,At(b,A,b),o,{y:M+A/2,recv:!0,cast:n.shadow}),tt(m,At(b*.6,A*.66,b+.08),ni(n,1383199,"yj_tower_dark"),{y:M+A*.52,z:0}),tt(m,At(_%2?.5:.62,1.1,.1),f,{y:M+A*.58,z:b/2+.04,order:4}),tt(m,At(.1,1,_%2?.5:.6),f,{x:b/2+.04,y:M+A*.58,z:0,order:4}),Fr(n,m,{x:0,y:M+A+.08,z:0,w:b+2.4,d:b+2.4,h:1.06,rw:(b+2.4)*.4,lift:.6,tileColor:"#333c40",ridgeColor:"#1b2124",gold:!0,finial:_===v.length-1,tileScale:.82,shadow:n.shadow}),M+=A+.42}tt(m,new be(.3,.42,2.6,8),c,{y:M+1.3}),tt(m,new ze(.44,12,10),c,{y:M+2.9}),In(n,m,{x:0,y:M+2.4,z:0,color:16769200,size:8.5,opacity:.4,map:"glow"}),In(n,m,{x:0,y:M+2.4,z:0,color:16771524,size:3.4,opacity:.55,map:"star"}),Fs(n,m,{x:0,y:M+1.5,z:2.6,color:16768174,intensity:16,distance:36,flicker:.2,phase:4.2});let x=hn({id:"heart_tower",label:"心渊塔",kind:"giant",hp:10,radius:5.5,center:new P(p,y+12,g),group:m,giant:!0,debris:{count:30,size:1}});i.push(x),s.push(x);let w=gp(n,t,{x:We.x,y:We.y,z:We.z,w:56,d:32,deep:863024,shallow:2054744,sky:5931144,opacity:.86,speed:.6,ripple:.55});for(let[_,b,A,D]of[[-17,-45,2.8,1.6],[17,-46,3,1.7],[-22,-57,3.8,2.3],[22,-59,3.6,2.1],[-12,-67,4.4,2.9],[13,-68,4.2,2.7],[-26,-40,3,1.9],[27,-42,3.2,2.1]])pi(n,t,{x:_,y:Math.max(r(_,b),-2.4)-.3,z:b,sx:A,sy:D,sz:A*.9,seed:_*3+b*5|0||11,color:6713966,shadow:n.shadow,detail:3});[[-11,-53],[11,-54]].forEach(([_,b],A)=>{let D=Math.max(r(_,b),-2.2);pi(n,t,{x:_,y:D-.2,z:b,sx:3.4,sy:2.6,sz:3,seed:_*7+b|0||13,color:6582123,shadow:n.shadow,detail:2});let I=new ie;t.add(I),xh(n,I,{from:[p+(_<0?-2.6:2.6),y+8.2,g+1.5],to:[_,D+3.4,b],sag:1.6,mat:d,radius:.07,thickness:.026,spacing:.2});let z=hn({id:"tower_chain_"+A,label:"塔索",kind:"chain",hp:1,radius:2,center:new P((p+_)/2,y+6,(g+b)/2),group:I,debris:{count:14,size:.46}});z.line={x1:p,z1:g,x2:_,z2:b},i.push(z)}),yp(n,t,{x:18,y:-.8,z:-66.2,w:5.6,h:20.5,dark:"#3e666f",light:"#e2f0ee",opacity:.92}),In(n,t,{x:18,y:.1,z:-65.2,color:12575974,size:9,opacity:.28,map:"glow"});for(let[_,b,A,D]of[[12,-65.6,3.4,2.6],[24,-65.8,3.8,2.9]])pi(n,t,{x:_,y:Math.max(r(_,b),-2.2)-.4,z:b,sx:A,sy:D,sz:A*.9,seed:_*3+b|0||23,color:6253931,shadow:n.shadow,detail:3});let E=Dn.x,S=Dn.z,C=3;tt(t,At(10.6,.7,10.6,[4,4]),a,{x:E,y:C-.36,z:S,recv:!0,cast:n.shadow}),Mh(n,t,{x:E,y:C+.04,z:S,size:8,opacity:.3,spin:.03,pulse:.2,tone:"#cfe4da",tone2:"#7fae9f"});for(let _ of[-5.2,5.2])mh(n,t,{x:_,y:C,z:S+3.8,s:1}),In(n,t,{x:_,y:C+2,z:S+3.8,color:16766626,size:2.6,opacity:.32,map:"glow"});for(let[_,b]of[[-6.6,-24.5],[6.6,-24.5]])tt(t,At(.66,4.8,.66),o,{x:_,y:C+2.4,z:b,cast:n.shadow}),tt(t,At(.88,.28,.88),c,{x:_,y:C+4.9,z:b}),rl(n,t,{x:_,y:C+4.1,z:b+.6,s:.62,color:16763274,hang:.42});Fs(n,t,{x:0,y:C+3.2,z:S,color:16766116,intensity:5,distance:16,flicker:.2,phase:.7});for(let _=0;_<6;_++){let b=-31.5-_*1.7;tt(t,At(3.4-_*.16,.16,1.35),a,{x:0,y:C+.03,z:b,recv:!0})}for(let[_,b]of[[-5.2,-38.6],[5.2,-38.6]]){let A=Rh(n,t,_,h-.02,b,{s:1,color:16763274});i.push(hn({id:"blamp_"+(_<0?"l":"r"),label:"旧灯",kind:"lamp",hp:2,radius:1.4,center:new P(_,h+1.5,b),group:A,debris:{count:12,size:.5}}))}for(let[_,b,A,D]of[[-11.5,-34,.24,14],[11.8,-35,-.22,18]]){let I=r(_,b)-.05,z=new ie;z.position.set(_,I,b),t.add(z),cl(n,z,{x:0,y:0,z:0,ry:A,tilt:.12,h:2.5,w:1.05,seed:D}),i.push(hn({id:"bh_stele_"+(_<0?"l":"r"),label:"旧碑",kind:"stele",hp:2,radius:1.7,center:new P(_,I+1.3,b),group:z,debris:{count:12,size:.5}}))}for(let[_,b,A,D,I]of[[-16,-29,8.4,.22,3],[16.5,-30,8.6,-.22,7],[-20,-37,7.2,.25,11],[21,-38,7.4,-.25,13],[-17,-47,7.8,.15,17],[18,-47,8,-.15,19],[-30,-31,9.2,.3,23],[31,-32,9.4,-.3,29],[-24,-55,6.2,.1,31],[25,-56,6.4,-.1,37],[-34,-45,7.4,.2,41],[35,-46,7.6,-.2,43]])wo(n,t,{x:_,y:Math.max(r(_,b),-1.2)-.12,z:b,h:A,lean:[D,D*.5],seed:I,shadow:n.shadow});for(let[_,b,A,D]of[[-12,-29,2.4,1.5],[12.5,-29,2.6,1.6],[-14,-41,2.8,1.8],[14,-42,3,1.9],[-21,-47,2.6,1.7],[22,-48,2.8,1.8]])pi(n,t,{x:_,y:Math.max(r(_,b),-1.5)-.2,z:b,sx:A,sy:D,sz:A*.9,seed:_*5+b*3|0||17,color:6976881,shadow:n.shadow,detail:2});return zs(n,t,{text:"后山",x:-9.4,y:r(-9.4,-28.5),z:-28.5,ry:.1,h:6.2,w:.9,clothH:2.7,bg:"#2f4b52",bg2:"#203439",fg:"#e8d9b0",seed:3}),zs(n,t,{text:"秘境",x:9.4,y:r(9.4,-28.5),z:-28.5,ry:-.1,h:6.2,w:.9,clothH:2.7,bg:"#2f4b52",bg2:"#203439",fg:"#e8d9b0",seed:6}),{landing:{x:E,y:C,z:S,r:Dn.r},water:w,tower:m}}function I1(n,t){let e={sky:{top:"#162a3a",mid:"#35566a",horizon:"#dcc8a2",bottom:"#5d6e6c",sunDir:[.52,.16,-.66],sunColor:"#ffd8a4",sunGlow:.95,sunPow:10,cloudColor:"#8ea8af",cloudDark:"#3a5560",cloudWarm:"#f2d3aa",cloudAmt:.55,cloudScale:1.35,stars:.2,horizonBand:.38},fog:["#aebfbb",.0055],expo:1.03,hemi:[12572898,3817524,.92],sun:[16769208,2.3],sunOff:[48,42,34],rings:[{radius:280,height:110,y:-58,seed:11,colorTop:"#5f7f86",colorBot:"#2c4652",opacity:.78,renderOrder:-60,peaks:9},{radius:200,height:74,y:-40,seed:23,colorTop:"#45666e",colorBot:"#243c46",opacity:.85,renderOrder:-58,peaks:8},{radius:132,height:48,y:-24,seed:37,colorTop:"#2f4d54",colorBot:"#1b2c32",opacity:.92,renderOrder:-56,peaks:7}],cloud:{y:-8,spread:150,rMin:34,rMax:150,count:22,size:[70,130],color:14214624,opacity:.44,seed:9,plane:{y:-12,size:560,opacity:.5,color:13819866}},mist:[{count:12,x:[-40,40],y:[2.5,7],z:[30,62],size:[24,38],color:"#d9e5e0",opacity:.13,seed:3},{count:10,x:[-46,46],y:[2.5,9],z:[-70,-40],size:[26,42],color:"#cfe2e2",opacity:.16,seed:7},{count:8,x:[-40,40],y:[5,12],z:[-24,16],size:[30,46],color:"#cdd8d2",opacity:.09,seed:11}],motes:{count:100,area:{x:[-48,48],y:[-17,17],z:[-48,48]},center:[0,14,0],color:16770752,size:2.2,opacity:.5,speed:1.2,rise:.6,seed:5}};t.fog=new Ua(new rt(e.fog[0]),e.fog[1]),t.background=new rt(e.sky.bottom||"#000"),dp(n,e.sky);for(let r of e.rings)fp(n,r);pp(n,t,e.cloud);for(let r of e.mist)ll(n,t,r);Ao(n,t,e.motes);let i=new Wa(e.hemi[0],e.hemi[1],e.hemi[2]);t.add(i);let s=new Ya(e.sun[0],e.sun[1]);if(s.position.set(e.sunOff[0],e.sunOff[1],e.sunOff[2]),s.castShadow=!!n.shadow,s.castShadow){s.shadow.mapSize.set(1024,1024);let r=s.shadow.camera;r.left=-52,r.right=52,r.top=52,r.bottom=-52,r.near=1,r.far=190,s.shadow.bias=-8e-4,s.shadow.normalBias=.06}return t.add(s),t.add(s.target),{fog:t.fog,expo:e.expo,hemi:i,sun:s,sunOff:new P(...e.sunOff)}}function wp(n,t,e){if(!n||n.length<2)return null;let i=[],s=!1,r=!1;for(let l of n){let c=l.mesh;if(!(!c.geometry||!c.geometry.attributes.position||!c.geometry.attributes.position.count))try{let d=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();c.updateMatrixWorld(!0);let h=e?new Jt().multiplyMatrices(e,c.matrixWorld):c.matrixWorld;d.applyMatrix4(h),i.push(d),s=s||c.castShadow,r=r||c.receiveShadow}catch{}}if(i.length<2)return null;let o=fi(i),a=new mt(o,n[0].mat);return a.castShadow=s&&!!t.shadow,a.receiveShadow=r,{mesh:a,entries:n}}function D1(n,t,e,i,s){let r=c=>{if(!c.isMesh||c.isInstancedMesh||c.isSkinnedMesh||Array.isArray(c.material))return!1;let d=c.material;return!(!d||d.transparent||d.isShaderMaterial||d.blending!==kn||d.opacity<.98||c.userData&&c.userData.noBatch||!c.geometry||!c.geometry.attributes.position||!c.geometry.attributes.position.count)},o=new Set(s.map(c=>c.group));for(let c of s){let d=c.group;if(!d)continue;d.updateMatrixWorld(!0);let h=new Jt().copy(d.matrixWorld).invert(),u=new Map;d.traverse(p=>{if(!r(p))return;let g=p.material.uuid,y=u.get(g);y||(y=[],u.set(g,y)),y.push({mesh:p,mat:p.material})});for(let p of u.values()){let g=wp(p,t,h);if(g){for(let y of g.entries)y.mesh.parent&&y.mesh.parent.remove(y.mesh);d.add(g.mesh)}}}n.updateMatrixWorld(!0);let a=new Map;for(let c of s){if(!c.group)continue;let d=h=>{h.userData&&(h.userData._yjBreakable=!0)};d(c.group),c.group.traverse(d)}let l=c=>{let d=c;for(;d&&d!==n;){if(d.userData&&d.userData._yjBreakable||o.has(d))return!0;d=d.parent}return!1};n.traverse(c=>{if(!r(c)||c===e||c===i||c.material.vertexColors||l(c))return;let d=c.material.uuid,h=a.get(d);h||(h=[],a.set(d,h)),h.push({mesh:c,mat:c.material})});for(let c of a.values()){let d=wp(c,t,null);if(d){for(let h of d.entries)h.mesh.parent&&h.mesh.parent.remove(h.mesh);n.add(d.mesh)}}}async function Tp({renderer:n,scene:t,camera:e,mobile:i=!1,shadow:s=!0,onStage:r=null,yieldToPaint:o=!0}){let a=t||new Rr,l=performance.now(),c={},d=U=>{let N=performance.now();c[U]=Math.round(N-l)},h=()=>new Promise(U=>{typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>setTimeout(U,0)):setTimeout(U,0)}),u=async(U,N)=>{r&&r({phase:U,status:"start"}),o&&await h();let W=N();return d(U),r&&r({phase:U,status:"done",timings:{...c}}),W},p={scene:a,camera:e,renderer:n,shadow:s,mobile:i,mats:{},anims:[],points:[],sky:null,flash:null},g=await u("terrain",()=>w1(a,s)),y=await u("env",()=>I1(p,a)),m=[],f=[];await u("gate",()=>A1(p,a,g,m)),await u("sword",()=>R1(p,a,g,m,f));let M=await u("backhill",()=>P1(p,a,g,m,f)),v=await u("grass",()=>T1(a,g,s));await u("batch",()=>D1(a,p,g.mesh,M.water,m)),r&&r({phase:"points",status:"start"}),o&&await h();let x=(U,N)=>g.heightAt(U,N),w={gate_arch:{x:0,y:x(0,44)+4.6,z:44.8,color:"#ffe1b0"},gate_steps:{x:-8.2,y:x(-8.2,47)+3.1,z:47,color:"#ffe8c0"},giant_sword:{x:14,y:x(14,-4)+6.4,z:-4.4,color:"#ffd49a"},sword_array:{x:5,y:x(5,-9)+2.5,z:-9,color:"#bcdfe8"},three_gates:{x:0,y:3+4.8,z:-36.6,color:"#c7efe6"},heart_tower:{x:0,y:5,z:-45.6,color:"#ffe0b4"}},E=Vs.map((U,N)=>{let W=w[U.id],F=_h(p,a,{id:U.id,label:U.label,x:W.x,y:W.y,z:W.z,color:W.color,phase:N*.9});return F.text=U.text,F.zone=U.zone,F});d("points"),r&&r({phase:"points",status:"done",timings:{...c}});let S=ki.map((U,N)=>{let W=x(U.spot.x,U.spot.z),F=_h(p,a,{id:U.id,label:U.name,x:U.spot.x,y:W+(U.spot.y||3),z:U.spot.z,color:U.color,phase:N*1.3+.4});return p.points.pop(),F.zone=U.zone,F.duel=U.id,F.duelDef=U,F.groundY=W,F});function C(U,N,W,F){for(let Y of p.anims)Y(N);if(v.uTime.value=N,F&&v.uPlayer.value.copy(F),y.sun){let Y=F?F.x:0,Q=F?F.y:0,ct=F?F.z:0;y.sun.position.set(y.sunOff.x+Y,y.sunOff.y+Q*.35,y.sunOff.z+ct),y.sun.target.position.set(Y,Q,ct),y.sun.target.updateMatrixWorld()}for(let Y of m)if(Y.giant){if(Y.shake>.001){Y.shake=Math.max(0,Y.shake-U*3);let Q=Y.group;Q.position.set(Y.basePos.x+Math.sin(N*47+Y.phase)*.24*Y.shake,Y.basePos.y+Math.sin(N*39+Y.phase)*.1*Y.shake,Y.basePos.z+Math.cos(N*53+Y.phase)*.2*Y.shake),Q.rotation.z=Math.sin(N*41+Y.phase)*.014*Y.shake}else Y.shake===0&&(Y.group.position.x!==Y.basePos.x||Y.group.rotation.z!==0)&&Y._shaken&&(Y.group.position.copy(Y.basePos),Y.group.rotation.z=0,Y.shake=0,Y._shaken=!1);Y.shake>0&&(Y._shaken=!0)}}function _(U,N,W,F){if(U.alive){if(U.giant){U.hp-=N,U.shake=Math.min(1.8,U.shake+.45+N*.12),W.push({type:"shake",b:U,power:N}),U.hp<=0&&!U.cracked&&(U.cracked=!0,W.push({type:"crack",b:U,power:N}));return}U.hp-=N,U.hp<=0?(U.alive=!1,U.group.visible=!1,W.push({type:"break",b:U,power:N})):(U.shake=.6,W.push({type:"hit",b:U,power:N}))}}function b(U,N,W,F,Y,Q={}){let ct=[];for(let Mt of m){if(!Mt.alive||Mt.kind==="chain"&&Q.skipChains)continue;let Lt=F+Mt.radius;if(Mt.line){if(Hi(U,W,Mt.line.x1,Mt.line.z1,Mt.line.x2,Mt.line.z2)>Lt)continue}else{let $=Mt.center.x-U,it=Mt.center.z-W;if($*$+it*it>Lt*Lt)continue;if(!Mt.giant){let yt=Mt.center.y-N;if(Math.abs(yt)>Math.max(9,F+5))continue}}_(Mt,Y,ct,Q)}return ct}function A(U,N,W,F,Y,Q,ct={}){let Mt=[];for(let Lt of m){if(!Lt.alive)continue;let $=Hi(Lt.center.x,Lt.center.z,U,N,W,F);Lt.line&&($=Math.min($,M1(U,N,W,F,Lt.line.x1,Lt.line.z1,Lt.line.x2,Lt.line.z2))),!($>Y+Math.min(Lt.radius,4.5))&&_(Lt,Q,Mt,ct)}return Mt}function D(){g.reset(),v.resetGrass();for(let U of m)U.alive=!0,U.hp=U.maxHp,U.cracked=!1,U.shake=0,U._shaken=!1,U.group.visible=!0,U.group.position.copy(U.basePos),U.group.rotation.z=0}let I={x:0,y:g.heightAt(0,48)+1.5,z:48,yaw:0,pitch:-.06},z={gate:{x:0,y:g.heightAt(0,69)+8.5,z:69,yaw:0,pitch:-.05},sword:{x:14,y:g.heightAt(14,38)+11,z:38,yaw:0,pitch:.06},backhill:{x:0,y:g.heightAt(0,-22)+9.5,z:-22,yaw:0,pitch:.02}};return{scene:a,ctx:p,terrain:g,grass:v,env:y,spawn:I,teleports:z,points:E,duels:S,breakables:m,giantRef:f,landing:M.landing,water:We,waterMesh:M.water,tower:M.tower,timings:c,update:C,damageAt:b,damageLine:A,resetWorld:D}}var Ap=new P(0,1,0),dn=new P,qM=new P,L1=new P,Ch=class{constructor(t,{nodes:e=14,width:i=.2,length:s=3,color:r=11680302,opacity:o=.95,taper:a=.35,phase:l=0}){this.nodes=e,this.width=i,this.seg=s/(e-1),this.taper=a,this.phase=l,this.pts=[],this.prev=[];for(let u=0;u<e;u++)this.pts.push(new P),this.prev.push(new P);this.init=!1;let c=e*2;this.pos=new Float32Array(c*3),this.col=new Float32Array(c*3),this.geo=new Me,this.geo.setAttribute("position",new Zt(this.pos,3).setUsage(xn)),this.geo.setAttribute("color",new Zt(this.col,3).setUsage(xn));let d=[];for(let u=0;u<e-1;u++){let p=u*2,g=p+1,y=p+2,m=p+3;d.push(p,g,y,g,m,y)}this.geo.setIndex(d),this.base=new rt(r);let h=new ve({vertexColors:!0,side:jt,transparent:!0,opacity:o,depthWrite:!1});this.mesh=new mt(this.geo,h),this.mesh.frustumCulled=!1,this.mesh.renderOrder=12,t.add(this.mesh)}reset(t,e){for(let i=0;i<this.nodes;i++)this.pts[i].copy(t).addScaledVector(e,-this.seg*i),this.pts[i].y+=Math.sin(i*.5)*.05,this.prev[i].copy(this.pts[i]);this.init=!0}step(t,e,i,s,r,o){this.init||this.reset(e,i);let a=this.pts,l=this.prev,c=this.nodes,d=Math.pow(.955,t*60),h=t*t,u=-i.x*s*.42,p=-i.z*s*.42;for(let m=1;m<c;m++){let f=a[m],M=l[m],v=f.x,x=f.y,w=f.z,E=(v-M.x)*d,S=(x-M.y)*d,C=(w-M.z)*d,_=r*2.5+m*.55+this.phase,b=o+Math.sin(_)*1.8+u,A=-3.2+Math.sin(_*1.4+1.1)*1.4,D=Math.cos(_*.86)*1.4+p;M.set(v,x,w),f.set(v+E+b*h,x+S+A*h,w+C+D*h)}a[0].copy(e),l[0].copy(e);for(let m=1;m<c;m++){let f=a[m],M=a[m-1];dn.subVectors(f,M);let v=dn.length()||1e-4,x=this.seg/v;f.copy(M).addScaledVector(dn,x)}let g=this.pos,y=this.col;for(let m=0;m<c;m++){let f=a[m],M=a[Math.max(0,m-1)],v=a[Math.min(c-1,m+1)];dn.subVectors(v,M),dn.lengthSq()<1e-8&&dn.set(0,0,-1),dn.cross(Ap),dn.lengthSq()<1e-8&&dn.set(1,0,0),dn.normalize();let x=m/(c-1),w=this.width*.5*(1-(1-this.taper)*x),E=m*6;g[E]=f.x+dn.x*w,g[E+1]=f.y+dn.y*w,g[E+2]=f.z+dn.z*w,g[E+3]=f.x-dn.x*w,g[E+4]=f.y-dn.y*w,g[E+5]=f.z-dn.z*w;let S=1-.62*x;for(let C=0;C<2;C++){let _=E+C*3;y[_]=this.base.r*S,y[_+1]=this.base.g*S,y[_+2]=this.base.b*S}}this.geo.attributes.position.needsUpdate=!0,this.geo.attributes.color.needsUpdate=!0}},ul=class{constructor(t,{max:e=18,color:i=12579583}={}){this.max=e,this.base=new rt(i),this.samples=[],this.pos=new Float32Array(e*2*3),this.col=new Float32Array(e*2*3),this.geo=new Me,this.geo.setAttribute("position",new Zt(this.pos,3).setUsage(xn)),this.geo.setAttribute("color",new Zt(this.col,3).setUsage(xn));let s=[];for(let o=0;o<e-1;o++){let a=o*2,l=a+1,c=a+2,d=a+3;s.push(a,l,c,l,d,c)}this.geo.setIndex(s),this.geo.setDrawRange(0,0);let r=new ve({vertexColors:!0,transparent:!0,opacity:.9,blending:ce,side:jt,depthWrite:!1,toneMapped:!1});this.mesh=new mt(this.geo,r),this.mesh.frustumCulled=!1,this.mesh.renderOrder=14,t.add(this.mesh)}push(t,e,i,s=null){for(this.samples.push({b:t.clone(),t:e.clone(),time:i,c:s?new rt(s):null});this.samples.length>this.max;)this.samples.shift()}update(t,e=1){let i=this.samples;for(;i.length&&t-i[0].time>.3;)i.shift();let s=i.length;if(s<2){this.geo.setDrawRange(0,0);return}for(let r=0;r<s;r++){let o=i[r],a=r/(s-1)*(1-(t-o.time)/.3),l=r*6;this.pos[l]=o.b.x,this.pos[l+1]=o.b.y,this.pos[l+2]=o.b.z,this.pos[l+3]=o.t.x,this.pos[l+4]=o.t.y,this.pos[l+5]=o.t.z;let c=o.c||this.base,d=Math.max(.05,a)*e;for(let h=0;h<2;h++){let u=l+h*3;this.col[u]=c.r*d,this.col[u+1]=c.g*d,this.col[u+2]=c.b*d}}this.geo.setDrawRange(0,(s-1)*6),this.geo.attributes.position.needsUpdate=!0,this.geo.attributes.color.needsUpdate=!0}},hl=class{constructor(t){this.scene=t,this.root=new ie,this.root.rotation.order="YXZ",t.add(this.root),this.body=new ie,this.root.add(this.body);let e=(N,W={})=>new ke({color:N,roughness:.82,metalness:.05,...W}),i=e(2503741,{roughness:.9}),s=e(3821401,{roughness:.88}),r=e(13621458,{roughness:.86}),o=e(14202488,{roughness:.38,metalness:.8,emissive:3811858,emissiveIntensity:.4}),a=e(1448736,{roughness:.8}),l=e(14927008,{roughness:.75}),c=e(1185049,{roughness:.55,metalness:.1}),d=e(11023659,{roughness:.8}),h=(N,W,F,Y,Q,ct)=>{let Mt=new P(...W),Lt=new P(...F),$=new P().subVectors(Lt,Mt),it=$.length(),yt=new be(Q,Y,it,7,1),at=new mt(yt,ct);return at.position.copy(Mt).addScaledVector($,.5),at.quaternion.setFromUnitVectors(Ap,$.normalize()),N.add(at),at},u=(N,W,F,Y,Q,ct,Mt=1)=>{let Lt=new mt(new ze(Q,10,8),ct);return Lt.position.set(W,F,Y),Lt.scale.y=Mt,N.add(Lt),Lt};h(this.body,[0,.04,.02],[0,.74,-.06],.3,.24,i);let p=new mt(new be(.27,.31,.4,10,1,!0),s);p.position.set(0,.5,-.05),this.body.add(p),h(this.body,[.1,.76,-.16],[-.08,.36,-.2],.055,.07,r),h(this.body,[-.09,.76,-.15],[.09,.38,-.2],.045,.055,r);let g=new mt(new be(.3,.32,.14,12),d);g.position.set(0,.14,0),this.body.add(g);let y=new mt(new be(.315,.325,.045,12),o);y.position.set(0,.19,0),this.body.add(y);let m=new be(.31,.62,.82,10,1,!0),f=new mt(m,i);f.material=i.clone(),f.material.side=jt,f.position.set(0,-.28,.06),f.rotation.x=-.16,this.body.add(f);let M=new mt(new be(.29,.5,.62,10,1,!0),r.clone());M.material.side=jt,M.material.transparent=!0,M.material.opacity=.55,M.position.set(0,-.22,.04),M.rotation.x=-.12,this.body.add(M);for(let N=0;N<8;N++){let W=N/8*Math.PI*2,F=Math.cos(W)*.5,Y=Math.sin(W)*.34+.02;if(Y>.12&&Math.abs(F)<.22)continue;let Q=new mt(new Ne(.07,.1,.04),o);Q.position.set(F,-.64,Y+.12),Q.rotation.y=-W,this.body.add(Q)}u(this.body,.36,.72,-.02,.17,s,.9),u(this.body,-.36,.72,-.02,.17,s,.9),h(this.body,[.38,.68,-.04],[.52,.44,-.3],.11,.09,i),h(this.body,[.52,.44,-.3],[.44,.56,-.6],.085,.07,s);let v=new mt(new be(.12,.16,.22,8,1,!0),r.clone());v.material.side=jt,v.position.set(.46,.52,-.52),v.rotation.x=.9,v.rotation.z=.3,this.body.add(v),u(this.body,.42,.57,-.64,.07,l,.9),h(this.body,[-.38,.68,-.04],[-.52,.5,.06],.11,.09,i),h(this.body,[-.52,.5,.06],[-.3,.82,-.26],.085,.065,s);let x=new mt(new be(.1,.15,.24,8,1,!0),r.clone());x.material.side=jt,x.position.set(-.36,.72,-.18),x.rotation.set(-.9,0,-.5),this.body.add(x),u(this.body,-.27,.86,-.29,.065,l,.9),h(this.body,[-.26,.88,-.3],[-.2,1,-.42],.022,.018,l),h(this.body,[-.28,.87,-.3],[-.24,.98,-.44],.022,.018,l),h(this.body,[.17,-.02,.02],[.24,-.36,-.34],.13,.1,a),h(this.body,[.24,-.36,-.34],[.16,-.74,.02],.1,.075,a),h(this.body,[-.17,-.02,.02],[-.2,-.42,-.22],.13,.1,a),h(this.body,[-.2,-.42,-.22],[-.28,-.84,.1],.1,.075,a);let w=new mt(new Ne(.15,.13,.34),a);w.position.set(.16,-.78,.06),w.rotation.x=-.25,this.body.add(w);let E=new mt(new Ne(.15,.13,.34),a);E.position.set(-.28,-.88,.14),E.rotation.x=-.35,this.body.add(E),h(this.body,[.2,-.26,-.18],[.24,-.38,-.33],.105,.095,o),h(this.body,[0,.76,-.05],[0,.92,-.06],.09,.08,l),u(this.body,0,1.04,-.07,.195,l,1.02),u(this.body,0,1.08,.02,.205,c,.98);let S=new mt(new ze(.2,10,8,0,Math.PI*2,0,Math.PI*.55),c);S.position.set(0,1.1,-.03),S.rotation.x=-.12,this.body.add(S),h(this.body,[.16,1.06,-.1],[.2,.82,-.14],.035,.022,c),h(this.body,[-.16,1.06,-.1],[-.2,.84,-.14],.035,.022,c),u(this.body,0,1.26,.06,.095,c,.9),h(this.body,[0,1.26,.12],[.02,1.02,.46],.06,.035,c),h(this.body,[.02,1.02,.46],[.03,.6,.72],.035,.016,c);let C=new mt(new be(.014,.014,.34,6),o);C.position.set(0,1.28,.05),C.rotation.z=Math.PI/2,C.rotation.y=.3,this.body.add(C),this.sword=new ie,this.sword.position.set(.42,.6,-.66),this.sword.rotation.set(.1,.06,.08),this.body.add(this.sword);let _=new ke({color:14675698,roughness:.22,metalness:.85,emissive:8378598,emissiveIntensity:.9}),b=new mt(new Ne(.085,.03,1.52),_);b.position.z=-.92,this.sword.add(b);let A=new mt(new tn(.062,.24,4),_);A.rotation.x=-Math.PI/2,A.rotation.y=Math.PI/4,A.position.z=-1.8,this.sword.add(A);let D=new mt(new Ne(.3,.07,.09),o);D.position.z=-.16,this.sword.add(D);let I=new mt(new be(.038,.044,.32,8),a);I.rotation.x=Math.PI/2,I.position.z=.02,this.sword.add(I);let z=new mt(new ze(.06,8,6),o);z.position.z=.2,this.sword.add(z),this.bladeMat=_,this.ribbons=[{def:{nodes:16,width:.24,length:3.4,color:11023659,phase:.3},anchor:[-.24,.12,.26],rb:null},{def:{nodes:15,width:.2,length:3.2,color:9124400,phase:1.7},anchor:[.06,.08,.28],rb:null},{def:{nodes:14,width:.12,length:2.9,color:15328210,phase:2.8},anchor:[0,1.24,.18],rb:null},{def:{nodes:14,width:.3,length:3.1,color:7314076,phase:4.1},anchor:[-.34,.7,.16],rb:null},{def:{nodes:14,width:.28,length:2.9,color:8826539,phase:5.2},anchor:[.34,.7,.16],rb:null}];for(let N of this.ribbons)N.rb=new Ch(t,N.def);this.wing={open:0,mats:[],root:new ie,arcs:[]},this.wing.root.position.set(0,.82,.24),this.body.add(this.wing.root);let U=()=>new ve({color:9431295,transparent:!0,opacity:0,blending:ce,depthWrite:!1,side:jt,toneMapped:!1});for(let N of[-1,1]){let W=new ie;W.position.set(N*.12,0,0),W.userData.side=N,this.wing.root.add(W);let F=U();this.wing.mats.push(F);let Y=6;for(let yt=0;yt<Y;yt++){let at=yt/(Y-1),Nt=1+1.3*Math.sin(at*Math.PI*.62+.2),Ht=new ue(.15+.11*(1-at),Nt,1,4);Ht.translate(0,Nt/2,0);let Wt=new mt(Ht,F),Re=.42+.92*at;Wt.rotation.set(.62+.22*at,.13*N*(1-at),N*Re),Wt.position.set(N*.04,-.1*at,.02-.05*at),W.add(Wt)}let Q=new ue(.95,1.4,1,2);Q.translate(0,.7,0);let ct=new mt(Q,F);ct.rotation.set(.64,.12*N,N*.72),ct.scale.set(.62,1,1),W.add(ct);let Mt=new mt(new ze(.12,8,6),F);Mt.position.set(N*.08,.05,.02),W.add(Mt);let Lt=new yo({color:11465471,transparent:!0,opacity:0,blending:ce,depthWrite:!1,toneMapped:!1}),$=new Me;$.setAttribute("position",new Zt(new Float32Array(15),3));let it=new ka($,Lt);it.frustumCulled=!1,W.add(it),this.wing.arcs.push({arc:it,arcMat:Lt,side:N}),this.wing[N<0?"left":"right"]=W,W.visible=!1}this.trail=new ul(t,{max:18,color:12579583}),this.trailGold=new ul(t,{max:18,color:16767136}),this._anchor=new P,this._fwd=new P(0,0,-1),this._turn=0,this._arcT=0}swordPoints(){this.root.updateMatrixWorld(!0);let t=new P(0,0,-.25).applyMatrix4(this.sword.matrixWorld),e=new P(0,0,-1.85).applyMatrix4(this.sword.matrixWorld);return{base:t,tip:e}}update(t,e,i){let{pos:s,yaw:r,pitch:o=0,roll:a=0,speed:l=0,sprint:c=!1,trailOn:d=!0,trailColor:h=null,turn:u=0}=i;this.root.position.copy(s),this.root.rotation.set(o*.62,-r,a),this.body.position.y=Math.sin(e*2.2)*.07,this.body.rotation.x=-.04+Math.sin(e*1.7)*.03-Math.min(.28,l*.006),this.body.rotation.z=Math.sin(e*1.9)*.035+u*.22,this.body.rotation.y=Math.sin(e*1.3)*.025,this._turn=u,this.root.updateMatrixWorld(!0);let p=L1.set(Math.sin(r),0,-Math.cos(r)),g=Math.sin(e*.7)*2.4+1.2;for(let x of this.ribbons)this._anchor.set(x.anchor[0],x.anchor[1],x.anchor[2]),this.body.localToWorld(this._anchor),x.rb.step(t,this._anchor,p,l,e,g);let y=c?1:0,m=y>this.wing.open?5.2:3.4;this.wing.open+=(y-this.wing.open)*Math.min(1,t*m*1.6);let f=this.wing.open,M=f>.02;for(let x of[this.wing.left,this.wing.right]){if(!x)continue;x.visible=M;let w=x.userData.side,E=.32+.72*f;x.scale.set(E,E,E),x.rotation.z=w*(-.55*(1-f)),x.rotation.x=.35*(1-f)}for(let x of this.wing.mats)x.opacity=.55*f;this._arcT+=t;let v=this._arcT>.055;v&&(this._arcT=0);for(let x of this.wing.arcs)if(x.arc.visible=f>.15,x.arcMat.opacity=.85*f,v&&f>.15){let w=x.arc.geometry.attributes.position.array;for(let E=0;E<5;E++){let S=E/4;w[E*3]=x.side*(.2+S*2.2)+(Math.random()-.5)*.35*(E?1:0),w[E*3+1]=.1+S*1.6+(Math.random()-.5)*.32*(E?1:0),w[E*3+2]=-.1-S*.8+(Math.random()-.5)*.3*(E?1:0)}x.arc.geometry.attributes.position.needsUpdate=!0}if(this.bladeMat.emissiveIntensity=.8+.5*(c?1:0)+.25*Math.sin(e*3.1),d){let{base:x,tip:w}=this.swordPoints(),E=h==="gold"?this.trailGold:this.trail,S=h==="gold"?this.trail:this.trailGold;E.push(x,w,e),S.update(e,.35)}else this.trail.update(e,.5),this.trailGold.update(e,.5)}};var Ph="lingxu.settings.v1";var Rp="lingxu:audio-settings",fs=Object.freeze({sound:!0,bgm:!0,volume:70,musicVolume:100,sfxVolume:100}),Cp="lingxu.audio.v1",Ih=Object.freeze({volume:60,muted:!1});function U1(){let n={};try{let t=JSON.parse(localStorage.getItem(Cp)||"{}");t&&typeof t=="object"&&!Array.isArray(t)&&(n=t)}catch{}return{volume:Gs(n.volume??Ih.volume,Ih.volume),muted:n.muted===!0}}function Gs(n,t){let e=Number(n);return Number.isFinite(e)?Math.max(0,Math.min(100,e)):t}function N1(){let n={};try{let t=JSON.parse(localStorage.getItem(Ph)||"{}");t&&typeof t=="object"&&(n=t)}catch{}return{...n,sound:n.sound!==!1,bgm:n.bgm!==!1,volume:Gs(n.volume??fs.volume,fs.volume),musicVolume:Gs(n.musicVolume??fs.musicVolume,fs.musicVolume),sfxVolume:Gs(n.sfxVolume??fs.sfxVolume,fs.sfxVolume)}}function Dh(n=N1(),t=U1()){let e=t.muted?0:n.sound?Gs(n.volume,fs.volume)/100:0;return{master:e,music:n.bgm?e*Gs(n.musicVolume,fs.musicVolume)/100:0,sfx:e*Gs(t.volume,Ih.volume)/100}}function Pp(n){if(typeof window>"u")return()=>{};let t=e=>{(!e||e.key===Ph||e.key===Cp||e.key==null)&&n()};return window.addEventListener(Rp,n),window.addEventListener("storage",t),()=>{window.removeEventListener(Rp,n),window.removeEventListener("storage",t)}}function Nh(n,t,e){let i=document.createElement("canvas");i.width=n,i.height=t,e(i.getContext("2d"),n,t);let s=new Bn(i);return s.colorSpace=Ue,s}var Gn={};function Ip(){return Gn.glow||(Gn.glow=Nh(64,64,(n,t,e)=>{let i=n.createRadialGradient(t/2,e/2,0,t/2,e/2,t/2);i.addColorStop(0,"rgba(255,255,255,1)"),i.addColorStop(.35,"rgba(255,255,255,0.55)"),i.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=i,n.fillRect(0,0,t,e)})),Gn.glow}function z1(){return Gn.ring||(Gn.ring=Nh(256,256,(n,t,e)=>{n.clearRect(0,0,t,e);let i=n.createRadialGradient(t/2,e/2,t*.28,t/2,e/2,t*.5);i.addColorStop(0,"rgba(255,255,255,0)"),i.addColorStop(.72,"rgba(255,255,255,0.12)"),i.addColorStop(.86,"rgba(255,255,255,0.95)"),i.addColorStop(.93,"rgba(255,255,255,0.35)"),i.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=i,n.fillRect(0,0,t,e)})),Gn.ring}function F1(){return Gn.streak||(Gn.streak=Nh(32,128,(n,t,e)=>{let i=n.createLinearGradient(0,0,0,e);i.addColorStop(0,"rgba(255,255,255,0)"),i.addColorStop(.25,"rgba(255,255,255,0.9)"),i.addColorStop(.7,"rgba(255,255,255,0.55)"),i.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=i,n.fillRect(0,0,t,e);let s=n.createLinearGradient(0,0,t,0);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(.5,"rgba(0,0,0,1)"),s.addColorStop(1,"rgba(0,0,0,0)"),n.globalCompositeOperation="destination-in",n.fillStyle=s,n.fillRect(0,0,t,e)})),Gn.streak}var Dp=new Jt,Lp=new gn,Up=new yn,Np=new P,zp=new P,Lh=new P,Uh=new P,dl=new P,O1=new P(0,0,1),fl=class{constructor(t){this.scene=t,this.time=0,this.maxP=900,this.parts=[];let e=new Me;this.pPos=new Float32Array(this.maxP*3),this.pCol=new Float32Array(this.maxP*3),this.pSize=new Float32Array(this.maxP),this.pAlpha=new Float32Array(this.maxP),e.setAttribute("position",new Zt(this.pPos,3).setUsage(xn)),e.setAttribute("aColor",new Zt(this.pCol,3).setUsage(xn)),e.setAttribute("aSize",new Zt(this.pSize,1).setUsage(xn)),e.setAttribute("aAlpha",new Zt(this.pAlpha,1).setUsage(xn)),e.setDrawRange(0,0);let i=new nn({uniforms:{},vertexShader:`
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
        }`,transparent:!0,depthWrite:!1,depthTest:!0,blending:ce});this.points=new Ps(e,i),this.points.frustumCulled=!1,this.points.renderOrder=30,t.add(this.points),this.maxDust=420,this.dusts=[];let s=new Me;this.dPos=new Float32Array(this.maxDust*3),this.dCol=new Float32Array(this.maxDust*3),this.dSize=new Float32Array(this.maxDust),this.dAlpha=new Float32Array(this.maxDust),s.setAttribute("position",new Zt(this.dPos,3).setUsage(xn)),s.setAttribute("aColor",new Zt(this.dCol,3).setUsage(xn)),s.setAttribute("aSize",new Zt(this.dSize,1).setUsage(xn)),s.setAttribute("aAlpha",new Zt(this.dAlpha,1).setUsage(xn)),s.setDrawRange(0,0);let r=new nn({uniforms:{uTex:{value:Ip()}},vertexShader:`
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
        }`,transparent:!0,depthWrite:!1,depthTest:!0,blending:kn});this.dustPoints=new Ps(s,r),this.dustPoints.frustumCulled=!1,this.dustPoints.renderOrder=29,t.add(this.dustPoints),this.maxD=96,this.debris=[];let o=new Ne(1,1,1),a=new ke({color:8226431,roughness:.96,metalness:.02,flatShading:!0});this.dMesh=new ls(o,a,this.maxD),this.dMesh.instanceMatrix.setUsage(xn),this.dMesh.frustumCulled=!1,this.dMesh.castShadow=!1,this.dMesh.count=0,t.add(this.dMesh),this.rings=[];let l=new ue(1,1);for(let u=0;u<10;u++){let p=new ve({map:z1(),color:16770744,transparent:!0,opacity:0,blending:ce,depthWrite:!1,side:jt,toneMapped:!1}),g=new mt(l,p);g.rotation.x=-Math.PI/2,g.visible=!1,g.renderOrder=26,t.add(g),this.rings.push({mesh:g,mat:p,t:0,dur:.5,r0:1,r1:8,alpha:.8})}this.flashes=[];for(let u=0;u<12;u++){let p=new En({map:Ip(),color:16773324,transparent:!0,opacity:0,blending:ce,depthWrite:!1,toneMapped:!1}),g=new Pn(p);g.visible=!1,g.renderOrder=28,t.add(g),this.flashes.push({sp:g,t:0,dur:.3,size:6,alpha:.9})}this.beams=[];let c=new ue(1,1);for(let u=0;u<26;u++){let p=new ve({map:F1(),color:14677759,transparent:!0,opacity:0,blending:ce,depthWrite:!1,side:jt,toneMapped:!1}),g=new mt(c,p);g.visible=!1,g.renderOrder=27,t.add(g),this.beams.push({mesh:g,mat:p,t:0,dur:.4,alpha:.9,w:.6,h:18})}this.lines=[];let d=new Ne(1,1,1);for(let u=0;u<8;u++){let p=new ve({color:14677759,transparent:!0,opacity:0,blending:ce,depthWrite:!1,toneMapped:!1}),g=new mt(d,p);g.visible=!1,g.renderOrder=27,t.add(g),this.lines.push({mesh:g,mat:p,t:0,dur:.32,alpha:.95,w:.3,h:.3})}this.rainSwords=[];let h=new tn(.16,2.6,4);h.rotateX(Math.PI);for(let u=0;u<16;u++){let p=new ve({color:14677247,transparent:!0,opacity:0,blending:ce,depthWrite:!1,toneMapped:!1}),g=new mt(h,p);g.visible=!1,g.renderOrder=27,t.add(g),this.rainSwords.push({mesh:g,mat:p,t:0,dur:.4,alpha:.9})}}emit(t,e,i,s,r,o,a={}){if(this.parts.length>=this.maxP)return;let{life:l=.8,size:c=6,color:d=[1,1,1],alpha:h=1,grav:u=-7,drag:p=1.2}=a;this.parts.push({x:t,y:e,z:i,vx:s,vy:r,vz:o,t:0,life:l,size:c,color:d,alpha:h,grav:u,drag:p})}burst(t,e,i,s={}){let{count:r=22,speed:o=9,up:a=3,spread:l=1,size:c=5,color:d=[1,.82,.55],life:h=.75,grav:u=-8,drag:p=1.6,alpha:g=1,dir:y=null}=s;for(let m=0;m<r;m++){let f=Math.random()*Math.PI*2,M=Math.sqrt(Math.random()),v=o*(.35+Math.random()*.9),x=Math.cos(f)*M*v*l,w=Math.sin(f)*M*v*l,E=a*(.3+Math.random())+(Math.random()-.3)*3;y&&(x+=y.x*v,E+=y.y*v*.6,w+=y.z*v),this.emit(t+(Math.random()-.5)*.6,e+Math.random()*.7,i+(Math.random()-.5)*.6,x,E,w,{life:h*(.6+Math.random()*.8),size:c*(.6+Math.random()*.9),color:d,alpha:g*(.55+Math.random()*.45),grav:u,drag:p})}}dustAt(t,e,i,s={}){let{count:r=12,spread:o=2.2,size:a=14,color:l=[.65,.61,.54],life:c=1.6,rise:d=1.4,alpha:h=.75}=s;for(let u=0;u<r;u++){this.dusts.length>=this.maxDust&&this.dusts.shift();let p=Math.random()*Math.PI*2,g=Math.random()*o;this.dusts.push({x:t+Math.cos(p)*g,y:e+.3+Math.random()*.8,z:i+Math.sin(p)*g,vx:Math.cos(p)*(.5+Math.random())*1.6,vy:(.4+Math.random())*d*.7,vz:Math.sin(p)*(.5+Math.random())*1.6,t:0,life:c*(.6+Math.random()*.7),size:a*(.55+Math.random()*.8),color:l,alpha:h*(.55+Math.random()*.45)})}}debrisAt(t,e,i,s={}){let{count:r=10,speed:o=8,size:a=.5,up:l=7,dir:c=null}=s;for(let d=0;d<r;d++){this.debris.length>=this.maxD&&this.debris.shift();let h=Math.random()*Math.PI*2,u=Math.sqrt(Math.random()),p=Math.cos(h)*u*o,g=Math.sin(h)*u*o,y=l*(.5+Math.random()*.9);c&&(p+=c.x*o*1.2,y+=c.y*o*.5,g+=c.z*o*1.2),this.debris.push({x:t+(Math.random()-.5)*2.2,y:e+.4+Math.random()*.8,z:i+(Math.random()-.5)*2.2,vx:p,vy:y,vz:g,rx:Math.random()*6,ry:Math.random()*6,rz:Math.random()*6,ax:(Math.random()-.5)*9,ay:(Math.random()-.5)*9,az:(Math.random()-.5)*9,sx:a*(.5+Math.random()),sy:a*(.35+Math.random()*.7),sz:a*(.5+Math.random()),t:0,life:1.2+Math.random()*1})}}ring(t,e,i,s={}){let{r0:r=1,r1:o=9,dur:a=.55,alpha:l=.85,color:c=16769712}=s;for(let d of this.rings)if(!d.mesh.visible)return d.mesh.position.set(t,e,i),d.mesh.scale.setScalar(r*2),d.mat.color.set(c),d.t=0,d.dur=a,d.r0=r,d.r1=o,d.alpha=l,d.mesh.visible=!0,!0;return!1}flash(t,e,i,s={}){let{size:r=7,dur:o=.28,alpha:a=.9,color:l=16773324}=s;for(let c of this.flashes)if(!c.sp.visible)return c.sp.position.set(t,e,i),c.sp.material.color.set(l),c.sp.scale.setScalar(r),c.t=0,c.dur=o,c.size=r,c.alpha=a,c.sp.visible=!0,!0;return!1}beam(t,e,i,s,r={}){let{w:o=.55,dur:a=.35,alpha:l=.85,color:c=14677759}=r;for(let d of this.beams)if(!d.mesh.visible)return d.mesh.position.set(t,(e+i)/2,s),d.mat.color.set(c),d.w=o,d.h=Math.abs(i-e),d.t=0,d.dur=a,d.alpha=l,d.mesh.visible=!0,!0;return!1}line(t,e,i={}){let{w:s=.35,h:r=.35,dur:o=.32,alpha:a=.95,color:l=14677759}=i;for(let c of this.lines){if(c.mesh.visible)continue;Lh.copy(t),Uh.copy(e),c.mesh.position.addVectors(Lh,Uh).multiplyScalar(.5),dl.subVectors(Uh,Lh);let d=Math.max(.01,dl.length());return dl.normalize(),c.mesh.quaternion.setFromUnitVectors(O1,dl),c.mesh.scale.set(s,r,d),c.mat.color.set(l),c.t=0,c.dur=o,c.alpha=a,c.w=s,c.h=r,c.mesh.visible=!0,!0}return!1}rainSword(t,e,i,s={}){let{dur:r=.4,alpha:o=.9,color:a=14677247,tilt:l=0}=s;for(let c of this.rainSwords)if(!c.mesh.visible)return c.mesh.position.set(t,e,i),c.mesh.rotation.set(Math.PI,0,l),c.mesh.scale.setScalar(1),c.mat.color.set(a),c.t=0,c.dur=r,c.alpha=o,c.mesh.visible=!0,!0;return!1}update(t,e){this.time+=t;let i=this.parts,s=0;for(let h=0;h<i.length;h++){let u=i[h];if(u.t+=t,u.t>=u.life)continue;u.vy+=u.grav*t;let p=Math.exp(-u.drag*t);u.vx*=p,u.vz*=p,u.x+=u.vx*t,u.y+=u.vy*t,u.z+=u.vz*t;let g=u.t/u.life,y=u.alpha*(1-g*g)*(g<.12?g/.12:1);this.pPos[s*3]=u.x,this.pPos[s*3+1]=u.y,this.pPos[s*3+2]=u.z,this.pCol[s*3]=u.color[0],this.pCol[s*3+1]=u.color[1],this.pCol[s*3+2]=u.color[2],this.pSize[s]=u.size*(.6+.6*(1-g)),this.pAlpha[s]=y,i[s]=u,s++}i.length=s;let r=this.points.geometry;r.setDrawRange(0,s),r.attributes.position.needsUpdate=!0,r.attributes.aColor.needsUpdate=!0,r.attributes.aSize.needsUpdate=!0,r.attributes.aAlpha.needsUpdate=!0;let o=this.dusts,a=0;for(let h=0;h<o.length;h++){let u=o[h];if(u.t+=t,u.t>=u.life)continue;let p=Math.exp(-1.4*t);u.vx*=p,u.vz*=p,u.x+=u.vx*t,u.y+=u.vy*t,u.z+=u.vz*t;let g=u.t/u.life,y=u.alpha*Math.sin(Math.min(1,g)*Math.PI)*(g<.15?g/.15:1);this.dPos[a*3]=u.x,this.dPos[a*3+1]=u.y,this.dPos[a*3+2]=u.z,this.dCol[a*3]=u.color[0],this.dCol[a*3+1]=u.color[1],this.dCol[a*3+2]=u.color[2],this.dSize[a]=u.size*(.7+1.1*g),this.dAlpha[a]=y,o[a]=u,a++}o.length=a;let l=this.dustPoints.geometry;l.setDrawRange(0,a),l.attributes.position.needsUpdate=!0,l.attributes.aColor.needsUpdate=!0,l.attributes.aSize.needsUpdate=!0,l.attributes.aAlpha.needsUpdate=!0;let c=this.debris;for(let h=c.length-1;h>=0;h--){let u=c[h];u.t+=t,u.vy-=22*t,u.x+=u.vx*t,u.y+=u.vy*t,u.z+=u.vz*t,u.rx+=u.ax*t,u.ry+=u.ay*t,u.rz+=u.az*t,u.t>u.life&&c.splice(h,1)}let d=0;for(let h=0;h<c.length;h++){let u=c[h],p=Math.min(1,(u.life-u.t)/.35);Up.set(u.rx,u.ry,u.rz),Lp.setFromEuler(Up),Np.set(u.sx*p,u.sy*p,u.sz*p),zp.set(u.x,Math.max(-20,u.y),u.z),Dp.compose(zp,Lp,Np),this.dMesh.setMatrixAt(d,Dp),d++}this.dMesh.count=d,this.dMesh.instanceMatrix.needsUpdate=!0;for(let h of this.rings){if(!h.mesh.visible)continue;h.t+=t;let u=Math.min(1,h.t/h.dur),p=1-(1-u)*(1-u),g=h.r0+(h.r1-h.r0)*p;h.mesh.scale.setScalar(g*2),h.mat.opacity=h.alpha*(1-u)*(1-u),u>=1&&(h.mesh.visible=!1)}for(let h of this.flashes){if(!h.sp.visible)continue;h.t+=t;let u=Math.min(1,h.t/h.dur);h.sp.material.opacity=h.alpha*(1-u)*(1-u),h.sp.scale.setScalar(h.size*(.7+.7*u)),u>=1&&(h.sp.visible=!1)}for(let h of this.beams){if(!h.mesh.visible)continue;h.t+=t;let u=Math.min(1,h.t/h.dur),p=.75+.5*u;h.mesh.scale.set(h.w*p,h.h,1),h.mat.opacity=h.alpha*(1-u)*(1-u),e&&h.mesh.quaternion.copy(e.quaternion),u>=1&&(h.mesh.visible=!1)}for(let h of this.lines){if(!h.mesh.visible)continue;h.t+=t;let u=Math.min(1,h.t/h.dur),p=1-u;h.mat.opacity=h.alpha*p*p,h.mesh.scale.x=h.w*(.5+.8*p),h.mesh.scale.y=h.h*(.5+.8*p),u>=1&&(h.mesh.visible=!1)}for(let h of this.rainSwords){if(!h.mesh.visible)continue;h.t+=t;let u=Math.min(1,h.t/h.dur);h.mat.opacity=h.alpha*(1-u)*(1-u),h.mesh.position.y-=t*34,u>=1&&(h.mesh.visible=!1)}}},Fp={yj_nine:"./assets/voice/sfx/sfx-yj-nine.ogg",yj_slash:"./assets/voice/sfx/sfx-yj-slash.ogg",yj_rain:"./assets/voice/sfx/sfx-yj-rain.ogg",yj_seal:"./assets/voice/sfx/sfx-yj-seal.ogg",yj_allsword:"./assets/voice/sfx/sfx-yj-allsword.ogg",yj_break:"./assets/voice/sfx/sfx-yj-break.ogg",yj_pickup:"./assets/voice/sfx/sfx-yj-pickup.ogg",yj_insight:"./assets/voice/sfx/sfx-yj-insight.ogg"},pl=class{constructor(){this.ac=null,this.on=!0,this.master=null,this.noiseBuf=null,this._unsub=null,this.buffers=new Map,this.loading=new Set,this.failed=new Set,this.last=null}_applyGain(){this.master&&(this.master.gain.value=this.on?.5*Dh().sfx:0)}enable(){if(this.on)try{if(this.ac){this.ac.state==="suspended"&&this.ac.resume&&this.ac.resume(),this._applyGain();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ac=new t,this.master=this.ac.createGain(),this.master.gain.value=.5*Dh().sfx,this.master.connect(this.ac.destination),this._unsub=Pp(()=>this._applyGain());let e=Math.floor(this.ac.sampleRate*1.2),i=this.ac.createBuffer(1,e,this.ac.sampleRate),s=i.getChannelData(0);for(let r=0;r<e;r++)s[r]=Math.random()*2-1;this.noiseBuf=i;for(let r of Object.keys(Fp))this._loadFile(r)}catch{}}_loadFile(t){let e=Fp[t];if(!(!this.ac||!e||this.buffers.has(t)||this.loading.has(t)||this.failed.has(t))){if(typeof fetch!="function"){this.failed.add(t);return}this.loading.add(t),fetch(e,{cache:"force-cache"}).then(i=>{if(!i.ok)throw new Error("http "+i.status);return i.arrayBuffer()}).then(i=>new Promise((s,r)=>{try{let o=this.ac.decodeAudioData(i,s,r);o&&o.then&&o.then(s,r)}catch(o){r(o)}})).then(i=>{this.buffers.set(t,i)}).catch(()=>{this.failed.add(t)}).finally(()=>{this.loading.delete(t)})}}_playFile(t){let e=this.buffers.get(t);if(!e)return this._loadFile(t),!1;try{let i=this.ac.currentTime,s=this.ac.createBufferSource();s.buffer=e;let r=this.ac.createGain();return r.gain.value=1,s.connect(r).connect(this.master),s.start(i),s.stop(i+e.duration+.02),this.last=t,!0}catch{return!1}}debugState(){return{on:this.on,context:this.ac?this.ac.state:"none",loaded:[...this.buffers.keys()],failed:[...this.failed],loading:[...this.loading],last:this.last}}toggle(){return this.on=!this.on,this._applyGain(),this.on&&this.enable(),this.on}_noise({dur:t=.3,type:e="bandpass",f0:i=800,f1:s=300,q:r=.9,gain:o=.3,delay:a=0}){try{let l=this.ac;if(!l||!this.on||!this.noiseBuf)return;let c=l.currentTime+a,d=l.createBufferSource();d.buffer=this.noiseBuf,d.loop=!0;let h=l.createBiquadFilter();h.type=e,h.Q.value=r,h.frequency.setValueAtTime(i,c),h.frequency.exponentialRampToValueAtTime(Math.max(30,s),c+t);let u=l.createGain();u.gain.setValueAtTime(1e-4,c),u.gain.exponentialRampToValueAtTime(o,c+Math.min(.04,t*.2)),u.gain.exponentialRampToValueAtTime(1e-4,c+t),d.connect(h).connect(u).connect(this.master),d.start(c),d.stop(c+t+.05)}catch{}}_tone({freq:t=440,freq2:e=null,dur:i=.25,type:s="sine",gain:r=.2,delay:o=0}){try{let a=this.ac;if(!a||!this.on)return;let l=a.currentTime+o,c=a.createOscillator();c.type=s,c.frequency.setValueAtTime(t,l),e&&c.frequency.exponentialRampToValueAtTime(Math.max(30,e),l+i);let d=a.createGain();d.gain.setValueAtTime(1e-4,l),d.gain.exponentialRampToValueAtTime(r,l+.012),d.gain.exponentialRampToValueAtTime(1e-4,l+i),c.connect(d).connect(this.master),c.start(l),c.stop(l+i+.05)}catch{}}skill(t){let e="yj_"+t;this._playFile(e)||(this.last="fallback:"+e,t==="nine"?this.slash():t==="slash"?this.slash():t==="rain"?this.rain():t==="seal"?this.seal():t==="allsword"&&this.thunder())}breakObj(t=!1){this._playFile("yj_break")||(this.last="fallback:yj_break",this.boom(t?1.1:.35))}pickup(){this._playFile("yj_pickup")||(this.last="fallback:yj_pickup",this.collect())}insight(){this._playFile("yj_insight")||(this.last="fallback:yj_insight",this.chime())}slash(){this._noise({dur:.22,type:"bandpass",f0:2600,f1:500,q:1.6,gain:.26}),this._tone({freq:1800,freq2:900,dur:.12,type:"triangle",gain:.08})}whoosh(){this._noise({dur:.34,type:"bandpass",f0:500,f1:1800,q:.8,gain:.22})}clink(){this._tone({freq:2400,freq2:1500,dur:.18,type:"triangle",gain:.16}),this._noise({dur:.1,type:"highpass",f0:3200,f1:4200,q:.5,gain:.12})}boom(t=1){this._noise({dur:.55+.3*t,type:"lowpass",f0:320+200*t,f1:60,q:.6,gain:.42+.15*t}),this._tone({freq:120,freq2:34,dur:.55+.2*t,type:"sine",gain:.32+.1*t}),this._noise({dur:.2,type:"bandpass",f0:1800,f1:700,q:.7,gain:.2})}thunder(){this._noise({dur:1.1,type:"lowpass",f0:900,f1:80,q:.8,gain:.36,delay:.04}),this._tone({freq:70,freq2:30,dur:.9,type:"sine",gain:.3,delay:.02}),this._noise({dur:.18,type:"highpass",f0:2400,f1:1800,q:.5,gain:.2})}splash(){this._noise({dur:.5,type:"bandpass",f0:900,f1:240,q:.7,gain:.3}),this._noise({dur:.22,type:"highpass",f0:2200,f1:1500,q:.5,gain:.16})}dash(){this._noise({dur:.4,type:"bandpass",f0:380,f1:2400,q:.9,gain:.26})}seal(){this._tone({freq:320,freq2:180,dur:.6,type:"sine",gain:.22}),this._noise({dur:.5,type:"lowpass",f0:700,f1:120,q:.7,gain:.3})}chime(){this._tone({freq:880,dur:.9,type:"sine",gain:.12}),this._tone({freq:1320,dur:.8,type:"sine",gain:.07,delay:.06})}collect(){this.chime(),this._tone({freq:660,dur:.7,type:"triangle",gain:.09,delay:.04}),this._tone({freq:1760,dur:.5,type:"sine",gain:.05,delay:.12})}rain(){for(let t=0;t<4;t++)this._noise({dur:.12,type:"highpass",f0:2600+t*300,f1:1400,q:.6,gain:.14,delay:.04+t*.13}),this._tone({freq:1900+t*220,freq2:1100,dur:.09,type:"triangle",gain:.06,delay:.05+t*.13})}land(){this._tone({freq:196,freq2:98,dur:1.2,type:"sine",gain:.16}),this._tone({freq:293.66,dur:1.4,type:"sine",gain:.08,delay:.08}),this._noise({dur:.8,type:"lowpass",f0:500,f1:90,q:.5,gain:.16})}};var zh=["top","mid","horizon","bottom","sunColor","cloudColor","cloudDark","cloudWarm","cloudAmt","cloudScale","sunGlow","sunPow","stars","horizonBand"],Fh={top:"uTop",mid:"uMid",horizon:"uHorizon",bottom:"uBottom",sunColor:"uSunColor",cloudColor:"uCloudColor",cloudDark:"uCloudDark",cloudWarm:"uCloudWarm",cloudAmt:"uCloudAmt",cloudScale:"uCloudScale",sunGlow:"uSunGlow",sunPow:"uSunPow",stars:"uStars",horizonBand:"uHorizonBand"},ps=[{id:"gate",index:1,zone:"gate",kicker:"机位 01 / 03 · 山门",title:"山门 · 云阶",sub:"石阶自云里下来，人自石阶上进去。",camera:{pos:[1,4.6,57.5],target:[-.4,7.5,41.6],fov:48},portrait:{pos:[1.6,5,68],target:[-.3,7.7,41.6],fov:60},lightFocus:[0,7,41.5],env:{exposure:1.16,fogColor:"#c7d4cc",fogDensity:.0044,background:"#5f716c",sunColor:"#ffd2a0",sunIntensity:2.75,sunOff:[52,40,36],hemiSky:"#d6e6e8",hemiGround:"#4a4334",hemiIntensity:1.02,sky:{top:"#102a3b",mid:"#355c6c",horizon:"#f0cfa0",bottom:"#5f716c",sunDir:[.56,.15,-.62],sunColor:"#ffd49a",sunGlow:1.15,sunPow:10,cloudColor:"#a7c0c2",cloudDark:"#3f5a63",cloudWarm:"#ffd3a0",cloudAmt:.58,cloudScale:1.25,stars:.12,horizonBand:.46}},mist:[{count:8,x:[-10,10],y:[.6,3.4],z:[39,54],size:[16,30],color:"#e6d7b8",opacity:.1,seed:31}],motes:[{count:84,center:[0,6,42],area:{x:[-13,13],y:[-5,10],z:[-10,10]},color:16767392,size:.2,opacity:.85,speed:.35,rise:.12,seed:41}]},{id:"sword",index:2,zone:"sword",kicker:"机位 02 / 03 · 剑冢",title:"剑冢 · 万剑",sub:"千百柄剑插在土里，都在等一个能拔它们的人。",camera:{pos:[6.5,8.5,30],target:[14,23,-14],fov:55},portrait:{pos:[8,10.5,33],target:[14,24,-14],fov:60},lightFocus:[14,10,-14],env:{exposure:1.06,fogColor:"#9db7bd",fogDensity:.0062,background:"#3e5158",sunColor:"#d6e8ef",sunIntensity:2,sunOff:[40,44,-30],hemiSky:"#c2dce6",hemiGround:"#2c3a40",hemiIntensity:1.05,sky:{top:"#0b1e2e",mid:"#284658",horizon:"#d8b58a",bottom:"#3e5158",sunDir:[.42,.2,-.68],sunColor:"#ffd2a0",sunGlow:.78,sunPow:11,cloudColor:"#7f99a2",cloudDark:"#2a3f4a",cloudWarm:"#e6c39a",cloudAmt:.62,cloudScale:1.3,stars:.3,horizonBand:.4}},mist:[{count:10,x:[-12,12],y:[.6,4.2],z:[-22,2],size:[20,34],color:"#bfd6dc",opacity:.11,seed:57}],motes:[{count:90,center:[14,16,-14],area:{x:[-18,18],y:[-12,20],z:[-16,14]},color:12576498,size:.22,opacity:.8,speed:.45,rise:.2,seed:67},{count:34,center:[14,3,-13],area:{x:[-10,10],y:[-1,4],z:[-8,8]},color:16761466,size:.24,opacity:.8,speed:.4,rise:.18,seed:71}]},{id:"backhill",index:3,zone:"backhill",kicker:"机位 03 / 03 · 后山",title:"后山 · 三界门",sub:"三界门径并立在山坳里，风从三道门里各走各的。",camera:{pos:[2.5,8,-20.5],target:[-.3,5.8,-45],fov:52},portrait:{pos:[2.2,8.6,-15.5],target:[-.2,6.6,-45],fov:77},lightFocus:[0,6,-42],env:{exposure:1.08,fogColor:"#8ea9ac",fogDensity:.0072,background:"#22383d",sunColor:"#bcd6e0",sunIntensity:1.8,sunOff:[-34,34,18],hemiSky:"#8fc0cc",hemiGround:"#24343a",hemiIntensity:1.12,sky:{top:"#071824",mid:"#1d3d4a",horizon:"#c79b6c",bottom:"#22383d",sunDir:[-.45,.16,-.62],sunColor:"#ffd0a0",sunGlow:.9,sunPow:10,cloudColor:"#6d8f98",cloudDark:"#1f333b",cloudWarm:"#e8b98a",cloudAmt:.55,cloudScale:1.3,stars:.45,horizonBand:.34}},mist:[{count:10,x:[-18,18],y:[-1.5,4],z:[-66,-40],size:[22,38],color:"#b8d8dc",opacity:.14,seed:81},{count:6,x:[-12,12],y:[2,5],z:[-43,-30],size:[16,28],color:"#cfe2de",opacity:.09,seed:83}],motes:[{count:52,center:[0,5,-41],area:{x:[-14,14],y:[-4,7],z:[-8,4]},color:10479836,size:.2,opacity:.8,speed:.4,rise:.16,seed:87},{count:42,center:[0,12,-56],area:{x:[-10,10],y:[-6,12],z:[-10,6]},color:16763274,size:.22,opacity:.85,speed:.4,rise:.18,seed:89}]}];function Vi(n){return ps.find(t=>t.id===n)||null}function k1({world:n,renderer:t,scene:e}){let i=n.ctx&&n.ctx.sky?n.ctx.sky.u:null,s={};if(i){for(let r of zh){let o=i[Fh[r]];o&&(o.value&&o.value.isColor?s[r]=o.value.clone():s[r]=o.value)}s.sunDir=i.uSunDir?i.uSunDir.value.clone():null}return{exposure:t.toneMappingExposure,fogColor:e.fog?e.fog.color.clone():new rt("#000000"),fogDensity:e.fog?e.fog.density:0,background:e.background&&e.background.isColor?e.background.clone():new rt("#000000"),sunColor:n.env.sun.color.clone(),sunIntensity:n.env.sun.intensity,sunOff:n.env.sunOff.clone(),hemiSky:n.env.hemi.color.clone(),hemiGround:n.env.hemi.groundColor.clone(),hemiIntensity:n.env.hemi.intensity,sky:s}}function B1(n,{world:t,renderer:e,scene:i}){e.toneMappingExposure=n.exposure,i.fog&&(i.fog.color.copy(n.fogColor),i.fog.density=n.fogDensity),i.background&&i.background.isColor&&i.background.copy(n.background),t.env.sun.color.copy(n.sunColor),t.env.sun.intensity=n.sunIntensity,t.env.sunOff.copy(n.sunOff),t.env.hemi.color.copy(n.hemiSky),t.env.hemi.groundColor.copy(n.hemiGround),t.env.hemi.intensity=n.hemiIntensity;let s=t.ctx&&t.ctx.sky?t.ctx.sky.u:null;if(s){for(let r of zh){let o=s[Fh[r]];!o||n.sky[r]===void 0||(o.value&&o.value.isColor?o.value.copy(n.sky[r]):o.value=n.sky[r])}s.uSunDir&&n.sky.sunDir&&s.uSunDir.value.copy(n.sky.sunDir)}}function H1(n,t){let e={};for(let i of ps){let s=new ie;s.name=`yj-shot-fx-${i.id}`,s.visible=!1,t.add(s);for(let r of i.mist||[])ll(n.ctx,s,r);for(let r of i.motes||[])Ao(n.ctx,s,r);e[i.id]=s}return e}function Oh(n){let{world:t,renderer:e,scene:i}=n,s=k1(n),r=H1(t,i);function o(c){let d=Vi(c);if(!d)return!1;let h=d.env;e.toneMappingExposure=h.exposure,i.fog&&(i.fog.color.set(h.fogColor),i.fog.density=h.fogDensity),i.background&&i.background.isColor&&i.background.set(h.background),t.env.sun.color.set(h.sunColor),t.env.sun.intensity=h.sunIntensity,t.env.sunOff.set(h.sunOff[0],h.sunOff[1],h.sunOff[2]),t.env.hemi.color.set(h.hemiSky),t.env.hemi.groundColor.set(h.hemiGround),t.env.hemi.intensity=h.hemiIntensity;let u=t.ctx&&t.ctx.sky?t.ctx.sky.u:null;if(u){for(let p of zh){let g=u[Fh[p]];!g||h.sky[p]===void 0||(g.value&&g.value.isColor?g.value.set(h.sky[p]):g.value=h.sky[p])}u.uSunDir&&h.sky.sunDir&&u.uSunDir.value.set(h.sky.sunDir[0],h.sky.sunDir[1],h.sky.sunDir[2]).normalize()}for(let p of Object.keys(r))r[p].visible=p===c;return!0}function a(){B1(s,n);for(let c of Object.keys(r))r[c].visible=!1}function l(c,d){if(!c||!t.env||!t.env.sun)return;let h=c.lightFocus||c.camera.target;t.env.sun.position.set(t.env.sunOff.x+h[0],t.env.sunOff.y+h[1]*.35,t.env.sunOff.z+h[2]),t.env.sun.target.position.set(h[0],h[1],h[2]),t.env.sun.target.updateMatrixWorld()}return{base:s,groups:r,apply:o,restore:a,setFocus:l}}var Bh="lingxu.yujian.v1",Op=[{id:"gate_arch",label:"山门牌坊",zone:"gate"},{id:"gate_steps",label:"石阶云海",zone:"gate"},{id:"giant_sword",label:"剑冢巨剑",zone:"sword"},{id:"sword_array",label:"剑阵石台",zone:"sword"},{id:"three_gates",label:"三界门",zone:"backhill"},{id:"heart_tower",label:"心渊塔",zone:"backhill"}],kp=ki.map(n=>({id:n.insightId,label:n.insightLabel,zone:n.zone,lingshi:n.lingshi})),eb=Object.fromEntries([...Op,...kp].map(n=>[n.id,n.label]));var kh=new Set(["__proto__","constructor","prototype"]),Or=n=>!!n&&typeof n=="object"&&!Array.isArray(n);function Bp(){try{return globalThis.localStorage||null}catch{return null}}function Ws(n){let t={v:1,seen:{},cgShown:!1,routes:[],best:{},landing:null,claimed:"",claimedSeen:{},duelSeen:{},trips:0};if(!Or(n))return t;if(Or(n.seen))for(let[e,i]of Object.entries(n.seen))!kh.has(e)&&i&&(t.seen[e]=!0);if(Or(n.duelSeen))for(let[e,i]of Object.entries(n.duelSeen))!kh.has(e)&&i&&(t.duelSeen[e]=!0);if(t.cgShown=!!n.cgShown,Array.isArray(n.routes)&&(t.routes=[...new Set(n.routes.filter(e=>typeof e=="string"&&e))].slice(0,8)),Or(n.best)&&(t.best={...n.best}),Or(n.landing)&&(t.landing={id:String(n.landing.id||""),at:Math.max(0,Number(n.landing.at)||0),seen:Array.isArray(n.landing.seen)?n.landing.seen.filter(e=>typeof e=="string"):[],routes:Array.isArray(n.landing.routes)?n.landing.routes.filter(e=>typeof e=="string"):[],broken:Math.max(0,Math.round(Number(n.landing.broken)||0)),duel:Array.isArray(n.landing.duel)?n.landing.duel.filter(e=>typeof e=="string"):[]}),t.claimed=typeof n.claimed=="string"?n.claimed:"",Or(n.claimedSeen))for(let[e,i]of Object.entries(n.claimedSeen))!kh.has(e)&&i&&(t.claimedSeen[e]=!0);return t.trips=Math.max(0,Math.round(Number(n.trips)||0)),t}function Hp(n=Bp()){if(!n||typeof n.getItem!="function")return Ws(null);try{return Ws(JSON.parse(n.getItem(Bh)||"null"))}catch{return Ws(null)}}function Vp(n,t=Bp()){if(!t||typeof t.setItem!="function")return!1;try{return t.setItem(Bh,JSON.stringify(Ws(n))),!0}catch{return!1}}function V1(n){let t=Ws(n);return Op.filter(e=>t.seen[e.id]).map(e=>e.id)}function G1(n){let t=Ws(n);return kp.filter(e=>t.duelSeen[e.id]).map(e=>e.id)}function Gp(n,t={}){let e=Ws(n),i=Math.max(0,Number(t.now)||Date.now()),s=String(t.id||`yj-${i.toString(36)}-${Math.floor(Math.random()*1e6).toString(36)}`);return e.landing={id:s,at:i,seen:V1(e),routes:(Array.isArray(t.routes)?t.routes:e.routes).filter(r=>typeof r=="string").slice(0,8),broken:Math.max(0,Math.round(Number(t.broken)||0)),duel:G1(e)},e.trips=(e.trips||0)+1,e.cgShown=!0,e}function Hh(n){let t=String(n||"").trim();if(!/(^|\/)scenes\.html(?:[?#]|$)/.test(t))return"./scenes.html?scene=map&yujian=return";let e=t.indexOf("#"),i=e>=0?t.slice(e):"",s=e>=0?t.slice(0,e):t,r=s.indexOf("?"),o=r>=0?s.slice(0,r):s,a=r>=0?s.slice(r+1):"",l=new URLSearchParams(a);return l.set("yujian","return"),!l.get("scene")&&!l.get("panel")&&l.set("scene","map"),`${o}?${l.toString()}${i}`}var Wp=performance.now();var Et=n=>document.getElementById(n),_n=(n,t,e)=>n<t?t:n>e?e:n,mi=n=>String(n??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),f0={nine:{key:"1",name:"九剑",cd:0,cost:0,gain:8},slash:{key:"2",name:"斩空诀",cd:1.5,cost:0},rain:{key:"3",name:"七十二剑",cd:6,cost:0},seal:{key:"4",name:"翻天印",cd:7,cost:0},allsword:{key:"5",name:"万剑归一",cd:10,cost:100}},Uo=["nine","slash","rain","seal","allsword"],Bt=Hp();function wn(){try{Bt.best={...Bt.best,seen:Object.keys(Bt.seen).filter(n=>Bt.seen[n]).length,broken:oi.broken,lastZone:Ot.zone},Vp(Bt)}catch{}}var si=new URLSearchParams(location.search),wl=Et("stage"),p0=(()=>{try{return window.matchMedia("(pointer: coarse)").matches}catch{return!1}})(),vl=window.innerWidth<=760||p0,Y1=!si.has("noshadow"),Ee,ri,Ut,Dt,Rt,gs,gt,Io=!1,K1=!1,_l=0,Vh=ld(),Gh={terrain:"铺开山门地形",env:"点亮云海天光",gate:"立起山门牌坊",sword:"铸就剑冢万剑",backhill:"推开三界门",grass:"铺开山间草木",batch:"合拢山石画幅",points:"点亮六处见闻"},Ml=null;async function $1(){let n=Ur(),t=Et("loading"),e=n.lite||!!t?.classList.contains("lite"),i=uh({root:t,lite:e,bar:Et("ld-bar"),pct:Et("ld-pct"),phaseEl:Et("ld-phase"),tipEl:Et("ld-tip")});if(Ml=i,i.register("module","载入御剑云游卷册",1),i.complete("module"),!e){i.register("keyart","展开御剑云游主视觉",1);let s=Et("ld-img"),r=()=>i.complete("keyart");!s||s.complete?r():(s.addEventListener("load",r,{once:!0}),s.addEventListener("error",r,{once:!0}))}i.register("renderer","唤醒御剑灵台",1);for(let s of Object.keys(Gh))i.register(`world:${s}`,Gh[s],1);i.register("first-frame","落下第一帧云海",1);try{Ee=new La({canvas:wl,antialias:!vl&&!Vh.lowQ,alpha:!1,powerPreference:"high-performance"}),Ee.outputColorSpace=Ue,Ee.toneMapping=Zu,Ee.toneMappingExposure=1.03,Io=Y1&&!vl&&!Vh.lowQ,Ee.shadowMap.enabled=Io,Ee.shadowMap.type=Ku,Ee.shadowMap.autoUpdate=!1,Ee.shadowMap.needsUpdate=!0,Ee.setPixelRatio(Math.min(window.devicePixelRatio||1,Vh.lowQ?.7:1.5)),Ee.setSize(window.innerWidth,window.innerHeight,!1),i.complete("renderer"),ri=new Rr,Ut=new un(60,window.innerWidth/Math.max(1,window.innerHeight),.1,520),Ut.rotation.order="YXZ",ri.add(Ut),Dt=await Tp({renderer:Ee,scene:ri,camera:Ut,mobile:vl,shadow:Io,onStage:({phase:s,status:r})=>{if(!Gh[s])return;let o=`world:${s}`;r==="start"?i.start(o):i.complete(o)}}),Ee.toneMappingExposure=Dt.env.expo*1.1,Rt=new fl(ri),gs=new hl(ri),gt=new pl,K1=!0,EM()}catch(s){console.error("[yujian] 初始化失败",s);let r=Et("loading");r&&(r.classList.add("error"),r.classList.remove("done"),r.innerHTML=`<div class="ld-error-msg">御剑云游无法呈现：${mi(s&&s.message||s)}</div><div class="ld-links"><a href="./scenes.html?scene=map">回舆图</a><a href="./index.html">回标题</a></div>`),i&&(i.state.error=String(s&&s.message||s),window.__lxLoading=i.state)}}var V={pos:new P(0,4,48),yaw:0,pitch:-.06,roll:0,speed:0,vy:0,sprint:!1,energy:100,turn:0,firstPerson:!1},xi={nine:0,slash:0,rain:0,seal:0,allsword:0},oi={broken:0,craters:0},Kh=null,gi=0,Po=0,Xp=60,$h=60;var Zh=0,Ro=0,Wh=0,Tl=60,qp=new P(9999,0,0),Xe="gate",Al=!1,Un=!1,qr=null,Gr=!1,ys=null,Z1=null,et={active:!1,state:null,def:null,finished:!1,firstWin:!1,note:"",noteUntil:0,viewSig:""},Yp=0,Kp=0,vn=0,Yi=!1;var ii=null,he=null,Yr=!1,Js=0,Ln=!1,m0=0,bl=1,Jh=60,Ys=0,g0=0,y0=60,J1=720,x0=new P,v0=new P,Xh=new P,qh=new P,It={active:!1,phase:"",t:0,from:new P,to:new P,navigated:!1},Xs=new P,Wi=new P,Je=new Set,rn={fwd:!1,left:!1,right:!1,up:!1,down:!1,sprint:!1},kr=[],Wr=[],Ot={ready:!1,zone:"gate",pos:[0,0,0],yaw:0,pitch:0,speed:0,energy:100,sprinting:!1,firstPerson:!1,cooldowns:{...xi},destroyed:0,broken:0,breakablesTotal:0,breakablesAlive:0,seen:{},seenCount:0,cgShown:!!Bt.cgShown,cgPhase:"",fps:60,loadMs:0,buildMs:0,landingDist:0,journalOpen:!1,paused:!1,shadow:Io,lastImpact:null,duelActive:!1,duelId:"",duelRound:0,duelHits:0,duelOutcome:null,duelWins:[],shot:"",shotAuto:!1,shotClean:!1},j1=Et("loading"),$p=Et("zone-pill"),Zp=Et("hud-seen"),Jp=Et("hud-broken"),jp=Et("hud-fps"),Qp=Et("energy-fill"),Q1=Et("energy-num"),Ks=Et("prompt"),ml=Et("toast"),Yh=Et("card"),tM=Et("card-title"),eM=Et("card-text"),jh=Et("journal"),t0=Et("j-list"),nM=Et("j-prog"),Dl=Et("cg"),od=Et("cg-fade"),iM=Et("cg-img"),ub=Et("skillbar"),e0=Et("audio-txt"),Ze=Et("duel"),n0=Et("duel-zone"),gl=Et("duel-round"),i0=Et("duel-name"),s0=Et("duel-foe"),r0=Et("duel-ring"),yl=Et("duel-cue"),xl=Et("duel-line"),qs=Et("duel-pips"),Br=Et("duel-keys"),Hr=Et("duel-result"),o0=Et("duel-res-title"),a0=Et("duel-res-text"),l0=Et("duel-res-reward"),Vr=Et("duel-actions"),Qh=Et("duel-retry"),sM=Et("duel-exit"),El=Et("shot-ui"),td={};function rM(){let n=Et("skills");if(n){n.innerHTML=Uo.map(t=>{let e=f0[t];return`<button class="sk" type="button" data-skill="${t}" aria-label="${e.name}"><span class="sk-key">${e.key}</span><span class="sk-name">${e.name}</span><span class="sk-cd" aria-hidden="true"></span></button>`}).join(""),td={};for(let t of n.querySelectorAll(".sk"))td[t.dataset.skill]=t,t.addEventListener("click",e=>{e.preventDefault(),!et.active&&(gt&&gt.enable(),Xi(t.dataset.skill))})}}function ad(n){return wh.find(t=>t.id===n)||wh[0]}function Wn(n=!1){let t=Vs.reduce((s,r)=>s+(Bt.seen[r.id]?1:0),0);(n||Zp.textContent!==`${t}/6`)&&(Zp.textContent=`${t}/6`),(n||Jp.textContent!==String(oi.broken))&&(Jp.textContent=String(oi.broken));let e=ad(Xe);$p.textContent=`${e.ch} · ${e.name}`,$p.dataset.zone=Xe;let i=`${_n(V.energy,0,100).toFixed(0)}%`;Qp.style.width=i,Q1.textContent=String(Math.round(V.energy)),Qp.classList.toggle("full",V.energy>=99.5);for(let s of Uo){let r=td[s];if(!r)continue;let o=xi[s]||0,a=o>.05?(o>=1,o.toFixed(1)):"",l=r.querySelector(".sk-cd");l&&l.textContent!==a&&(l.textContent=a),r.classList.toggle("cooling",o>.05),r.classList.toggle("need",s==="allsword"&&V.energy<99.5)}jp&&(jp.textContent=Zh?`${Math.round(Zh)} fps`:"-- fps"),jh.classList.toggle("show",Un),Ot.journalOpen=Un,Ot.paused=Al}function Ll(){if(!t0)return;let n=Vs.reduce((s,r)=>s+(Bt.seen[r.id]?1:0),0),t=ki.reduce((s,r)=>s+(Bt.duelSeen&&Bt.duelSeen[r.insightId]?1:0),0);nM.textContent=`已得 ${n} / ${Vs.length} · 斗法 ${t} / ${ki.length}`;let e=Vs.map(s=>{let r=!!Bt.seen[s.id];return`<div class="j-item ${r?"got":""}">
      <div class="j-mark">${r?"见":"隐"}</div>
      <div class="j-body"><div class="j-label">${mi(s.label)}</div><div class="j-text">${r?mi(s.text):"尚在云山之中，未曾见到。"}</div></div>
    </div>`}).join(""),i=ki.map(s=>{let r=!!(Bt.duelSeen&&Bt.duelSeen[s.insightId]);return`<div class="j-item j-duel ${r?"got":""}">
      <div class="j-mark">${r?"胜":"剑"}</div>
      <div class="j-body"><div class="j-label">${mi(s.insightLabel)} · ${mi(s.name)}</div><div class="j-text">${r?mi(s.insightText):`在${mi(ad(s.zone).name)}寻见${mi(s.name)}，三剑全中可得此录。`}</div></div>
    </div>`}).join("");t0.innerHTML=`${e}<div class="j-sub">斗法见闻 · 三区各一</div>${i}`}function Zs(n=null){return Un=n===null?!Un:!!n,Un&&(Ll(),gt&&gt.enable(),gt&&gt.insight()),Wn(!0),Un}function Ul(n,t=1600){ml&&(ml.textContent=n,ml.classList.add("show"),clearTimeout(Kp),Kp=setTimeout(()=>ml.classList.remove("show"),t))}function _0(n,t){Yh&&(tM.textContent=n,eM.textContent=t,Yh.classList.add("show"),clearTimeout(Yp),Yp=setTimeout(()=>Yh.classList.remove("show"),2800))}function yi(n,t,e="E"){if(Z1=t||null,!n){Ks.classList.remove("show"),Ks.textContent="";return}let i=String(e).length>1?" wide":"";Ks.innerHTML=`<span class="p-key${i}">${mi(e)}</span><span>${mi(n)}</span>`,Ks.classList.add("show")}function ld(){let n={};try{n=JSON.parse(localStorage.getItem("lingxu.settings.v1")||"{}")||{}}catch{}let t=!1;try{t=typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{}let e=!!(n.reduceMotion||t||si.get("reduce")==="1"),i=n.quality==="low"||si.get("low")==="1";return{reduceMotion:e,lowQ:i,reduced:e||i}}function Rl(){return Dt&&Dt.duels?Dt.duels:[]}function M0(n){return Rl().find(t=>t.duel===n)||null}function Lo(n){return ki.find(t=>t.id===n||t.zone===n||t.insightId===n)||null}function No(n=!1){if(!Ze)return;if(!et.active||!et.state||!et.def){Ze.classList.contains("show")&&Ze.classList.remove("show","prep","window","result","win","lose","hit","reduced");return}let t=et.state,e=et.def,i=Eh(t),s=!!(t.reduceMotion||t.lowQ),r=!!(et.note&&performance.now()<et.noteUntil),o=[i.phase,i.round,i.hits,i.misses,i.outcome,s,et.firstWin,i.attempts,r].join("|"),a=n||o!==et.viewSig;if(et.viewSig=o,Ze.classList.add("show"),Ze.classList.toggle("reduced",s),Ze.classList.toggle("prep",i.phase==="prep"),Ze.classList.toggle("window",i.phase==="window"),Ze.classList.toggle("result",i.phase==="result"),Ze.classList.toggle("win",i.outcome==="win"),Ze.classList.toggle("lose",i.outcome==="lose"),Ze.classList.toggle("hit",t.hitFlash>.02),Ze.dataset.phase=i.phase,Ze.dataset.zone=e.zone,Ze.dataset.reduced=s?"1":"0",r0&&r0.style.setProperty("--p",(i.phase==="prep"?i.progress:1).toFixed(3)),!a)return;let l=ad(e.zone);if(n0&&(n0.textContent=`${l.ch} · ${l.name}`),i0&&(i0.textContent=e.name),s0&&(s0.textContent=`对 · ${e.foe}`),qs&&(!qs.children.length||n)&&(qs.innerHTML=Array.from({length:3},(c,d)=>`<span class="duel-pip" data-i="${d}"></span>`).join("")),i.phase==="result"?(gl&&(gl.textContent=i.outcome==="win"?"胜":"未中"),yl&&(yl.textContent=i.outcome==="win"?"三剑全中":`三剑中 ${i.hits} 剑`),xl&&(xl.textContent=i.outcome==="win"?e.insightText:`${e.foe}退开一线。${e.lines.miss}`),Br&&(Br.hidden=!0),Hr&&(Hr.hidden=!1),Vr&&(Vr.hidden=!1),o0&&(o0.textContent=i.outcome==="win"?et.firstWin?"胜 · 斗法见闻已录":"胜 · 再战已无新赏":"未中 · 可再战"),a0&&(a0.textContent=i.outcome==="win"?e.insightText:`这一场三剑只中 ${i.hits} 剑。${e.foe}不追，原地等你再出剑。`),l0&&(l0.textContent=i.outcome==="win"?et.firstWin?`见闻「${e.insightLabel}」+1 · 灵石 +${e.lingshi}`:`见闻「${e.insightLabel}」已在册 · 本次不计新赏`:"未损见闻、未扣灵石 · 可原地重试"),Qh&&(Qh.textContent=i.outcome==="win"?"再战（不计新赏）":"再战一场")):(gl&&(gl.textContent=`第 ${i.round} / ${3} 剑`),yl&&(yl.textContent=i.inWindow?"破绽 · 出剑！":"凝势 · 看准破绽"),xl&&(xl.textContent=i.inWindow?"按 空格 / 左键 · 命中这一剑":r?et.note:e.lines.prep),Br&&(Br.hidden=!1),Hr&&(Hr.hidden=!0),Vr&&(Vr.hidden=!0)),qs)for(let c of qs.querySelectorAll(".duel-pip")){let d=Number(c.dataset.i);c.classList.toggle("hit",!!t.hitRounds[d]),c.classList.toggle("miss",t.roundResults[d]==="miss"),c.classList.toggle("current",i.phase!=="result"&&d===t.round)}}function Nl(n,t=!1){if(!n||!Yi||It.active||Un||et.active&&!t)return!1;if(et.active&&t)return zl();let e=ld();et.active=!0,et.def=n,et.state=bh(n,{reduceMotion:e.reduceMotion,lowQ:e.lowQ}),et.finished=!1,et.firstWin=!1,et.note="",et.noteUntil=0,et.viewSig="",Je.clear();for(let i of Object.keys(rn))rn[i]=!1;return document.querySelectorAll("#touch-pad .on").forEach(i=>i.classList.remove("on")),Se.active=!1,Se.id=-1,qr=null,ys=null,Gr=!1,yi(null),document.body.classList.add("duel-on"),qs&&(qs.innerHTML=Array.from({length:3},(i,s)=>`<span class="duel-pip" data-i="${s}"></span>`).join("")),Hr&&(Hr.hidden=!0),Vr&&(Vr.hidden=!0),Br&&(Br.hidden=!1),No(!0),gt&&gt.enable(),gt&&gt.chime(),Sn(),!0}function zl(){return!et.active||!et.state||!et.def?!1:(et.state=Ep(et.state),et.finished=!1,et.firstWin=!1,et.note="",et.noteUntil=0,et.viewSig="",Ze&&Ze.classList.remove("win","lose","hit"),No(!0),gt&&gt.enable(),gt&&gt.seal(),Sn(),!0)}function Kr(n=!0){if(!et.active)return!1;let t=et.def,e=et.finished&&et.state&&et.state.outcome==="win";return et.active=!1,et.state=null,et.def=null,et.finished=!1,et.firstWin=!1,et.note="",et.viewSig="",document.body.classList.remove("duel-on"),Ze&&Ze.classList.remove("show","prep","window","result","win","lose","hit","reduced"),e&&t&&n&&_0(t.insightLabel,t.insightText),Pl(),Wn(!0),Sn(),!0}function oM(){let n=et.state,t=et.def;if(!n||!t)return;et.finished=!0;let e=!!(n.reduceMotion||n.lowQ);if(n.outcome==="win"){let i=!(Bt.duelSeen&&Bt.duelSeen[t.insightId]);if(et.firstWin=i,Bt.duelSeen||(Bt.duelSeen={}),i&&(Bt.duelSeen[t.insightId]=!0),wn(),gt&&gt.enable(),gt&&(i?gt.pickup():gt.chime()),!e&&Dt){let s=M0(t.id);if(s){let r=Dt.terrain.heightAt(s.pos.x,s.pos.z);Rt.ring(s.pos.x,r+.25,s.pos.z,{r0:1,r1:11,dur:.7,alpha:.75,color:16769704}),Rt.flash(s.pos.x,r+2.4,s.pos.z,{size:12,dur:.3,alpha:.65,color:16773328}),Rt.burst(s.pos.x,r+1.6,s.pos.z,{count:18,speed:10,up:8,size:3.6,color:[1,.87,.6],life:.8})}}Ll(),Wn(!0)}else gt&&gt.enable(),gt&&gt.boom(.25);No(!0),Sn()}function b0(n){if(!et.active||!et.state)return;let t=et.state.done;bp(et.state,n*1e3),!t&&et.state.done&&!et.finished&&oM(),No(!1)}function cd(){if(!et.active||!et.state||!et.def)return!1;let n=et.state,t=et.def;if(n.phase==="result")return n.outcome==="lose"?zl():Kr();gt&&gt.enable();let e=Mp(n),i=!!(n.reduceMotion||n.lowQ);if(e.ok){if(gt&&(i?gt.clink():gt.slash()),et.note="",!i&&Dt){let s=M0(t.id);if(s){let r=Dt.terrain.heightAt(s.pos.x,s.pos.z);Rt.ring(s.pos.x,r+.2,s.pos.z,{r0:.5,r1:4.6,dur:.36,alpha:.7,color:t.color}),Rt.flash(s.pos.x,s.pos.y-.5,s.pos.z,{size:6,dur:.2,alpha:.7,color:16773588}),Rt.burst(s.pos.x,s.pos.y-.4,s.pos.z,{count:7,speed:7,up:5,size:3.2,color:[1,.88,.68],life:.45}),vn=Math.max(vn,.22)}}}else gt&&gt.clink(),et.note=t.lines.miss,et.noteUntil=performance.now()+900;return No(!0),Sn(),e.ok}function Cl(n){V.pos.set(n.x,n.y,n.z),V.yaw=n.yaw||0,V.pitch=n.pitch==null?-.06:n.pitch,V.speed=0,V.vy=0,V.roll=0,V.turn=0}function ed(n,t){let e=V.pos,i=Math.cos(V.pitch),s=Math.sin(V.pitch),r=Math.sin(V.yaw),o=-Math.cos(V.yaw),a=new P(r*i,s,o*i),l=new P(e.x,e.y+1.35,e.z);if(V.firstPerson)n.set(e.x+r*.35,e.y+1.42,e.z+o*.35),t.copy(n).add(a);else{let d=Math.cos(V.yaw),h=Math.sin(V.yaw);n.set(l.x-a.x*8+d*1.7,l.y-a.y*8+1.15,l.z-a.z*8+h*1.7);let u=Dt.terrain.heightAt(n.x,n.z)+1.4;n.y<u&&(n.y=u),t.set(l.x+a.x*5+d*.35,l.y+a.y*5,l.z+a.z*5+h*.35)}}function $s(){ed(Xs,Wi),Ut.position.copy(Xs),Ut.lookAt(Wi),Ut.updateMatrixWorld()}function E0(n){return(window.innerWidth<=760||window.innerHeight>window.innerWidth*1.15)&&n.portrait?n.portrait:n.camera}function nd(n){if(!El||(El.querySelectorAll("[data-shot]").length&&El.querySelectorAll("[data-shot]").forEach(s=>{let r=!!n&&s.dataset.shot===n.id;s.classList.toggle("on",r),s.setAttribute("aria-pressed",r?"true":"false")}),!n))return;let t=Et("shot-kicker"),e=Et("shot-title"),i=Et("shot-sub");t&&(t.textContent=n.kicker),e&&(e.textContent=n.title),i&&(i.textContent=n.sub)}function S0(n=2300){clearTimeout(Js),Js=setTimeout(()=>{he&&Yr&&fn()},n)}function qi(n,t={}){if(!Dt||!Ee)return!1;let e=Vi(n);if(!e||It.active&&!t.force)return!1;if(Un&&Zs(!1),he===n&&!t.force)return nd(e),!0;let i=performance.now();return x0.copy(Ut.position),v0.copy(Wi),Jh=Ut.fov,he=n,m0=i,bl=t.instant?1:0,Yr=!!t.auto,Ln=t.clean!=null?!!t.clean:si.get("ui")==="0"||si.get("clean")==="1",Ys=0,Je.clear(),Se.active=!1,Se.id=-1,ii||(ii=Oh({world:Dt,renderer:Ee,scene:ri})),ii&&ii.apply(n),document.body.dataset.shot=n,document.body.classList.add("shot-on"),document.body.classList.toggle("shot-clean",Ln),nd(e),yi(null),clearTimeout(Js),Js=0,Yr&&!t.hold&&S0(t.duration||2300),Ee.shadowMap&&(Ee.shadowMap.needsUpdate=!0),t.instant&&(ii&&ii.setFocus(e,0),Il(0)),Sn(),!0}function fn(n={}){if(!he)return!1;clearTimeout(Js),Js=0;let t=performance.now(),e=Ut.fov;return he=null,Yr=!1,Ln=!1,ii&&ii.restore(),document.body.classList.remove("shot-on","shot-clean"),delete document.body.dataset.shot,nd(null),n.instant?(Ut.fov=y0,Ut.updateProjectionMatrix(),Ys=0):(Ys=e,g0=t),Ee&&Ee.shadowMap&&(Ee.shadowMap.needsUpdate=!0),Sn(),!0}function c0(n){if(!he)return!1;let t=Math.max(0,ps.findIndex(i=>i.id===he)),e=ps[(t+n+ps.length)%ps.length];return qi(e.id,{force:!0,instant:!1,clean:Ln})}function w0(){if(he)return fn();let n=Vi(Xe)?Xe:"gate";return qi(n,{instant:!1})}function Fl(){return Dt?Dt.points:[]}function ud(n){return!n||Bt.seen[n.id]?!1:(Bt.seen[n.id]=!0,n.root.visible=!1,wn(),gt&&gt.pickup(),_0(n.label,n.text||""),Wn(!0),yi(null),!0)}function hd(n=!1){if(It.active||!Yi||!n&&It.phase)return;he&&fn({instant:!0}),It.active=!0,It.phase="dive",It.t=0,It.navigated=!1;let t=Dn.x,e=Dn.z-4.5;It.from.copy(V.pos),It.to.set(t,3.6,e),It.from.distanceTo(It.to)>70&&It.from.set(t,24,e+26),V.yaw=0,V.pitch=-.5,V.speed=0,V.vy=0,Un=!1,yi(null),gt&&gt.enable(),gt&&gt.land(),Bt.routes.includes("backhill")||Bt.routes.push("backhill"),Bt=Gp(Bt,{routes:Bt.routes,broken:oi.broken}),wn(),Ot.cgShown=!0}function id(){let n="";try{n=sessionStorage.getItem("lingxu.yujian.return")||""}catch{}if(n&&/(^|\/)scenes\.html(?:[?#]|$)/.test(n))return Hh(n);let t=si.get("from")||"";return t==="scenes"||t==="realm"||t==="more"?Hh("./scenes.html?scene=map"):"./scenes.html?scene=map&yujian=return"}function u0(){It.navigated||(It.navigated=!0,wn(),window.location.href="./shijing.html?from=yujian")}function xs(){It.navigated||(It.navigated=!0,wn(),window.location.href=id())}function T0(n){if(It.active){if(It.t+=n,It.phase==="dive"){let t=Math.min(1,It.t/.8),e=t*t*(3-2*t);V.pos.lerpVectors(It.from,It.to,e),V.pitch=-.5-.35*e,V.yaw=0,t>=1&&(It.phase="fade",It.t=0,od.classList.add("show"),Ot.cgPhase="fade");return}if(It.phase==="fade"){It.t>=.4&&(It.phase="show",It.t=0,Bt.cgShown=!0,wn(),Dl.classList.add("show"),aM(),Ot.cgPhase="show",Ot.cgShown=!0,gt&&gt.land());return}It.phase==="show"&&It.t>=6&&xs()}}function aM(){let n=document.querySelector(".cg-kicker");n&&(n.textContent="灵墟 · 后山")}var Gi=new P;function lM(){Ut.getWorldDirection(Gi);let n=Ut.position.x,t=Ut.position.y,e=Ut.position.z,i=null,s=2.5;for(let r=0;r<110;r++){let o=s+1.2,a=n+Gi.x*o,l=t+Gi.y*o,c=e+Gi.z*o;if(l<=Dt.terrain.heightAt(a,c)){let d=s,h=o;for(let y=0;y<6;y++){let m=(d+h)/2,f=n+Gi.x*m,M=t+Gi.y*m,v=e+Gi.z*m;M<=Dt.terrain.heightAt(f,v)?h=m:d=m}let u=(d+h)/2,p=_n(n+Gi.x*u,-vi+4,vi-4),g=_n(e+Gi.z*u,-_i+4,_i-4);i=new P(p,Dt.terrain.heightAt(p,g),g);break}if(o>110||l<-25)break;s=o}if(!i){let r=A0(V.pos.x+Math.sin(V.yaw)*22,V.pos.z-Math.cos(V.yaw)*22);i=new P(r.x,Dt.terrain.heightAt(r.x,r.z),r.z)}return i}var vi=160,_i=100;function A0(n,t){return{x:_n(n,-vi+5,vi-5),z:_n(t,-_i+5,_i-5)}}function R0(n,t){return((n-We.x)/We.rx)**2+((t-We.z)/We.rz)**2>=1||Dt.terrain.heightAt(n,t)>We.y+.15?null:We.y}function Do(n,t,e,i){if(!(!n||!n.length)){for(let s of n){let r=s.b,o=r.center,a=Dt.terrain.heightAt(o.x,o.z);s.type==="break"?(Rt.debrisAt(o.x,Math.max(o.y-.4,a+.3),o.z,{count:r.debris&&r.debris.count||12,speed:9,size:r.debris&&r.debris.size||.5,up:8}),Rt.dustAt(o.x,a,o.z,{count:10,size:14,spread:2.4}),Rt.ring(o.x,a+.15,o.z,{r0:.6,r1:5.2,dur:.45,alpha:.6,color:16770752}),gt.breakObj(!1),oi.broken++):s.type==="hit"?(Rt.debrisAt(o.x,o.y,o.z,{count:4,speed:5,size:.3,up:5}),gt.clink()):s.type==="shake"?(Rt.debrisAt(t,e+.6,i,{count:6,speed:6,size:.5,up:7}),Rt.dustAt(t,e,i,{count:6,size:15,spread:2.6})):s.type==="crack"&&(Rt.debrisAt(o.x,Math.min(o.y,a+4),o.z,{count:24,speed:11,size:.85,up:10}),Rt.dustAt(o.x,Math.max(a,e),o.z,{count:16,size:22,spread:4}),Rt.flash(o.x,o.y,o.z,{size:14,dur:.4,alpha:.8}),Rt.ring(o.x,Math.max(a,e)+.2,o.z,{r0:1,r1:12,dur:.7,alpha:.7,color:16767136}),gt.breakObj(!0),oi.broken++)}Wn(!0)}}function cM(n,t,e){let i=R0(n,t);return i===null?!1:(Rt.ring(n,i+.06,t,{r0:1,r1:4+e*1.5,dur:.9,alpha:.85,color:14218495}),Rt.beam(n,i,i+6+e*.6,t,{w:.9+e*.14,dur:.55,alpha:.85,color:13628159}),Rt.burst(n,i+.4,t,{count:22,speed:8,up:9,size:5,color:[.75,.92,1],life:.9}),Rt.dustAt(n,i+.4,t,{count:8,size:14,color:[.82,.9,.92],spread:2.2}),gt.splash(),!0)}function Xr(n,t,e,i,s={}){let r=_n(n,-vi+4,vi-4),o=_n(t,-_i+4,_i-4),a=R0(r,o)!==null,l=Dt.terrain.heightAt(r,o);return Dt.terrain.crater(r,o,e,i,s),Dt.grass.relevel(r,o,e*1.15),oi.craters++,Kh={x:+r.toFixed(2),z:+o.toFixed(2),y:+l.toFixed(2),r:e,depth:i},!a&&s.debris!==!1&&Rt.debrisAt(r,l+.4,o,{count:s.debrisCount||Math.min(40,Math.round(6+e*1.6)),speed:6+e*.55,size:s.debrisSize||Math.min(1,.36+e*.035),up:5+e*.35}),s.dust!==!1&&Rt.dustAt(r,l,o,{count:s.dustCount||Math.min(22,Math.round(5+e*.8)),size:5+e*.55,spread:1.6+e*.28,color:[.44,.41,.36]}),a&&cM(r,o,e),{x:r,z:o,y:l}}function h0(n,t,e,i){return Wr.push({obj:n,t:0,dur:t,update:e,onDone:i}),n}function sd(n){for(let t=Wr.length-1;t>=0;t--){let e=Wr[t];e.t+=n;let i=Math.min(1,e.t/e.dur);try{e.update&&e.update(i,e)}catch{}if(e.t>=e.dur){try{e.onDone&&e.onDone(e)}catch{}e.obj&&e.obj.parent&&e.obj.parent.remove(e.obj),e.obj&&e.dispose&&e.obj.traverse&&e.obj.traverse(s=>{s.geometry&&s.geometry.dispose()}),Wr.splice(t,1)}}}function uM(){let n=document.createElement("canvas");n.width=256,n.height=256;let t=n.getContext("2d");t.fillStyle="#c9a25a",t.fillRect(0,0,256,256),t.strokeStyle="#4a2f14",t.lineWidth=12,t.strokeRect(16,16,224,224),t.fillStyle="#3a220e",t.font='bold 168px "Noto Serif SC", "Songti SC", serif',t.textAlign="center",t.textBaseline="middle",t.fillText("印",128,138);let e=new Bn(n);return e.colorSpace=Ue,e}function hM(){let n=new ie,t=uM(),e=new ke({map:t,color:16777215,roughness:.42,metalness:.55,emissive:6965786,emissiveIntensity:.65}),i=new mt(new Ne(7.2,2.8,7.2),e);n.add(i);let s=new mt(new Ne(3.6,1.8,3.6),e);s.position.y=2.2,n.add(s);let r=new mt(new ue(16,16),new ve({map:C0(),color:16767120,transparent:!0,opacity:.5,blending:ce,depthWrite:!1,side:jt,toneMapped:!1}));return r.rotation.x=-Math.PI/2,r.position.y=-1.55,n.add(r),n}var Co=null;function C0(){if(Co)return Co;let n=document.createElement("canvas");n.width=128,n.height=128;let t=n.getContext("2d"),e=t.createRadialGradient(64,64,10,64,64,64);return e.addColorStop(0,"rgba(255,255,255,0)"),e.addColorStop(.7,"rgba(255,255,255,0.2)"),e.addColorStop(.86,"rgba(255,255,255,0.95)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,128,128),Co=new Bn(n),Co.colorSpace=Ue,Co}function dM(){let n=new ie,t=new ke({color:14676212,roughness:.22,metalness:.88,emissive:7320772,emissiveIntensity:.8}),e=new ke({color:14202488,roughness:.36,metalness:.8,emissive:4862998,emissiveIntensity:.4}),i=new mt(new Ne(2.4,26,.8),t);i.position.y=13,n.add(i);let s=new mt(new tn(1.7,6,4),t);s.position.y=29,s.rotation.y=Math.PI/4,n.add(s);let r=new mt(new Ne(7.4,1.2,1.6),e);r.position.y=-.6,n.add(r);let o=new mt(new be(.5,.6,5,8),new ke({color:2760474,roughness:.8}));o.position.y=-3.8,n.add(o);let a=new mt(new ue(20,20),new ve({map:C0(),color:16769446,transparent:!0,opacity:.45,blending:ce,depthWrite:!1,side:jt,toneMapped:!1}));return a.rotation.x=-Math.PI/2,a.position.y=6,n.add(a),n}function Xi(n){if(!Yi||It.active)return!1;let t=f0[n];if(!t||xi[n]>0)return!1;if(t.cost&&V.energy<99.5)return Ul("剑意未满"),!1;gt&&gt.enable(),xi[n]=t.cd,t.cost&&(V.energy=Math.max(0,V.energy-t.cost)),t.gain&&(V.energy=Math.min(100,V.energy+t.gain));let e=lM(),i=Math.sin(V.yaw),s=-Math.cos(V.yaw);if(n==="nine"){xi.nine=0;let r=e,o=Xr(r.x,r.z,2.6,1.2,{tint:"gold",debrisCount:5,debrisSize:.34,dustCount:4}),a=Dt.damageAt(r.x,r.y+1,r.z,3.4,2);Do(a,r.x,r.y,r.z);let l=new P(V.pos.x+i*1.4,V.pos.y+.7,V.pos.z+s*1.4);return Rt.line(l,new P(r.x,r.y+1.1,r.z),{w:.2,h:.2,dur:.16,color:14349567}),Rt.flash(r.x,r.y+1,r.z,{size:4.5,dur:.2,color:15398655}),Rt.ring(r.x,r.y+.15,r.z,{r0:.4,r1:4.2,dur:.34,alpha:.7,color:13626111}),Rt.burst(r.x,r.y+.6,r.z,{count:10,speed:7,size:4,color:[.72,.9,1]}),gt.skill("nine"),!0}if(n==="slash"){let r=e.x-V.pos.x,o=e.z-V.pos.z,a=Math.hypot(r,o);a<6&&(r=i,o=s,a=26),r/=a,o/=a,a=_n(a+6,18,40);let l=V.pos.x+r*2.5,c=V.pos.z+o*2.5,d=l+r*a,h=c+o*a,u=(M,v)=>Dt.terrain.heightAt(_n(M,-vi+4,vi-4),_n(v,-_i+4,_i-4)),p=[],g=7;for(let M=0;M<g;M++){let v=(M+.6)/g,x=l+r*a*v,w=c+o*a*v,E=Xr(x,w,1.65,1.55,{tint:"gold",debris:M%2===0,debrisCount:3,debrisSize:.3,dustCount:4}),S=Dt.damageAt(x,E.y+1,w,2.4,3);p.push(...S)}let y=Dt.damageLine(l,c,d,h,2.8,3);Do([...p,...y],d,u(d,h),h);let m=u(l,c)+1,f=u(d,h)+1.2;Rt.line(new P(l,m,c),new P(d,f,h),{w:.95,h:.95,dur:.36,color:14284543}),Rt.line(new P(l,m+.35,c),new P(d,f+.35,h),{w:.4,h:.4,dur:.28,color:16777215}),Rt.flash((l+d)/2,(m+f)/2+.6,(c+h)/2,{size:8,dur:.26,alpha:.7,color:14218495});for(let M=1;M<5;M++){let v=M/5,x=l+r*a*v,w=c+o*a*v;Rt.burst(x,u(x,w)+.6,w,{count:4,speed:5,up:4,size:3.4,color:[.75,.92,1],life:.5})}return gt.skill("slash"),vn=Math.max(vn,.35),!0}if(n==="rain"){let r=e.x,o=e.z;Rt.ring(r,e.y+.2,o,{r0:1,r1:15,dur:.8,alpha:.35,color:12575999}),gt.skill("rain");for(let a=0;a<12;a++){let l=a/12*Math.PI*2+Math.random()*.5,c=Math.sqrt((a+.5)/12)*13.5,d=A0(r+Math.cos(l)*c,o+Math.sin(l)*c),h=.12+Math.random()*.72;mM(h,()=>{let u=Dt.terrain.heightAt(d.x,d.z);Xr(d.x,d.z,4,2,{tint:"cyan",debrisCount:8,debrisSize:.5,dustCount:6});let p=Dt.damageAt(d.x,u+1,d.z,5,2);Do(p,d.x,u,d.z),Rt.beam(d.x,u+1,u+32,d.z,{w:.75,dur:.32,alpha:.85,color:14086399}),Rt.rainSword(d.x,u+18,d.z,{dur:.42,alpha:.95,color:14874367}),Rt.flash(d.x,u+1.4,d.z,{size:6,dur:.22,alpha:.8,color:14677247}),Rt.ring(d.x,u+.18,d.z,{r0:.6,r1:6,dur:.45,alpha:.65,color:13626111}),Rt.burst(d.x,u+.8,d.z,{count:8,speed:7,up:5,size:4,color:[.74,.9,1],life:.5}),vn=Math.max(vn,.2)})}return!0}if(n==="seal"){let r=e.x,o=e.z,a=Dt.terrain.heightAt(r,o),l=hM(),c=a+62;return l.position.set(r,c,o),ri.add(l),Rt.ring(r,a+.3,o,{r0:4,r1:14,dur:.55,alpha:.5,color:16765322}),Rt.flash(r,a+3,o,{size:12,dur:.2,alpha:.5,color:16769712}),gt.skill("seal"),h0(l,.55,d=>{l.position.set(r,c+(a+1.5-c)*(d*d),o),l.rotation.y=d*1.6;let h=.8+d*.5;l.scale.setScalar(h)},()=>{fM(r,o)}),!0}if(n==="allsword"){let r=e.x,o=e.z,a=Dt.terrain.heightAt(r,o),l=dM(),c=a+70;return l.position.set(r,c,o),l.rotation.set(-.28,.4,.18),ri.add(l),Rt.ring(r,a+.3,o,{r0:6,r1:22,dur:.6,alpha:.55,color:16767392}),Rt.flash(r,a+8,o,{size:20,dur:.3,alpha:.6,color:16771264}),gt.skill("allsword"),h0(l,.6,d=>{let h=d*d;l.position.set(r,c+(a+10-c)*h,o),l.rotation.y=.4+d*.8},()=>{pM(r,o)}),!0}return!1}function fM(n,t){let e=Dt.terrain.heightAt(n,t);Xr(n,t,11,3.5,{tint:"gold",debrisCount:30,debrisSize:.85,dustCount:22});let i=Dt.damageAt(n,e+1,t,12,5);Do(i,n,e+1,t),Rt.flash(n,e+4,t,{size:26,dur:.42,alpha:.95,color:16770744}),Rt.ring(n,e+.3,t,{r0:2,r1:20,dur:.75,alpha:.9,color:16766874}),Rt.ring(n,e+.45,t,{r0:1,r1:12,dur:.55,alpha:.7,color:16777215}),Rt.beam(n,e+1,e+18,t,{w:2.2,dur:.42,alpha:.6,color:16769192}),Rt.burst(n,e+1.5,t,{count:28,speed:16,up:10,size:4.2,color:[1,.82,.5],life:.9}),Rt.burst(n,e+1.2,t,{count:12,speed:9,up:5,size:3,color:[1,.95,.8],life:.6}),vn=Math.max(vn,1.8),wn()}function pM(n,t){let e=Dt.terrain.heightAt(n,t);Xr(n,t,16,5,{tint:"gold",debrisCount:40,debrisSize:1,dustCount:28});let i=Math.sin(V.yaw),s=-Math.cos(V.yaw);for(let o=1;o<=3;o++){let a=n+i*o*5.2,l=t+s*o*5.2;Xr(a,l,6.2-o*.8,3.2-o*.45,{tint:"gold",debris:o<3,debrisCount:12,dustCount:10})}let r=Dt.damageAt(n,e+1,t,18,10);Do(r,n,e+1,t),Rt.flash(n,e+6,t,{size:38,dur:.5,alpha:1,color:16773328}),Rt.ring(n,e+.35,t,{r0:3,r1:30,dur:.95,alpha:1,color:16767392}),Rt.ring(n,e+.5,t,{r0:2,r1:18,dur:.7,alpha:.8,color:16777215}),Rt.beam(n,e+2,e+44,t,{w:4.2,dur:.55,alpha:.85,color:16772552}),Rt.beam(n,e+2,e+30,t,{w:1.6,dur:.4,alpha:.9,color:16777215}),Rt.burst(n,e+2,t,{count:42,speed:22,up:14,size:4.6,color:[1,.84,.55],life:1.1}),Rt.burst(n,e+1,t,{count:18,speed:12,up:19,size:3.4,color:[1,.97,.86],life:.9}),vn=Math.max(vn,2.6),wn()}function mM(n,t){kr.push({t:gi+n,fn:t})}function rd(){for(let n=kr.length-1;n>=0;n--)if(gi>=kr[n].t){let t=kr[n].fn;kr.splice(n,1);try{t()}catch(e){console.warn("[yujian] scheduled failed",e)}}}function dd(){if(It.active||!Yi||et.active)return!1;if(gt&&gt.enable(),qr)return ud(qr);if(Gr)return hd(),!0;if(ys){let n=Lo(ys.duel);return Nl(n)}return!1}function P0(){return V.firstPerson=!V.firstPerson,gs.root.visible=!V.firstPerson,Ul(V.firstPerson?"第一人称观景 · V 切回":"第三人称御剑 · V 切第一人称"),$s(),V.firstPerson}function gM(n){if(gt&&gt.enable(),et.active){let e=n.target;if(e&&e.closest&&e.closest("button")||n.pointerType==="mouse"&&n.button!==0)return;n.preventDefault(),cd();return}if(It.active){It.phase==="show"&&xs();return}let t=n.target;if(!(t&&t.closest&&(t.closest("button")||t.closest("a")||t.closest("#journal")||t.closest("#shot-ui")))){if(he){fn({instant:!0});return}if(n.pointerType==="mouse"&&n.button===2){Xi("slash");return}Se.active=!0,Se.id=n.pointerId,Se.x=n.clientX,Se.y=n.clientY,Se.moved=0,Se.startedAt=performance.now(),Se.button=n.button;try{wl.setPointerCapture(n.pointerId)}catch{}}}var Se={active:!1,id:-1,x:0,y:0,moved:0,startedAt:0,button:0};function yM(n){if(et.active||!Se.active||n.pointerId!==Se.id)return;let t=n.clientX-Se.x,e=n.clientY-Se.y;Se.x=n.clientX,Se.y=n.clientY,Se.moved+=Math.abs(t)+Math.abs(e);let i=n.pointerType==="touch"?.0042:.0026;V.yaw+=t*i,V.pitch=_n(V.pitch-e*i*.82,-.95,.72)}function d0(n){if(et.active){Se.active=!1,Se.id=-1;return}if(!Se.active||n.pointerId!==Se.id)return;let t=Se.moved>6,e=performance.now()-Se.startedAt;if(Se.active=!1,Se.id=-1,It.active){It.phase==="show"&&xs();return}!t&&e<450&&n.pointerType==="mouse"&&Se.button===0&&Xi("nine")}function xM(n){if(et.active){let e=n.code;if(e==="Space"){n.preventDefault(),n.repeat||cd();return}if(e==="Escape"){n.preventDefault(),n.repeat||Kr(!1);return}return}if(It.active){It.phase==="show"&&(n.preventDefault(),xs());return}let t=n.code;if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(t)&&n.preventDefault(),!n.repeat){if(gt&&gt.enable(),he){if(t==="KeyP"||t==="Escape"){n.preventDefault(),fn();return}if(t==="KeyH"){Ln=!Ln,document.body.classList.toggle("shot-clean",Ln),Sn();return}if(t==="ArrowLeft"){c0(-1);return}if(t==="ArrowRight"){c0(1);return}if(t==="Digit1"){qi("gate",{force:!0,instant:!1,clean:Ln});return}if(t==="Digit2"){qi("sword",{force:!0,instant:!1,clean:Ln});return}if(t==="Digit3"){qi("backhill",{force:!0,instant:!1,clean:Ln});return}fn({instant:!0})}if(!(t==="KeyP"&&w0())){if(t==="Space"&&ys&&!qr&&!Gr){let e=Lo(ys.duel)||ys.duelDef;if(e&&Nl(e))return}Je.add(t),t==="Digit1"?Xi("nine"):t==="Digit2"?Xi("slash"):t==="Digit3"?Xi("rain"):t==="Digit4"?Xi("seal"):t==="Digit5"?Xi("allsword"):t==="KeyE"?dd():t==="KeyJ"?Zs():t==="KeyV"?P0():t==="Escape"?Un&&Zs(!1):t==="KeyR"&&n.shiftKey&&fd()}}}function vM(n){Je.delete(n.code)}function I0(n){if(!Yi||It.active)return;if(Un){V.speed*=Math.exp(-6*n),V.turn=0;return}let t=Je.has("KeyW")||Je.has("ArrowUp")||rn.fwd,e=Je.has("KeyS")||Je.has("ArrowDown"),i=Je.has("KeyA")||Je.has("ArrowLeft")||rn.left,s=Je.has("KeyD")||Je.has("ArrowRight")||rn.right,r=Je.has("Space")||rn.up,o=Je.has("KeyC")||rn.down,a=Je.has("ShiftLeft")||Je.has("ShiftRight")||rn.sprint,l=(s?1:0)-(i?1:0);V.turn+=(l-V.turn)*Math.min(1,n*8),V.yaw+=l*1.65*n,V.roll+=(-l*.34-V.roll)*Math.min(1,n*6);let c=a&&V.energy>.5&&!e;V.sprint=c,V.sprint?V.energy=Math.max(0,V.energy-22*n):V.energy=Math.min(100,V.energy+7*n);let d=0;V.sprint?d=38:t?d=21:e&&(d=-7);let h=d-V.speed;V.speed+=h*Math.min(1,n*3.2),Math.abs(V.speed)<.02&&(V.speed=0);let u=(r?11:0)-(o?11:0);V.vy+=(u-V.vy)*Math.min(1,n*5),Math.abs(V.vy)<.02&&(V.vy=0);let p=Math.sin(V.yaw),g=-Math.cos(V.yaw),y=l*.25*Math.max(0,Math.abs(V.speed));V.pos.x+=(p*V.speed+Math.cos(V.yaw)*y)*n,V.pos.z+=(g*V.speed+Math.sin(V.yaw)*y)*n,V.pos.y+=V.vy*n,V.pos.x=_n(V.pos.x,-vi+5,vi-5),V.pos.z=_n(V.pos.z,-_i+5,_i-5);let m=Dt.terrain.heightAt(V.pos.x,V.pos.z),f=Math.max(m,We.y)+1.35;V.pos.y<f&&(V.pos.y<f-.6&&Rt.dustAt(V.pos.x,f,V.pos.z,{count:4,size:10}),V.pos.y=f,V.vy<0&&(V.vy=0)),V.pos.y>92&&(V.pos.y=92,V.vy=Math.min(0,V.vy));let M=V.pos.z,v=M>40?"gate":M>-22?"sword":"backhill";v!==Xe&&(Xe=v,Bt.routes.includes(Xe)||(Bt.routes.push(Xe),wn()),Ot.zone=Xe,Wn(!0))}function D0(n){for(let t of Uo)xi[t]>0&&(xi[t]=Math.max(0,xi[t]-n))}function Pl(){if(!Yi||It.active||et.active){yi(null),qr=null,Gr=!1,ys=null;return}let n=null,t=999;for(let a of Fl()){if(Bt.seen[a.id])continue;let l=a.pos.x-V.pos.x,c=a.pos.y-V.pos.y,d=a.pos.z-V.pos.z,h=Math.hypot(l,d);h<6.6&&Math.abs(c)<12&&h<t&&(n=a,t=h)}qr=n;let e=Dn.x-V.pos.x,i=Dn.z-V.pos.z,s=Math.hypot(e,i);Ot.landingDist=s,Gr=s<Dn.r;let r=null,o=999;for(let a of Rl()){let l=a.pos.x-V.pos.x,c=a.pos.y-V.pos.y,d=a.pos.z-V.pos.z,h=Math.hypot(l,d);h<7.2&&Math.abs(c)<14&&h<o&&(r=a,o=h)}if(ys=r,n)yi(`收集见闻 · ${n.label}`,()=>ud(n));else if(Gr)yi("落地 · 进后山秘境",()=>hd());else if(r){let a=Lo(r.duel)||r.duelDef,l=!!(Bt.duelSeen&&a&&Bt.duelSeen[a.insightId]);yi(`御剑云游斗法 · ${a?a.name:r.label}${l?" · 已胜可再战":" · 三剑定胜"}`,()=>Nl(a),"空格")}else yi(null)}function Il(n){let t=new P,e=new P;if(he){let i=Vi(he),s=E0(i);Xh.set(s.pos[0],s.pos[1],s.pos[2]),qh.set(s.target[0],s.target[1],s.target[2]);let r=performance.now();bl<1&&(bl=Math.min(1,(r-m0)/J1));let o=bl,a=o*o*(3-2*o);if(o<1){Ut.position.lerpVectors(x0,Xh,a),Wi.lerpVectors(v0,qh,a);let l=Jh+(s.fov-Jh)*a;Ut.fov!==l&&(Ut.fov=l,Ut.updateProjectionMatrix())}else Ut.position.copy(Xh),Wi.copy(qh),Ut.fov!==s.fov&&(Ut.fov=s.fov,Ut.updateProjectionMatrix());Xs.copy(Ut.position),Ut.lookAt(Wi),Ut.updateMatrixWorld();return}if(It.active&&It.phase==="dive")ed(t,e),Xs.lerp(t,1-Math.exp(-n*7)),Ut.position.copy(Xs),Ut.lookAt(Wi.lerp(e,1-Math.exp(-n*7)));else{if(It.active)return;{ed(t,e);let i=1-Math.exp(-n*7.5);Xs.lerp(t,i),Wi.lerp(e,i),Ut.position.copy(Xs),Ut.lookAt(Wi)}}if(Ys>0){let i=Math.min(1,(performance.now()-g0)/620),s=i*i*(3-2*i),r=Ys+(y0-Ys)*s;Math.abs(Ut.fov-r)>.01&&(Ut.fov=r,Ut.updateProjectionMatrix()),i>=1&&(Ys=0)}if(vn>.002){let i=vn*.18;Ut.position.x+=(Math.random()-.5)*i,Ut.position.y+=(Math.random()-.5)*i*.7,Ut.position.z+=(Math.random()-.5)*i,Ut.rotation.z+=(Math.random()-.5)*vn*.012,vn=Math.max(0,vn-n*4.2)}Ut.updateMatrixWorld()}function Sn(){if(Dt){Ot.ready=Yi,Ot.zone=Xe,Ot.pos[0]=+V.pos.x.toFixed(2),Ot.pos[1]=+V.pos.y.toFixed(2),Ot.pos[2]=+V.pos.z.toFixed(2),Ot.yaw=+V.yaw.toFixed(3),Ot.pitch=+V.pitch.toFixed(3),Ot.speed=+V.speed.toFixed(2),Ot.energy=+V.energy.toFixed(1),Ot.sprinting=V.sprint,Ot.firstPerson=V.firstPerson;for(let n of Uo)Ot.cooldowns[n]=+xi[n].toFixed(2);Ot.destroyed=oi.craters,Ot.broken=oi.broken,Ot.breakablesTotal=Dt.breakables.length,Ot.breakablesAlive=Dt.breakables.reduce((n,t)=>n+(t.alive?1:0),0),Ot.seen={...Bt.seen},Ot.seenCount=Vs.reduce((n,t)=>n+(Bt.seen[t.id]?1:0),0),Ot.cgShown=!!Bt.cgShown,Ot.cgPhase=It.phase,Ot.lastImpact=Kh?{...Kh}:null,Ot.duelActive=!!et.active,Ot.duelId=et.active&&et.def?et.def.id:"",Ot.duelRound=et.active&&et.state?et.state.phase==="result"?3:et.state.round+1:0,Ot.duelHits=et.active&&et.state?et.state.hits:0,Ot.duelOutcome=et.active&&et.state?et.state.outcome:null,Ot.duelWins=Object.keys(Bt.duelSeen||{}).filter(n=>Bt.duelSeen[n]),Ot.fps=+Tl.toFixed(1),Ot.loadMs=_l,Ot.shot=he||"",Ot.shotAuto=Yr,Ot.shotClean=Ln,window.__yujian&&(window.__yujian.fps=+Tl.toFixed(1))}}function L0(n){requestAnimationFrame(L0),Po||(Po=n);let t=(n-Po)/1e3;Po=n,t>0||(t=.016),Xp=1/Math.min(1,t),$h=$h*.9+Xp*.1,Ro||(Ro=n),Wh++,n-Ro>=420&&(Tl=Wh*1e3/(n-Ro),Wh=0,Ro=n);let e=Math.min(.05,t);gi+=e,Yi&&(Al||(he?(gs.update(e,gi,{pos:V.pos,yaw:V.yaw,pitch:V.pitch,roll:0,speed:0,sprint:!1,trailOn:!1,trailColor:null,turn:0}),V.firstPerson&&(gs.root.visible=!1),Dt.update(e,gi,Ut,V.pos),ii&&ii.setFocus(Vi(he),e),Rt.update(e,Ut),sd(e),rd(),Il(e),yi(null)):(It.active?T0(e):(I0(e),D0(e)),gs.update(e,gi,{pos:V.pos,yaw:V.yaw,pitch:V.pitch,roll:V.roll,speed:V.speed,sprint:V.sprint,trailOn:V.sprint||Math.abs(V.speed)>3,trailColor:V.sprint?"gold":null,turn:V.turn}),V.firstPerson&&(gs.root.visible=!1),Dt.update(e,gi,Ut,V.pos),Rt.update(e,Ut),sd(e),rd(),et.active&&b0(e),Il(e),Pl())),Io&&V.pos.distanceToSquared(qp)>6.25&&(qp.copy(V.pos),Ee.shadowMap.needsUpdate=!0),Ee.render(ri,Ut),Wn(),Zh=Tl,Sn())}function fd(){if(!Dt)return!1;et.active&&Kr(!1),he&&fn({instant:!0}),Dt.resetWorld(),oi.broken=0,oi.craters=0;for(let n of Uo)xi[n]=0;kr.length=0;for(let n of Wr)n.obj&&n.obj.parent&&n.obj.parent.remove(n.obj);Wr.length=0,V.energy=100,V.firstPerson=!1,gs.root.visible=!0,It.active=!1,It.phase="",It.t=0,It.navigated=!1,Dl.classList.remove("show"),od.classList.remove("show");for(let n of Fl())n.root.visible=!Bt.seen[n.id];return Un=!1,Xe="gate",Cl(Dt.spawn),$s(),Wn(!0),Ll(),Sn(),Ul("一程重开"),!0}var ms={ready:!1,state:Ot,fps:60,_scene:null,_world:null,_renderer:null,teleport(n){if(!Dt)return null;he&&fn({instant:!0});let t=n==="sword"||n==="backhill"||n==="gate"?n:"gate",e=Dt.teleports[t];return e?(Cl(e),Xe=t,Bt.routes.includes(t)||(Bt.routes.push(t),wn()),It.active=!1,It.phase="",Dl.classList.remove("show"),od.classList.remove("show"),$s(),Wn(!0),Sn(),{zone:Xe,pos:Ot.pos}):null},cast(n){return he&&fn({instant:!0}),n==="allsword"&&V.energy<99.5&&(V.energy=100),Xi(n)},spot(n){let t=Fl().find(e=>e.id===n);return t?(Bt.seen[n]||ud(t),Sn(),!0):!1},landNow(){return Dt?(he&&fn({instant:!0}),Math.hypot(V.pos.x-Dn.x,V.pos.z-Dn.z)>40&&(Cl({x:0,y:13,z:-18,yaw:0,pitch:-.2}),$s()),hd(!0),!0):!1},reset(){return fd()},firstPerson(n){return he&&fn({instant:!0}),!!n!==V.firstPerson&&P0(),V.firstPerson},pause(n){return Al=!!n,Al},journal(n){return he&&fn({instant:!0}),Zs(n==null?!Un:!!n)},audio(){return gt?gt.debugState():null},interact(){return dd()},duelInfo(){return!et.active||!et.state||!et.def?null:{...Eh(et.state),id:et.def.id,zone:et.def.zone,name:et.def.name,insightId:et.def.insightId,firstWin:et.firstWin,hitRounds:et.state.hitRounds.slice(),roundResults:et.state.roundResults.slice(),totalMs:9600,prepMs:2e3,windowMs:1200}},duelPoints(){return Rl().map(n=>({id:n.duel,zone:n.zone,pos:[+n.pos.x.toFixed(2),+n.pos.y.toFixed(2),+n.pos.z.toFixed(2)],name:n.duelDef?n.duelDef.name:n.label,won:!!(Bt.duelSeen&&n.duelDef&&Bt.duelSeen[n.duelDef.insightId])}))},duelWins(){return{...Bt.duelSeen||{}}},startDuel(n){let t=Lo(n);return t?Nl(t):!1},duelHit(){return cd()},duelRetry(){return zl()},closeDuel(){return Kr(!1)},gotoDuel(n){if(!Dt)return null;let t=Lo(n),e=Rl().find(r=>r.duel===(t?t.id:n));if(!t||!e)return null;et.active&&Kr(!1);let i=e.pos.x,s=e.pos.z+5.2;return V.pos.set(i,Dt.terrain.heightAt(i,s)+1.35,s),V.yaw=0,V.pitch=-.04,V.speed=0,V.vy=0,Xe=t.zone,It.active=!1,It.phase="",Bt.routes.includes(Xe)||(Bt.routes.push(Xe),wn()),$s(),Wn(!0),Pl(),Sn(),{id:t.id,zone:Xe,pos:Ot.pos,prompt:Ks?Ks.textContent:""}},shots(){return ps.map(n=>({id:n.id,index:n.index,zone:n.zone,kicker:n.kicker,title:n.title,sub:n.sub,camera:n.camera,portrait:n.portrait,lightFocus:n.lightFocus,env:n.env,mist:n.mist,motes:n.motes}))},shot(n,t={}){if(!n)return{active:he||"",def:he?Vi(he):null};if(!qi(n,{force:!0,instant:t.instant!==!1,clean:t.clean}))return!1;let i=E0(Vi(he));return{active:he,zone:Xe,clean:Ln,camera:{pos:Ut.position.toArray().map(s=>+s.toFixed(2)),fov:+Ut.fov.toFixed(1),target:i.target}}},shotExit(){return fn({instant:!0}),{active:he||""}},touch(n,t){return n in rn?(rn[n]=t==null?!rn[n]:!!t,rn[n]):!1},returnHref(){return id()},goReturn(){return xs(),id()},setEnergy(n){return V.energy=_n(Number(n)||0,0,100),V.energy},look(n,t){return he&&fn({instant:!0}),n!=null&&Number.isFinite(Number(n))&&(V.yaw=Number(n)),t!=null&&Number.isFinite(Number(t))&&(V.pitch=_n(Number(t),-.95,.72)),$s(),{yaw:+V.yaw.toFixed(3),pitch:+V.pitch.toFixed(3)}},sim(n,t={}){he&&fn({instant:!0});let e=Math.max(1,Math.round((Number(n)||1)*30));for(let i=0;i<e;i++){if(gi+=1/30,It.active)T0(1/30);else{if(t.keys)for(let s of t.keys)Je.add(s);I0(1/30),D0(1/30)}gs.update(1/30,gi,{pos:V.pos,yaw:V.yaw,pitch:V.pitch,roll:V.roll,speed:V.speed,sprint:V.sprint}),Dt.update(1/30,gi,Ut,V.pos),Rt.update(1/30,Ut),sd(1/30),rd(),et.active&&b0(1/30),Il(1/30),Pl()}if(t.keys)for(let i of t.keys)Je.delete(i);return Wn(!0),Sn(),{zone:Xe,pos:V.pos.toArray().map(i=>+i.toFixed(2)),energy:+V.energy.toFixed(1)}}};function _M(){rM(),Et("btn-journal")?.addEventListener("click",()=>{et.active||Zs()}),Et("btn-journal-close")?.addEventListener("click",()=>Zs(!1)),Et("btn-audio")?.addEventListener("click",()=>{gt&&gt.enable();let t=gt?gt.toggle():!1;e0&&(e0.textContent=t?"开":"关"),Et("btn-audio")?.classList.toggle("on",t)}),Et("btn-restart")?.addEventListener("click",()=>fd()),Et("btn-shot")?.addEventListener("click",()=>{gt&&gt.enable(),w0()}),El?.querySelectorAll("[data-shot]").forEach(t=>{t.addEventListener("click",e=>{e.preventDefault(),e.stopPropagation(),gt&&gt.enable(),qi(t.dataset.shot,{force:!0,instant:!1,clean:Ln})})}),Et("btn-shot-exit")?.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),fn()}),Ks?.addEventListener("click",t=>{t.preventDefault(),dd()}),Qh?.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),zl()}),sM?.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),Kr()}),Ze?.addEventListener("contextmenu",t=>t.preventDefault()),Dl?.addEventListener("click",t=>{if(It.phase==="show"){if(t.target&&t.target.closest&&t.target.closest("#cg-shijing")){t.stopPropagation(),u0();return}if(t.target&&t.target.closest&&t.target.closest("#cg-return")){t.stopPropagation(),xs();return}xs()}}),Et("cg-shijing")?.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),u0()}),Et("cg-return")?.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),xs()}),jh?.addEventListener("click",t=>{t.target===jh&&Zs(!1)}),document.querySelectorAll("#touch-pad [data-touch]").forEach(t=>{let e=t.dataset.touch;if(!(e in rn))return;let i=r=>{r.preventDefault(),r.stopPropagation(),gt&&gt.enable(),rn[e]=!0,t.classList.add("on");try{t.setPointerCapture&&t.setPointerCapture(r.pointerId)}catch{}},s=r=>{r&&(r.preventDefault(),r.stopPropagation()),rn[e]=!1,t.classList.remove("on")};t.addEventListener("pointerdown",i),t.addEventListener("pointerup",s),t.addEventListener("pointercancel",s),t.addEventListener("lostpointercapture",s),t.addEventListener("contextmenu",r=>r.preventDefault())});let n=iM;n&&(n.addEventListener("error",()=>{n.style.display="none"}),n.complete&&n.naturalWidth===0&&(n.style.display="none")),wl.addEventListener("pointerdown",gM),window.addEventListener("pointermove",yM),window.addEventListener("pointerup",d0),window.addEventListener("pointercancel",d0),wl.addEventListener("contextmenu",t=>t.preventDefault()),window.addEventListener("keydown",xM),window.addEventListener("keyup",vM),window.addEventListener("blur",()=>{Je.clear();for(let t of Object.keys(rn))rn[t]=!1;document.querySelectorAll("#touch-pad .on").forEach(t=>t.classList.remove("on"))}),window.addEventListener("resize",bM),window.addEventListener("pagehide",wn),document.addEventListener("visibilitychange",()=>{document.hidden&&wn()}),MM()}function MM(){let n="";try{n=sessionStorage.getItem("lingxu.yujian.return")||""}catch{}let t=Et("btn-map");t&&n&&/(^|\/)scenes\.html(?:[?#]|$)/.test(n)&&t.setAttribute("href",n);let e=Et("btn-title");e&&e.setAttribute("href","./index.html")}function bM(){if(!Ee||!Ut)return;let n=window.innerWidth,t=window.innerHeight;vl=n<=760||p0,Ee.setPixelRatio(Math.min(window.devicePixelRatio||1,ld().lowQ?.7:1.5)),Ee.setSize(n,t,!1),Ut.aspect=n/Math.max(1,t),Ut.updateProjectionMatrix()}function EM(){if(!Dt||!Ee)return;_M(),window.__yujian=ms,ms._scene=ri,ms._world=Dt,ms._renderer=Ee,Cl(Dt.spawn),$s();for(let e of Fl())e.root.visible=!Bt.seen[e.id];Bt.routes.includes("gate")||(Bt.routes.push("gate"),wn()),Xe="gate",Ll(),Wn(!0),Yi=!0,ms.ready=!0,Ot.ready=!0,ms.buildMs=Math.round(performance.now()-Wp),Ot.buildMs=ms.buildMs,ii=Oh({world:Dt,renderer:Ee,scene:ri});let n=si.get("shot"),t=si.get("ui")==="0"||si.get("clean")==="1";n&&Vi(n)?qi(n,{instant:!0,clean:t}):!si.has("shot")&&!si.has("nointro")&&qi("gate",{auto:!0,instant:!0,hold:!0}),requestAnimationFrame(e=>{Po=e,L0(e),_l=Math.round(performance.now()-Wp),Ot.loadMs=_l,ms.loadMs=_l,Ml&&(Ml.complete("first-frame"),Ml.finish()),j1?.classList.add("done"),Ot.fps=+$h.toFixed(1),Ot.breakablesTotal=Dt.breakables.length,he&&Yr&&!Js&&S0(2300)})}$1();window.addEventListener("webglcontextlost",n=>{n.preventDefault(),Ul("WebGL 上下文丢失，请刷新页面",4e3)},!1);})();
