/* WebGL safety net: survive context loss (phones drop GL contexts under memory pressure) and tell the user instead of freezing */
(function(){var n=0;function wrap(){var T=window.THREE;if(!T||!T.WebGLRenderer||T.__wcg)return !!(T&&T.__wcg);T.__wcg=1;var O=T.WebGLRenderer;
function R(o){var r=new O(o),c=r.domElement;var fl=r.forceContextLoss;r.forceContextLoss=function(){c.__wcOff=1;return fl&&fl.apply(r,arguments)};var ds=r.dispose;r.dispose=function(){c.__wcOff=1;return ds.apply(r,arguments)};c.addEventListener('webglcontextlost',function(e){e.preventDefault();if(c.__wcOff)return;n++;document.documentElement.classList.add('gl-lost');},false);
c.addEventListener('webglcontextrestored',function(){document.documentElement.classList.remove('gl-lost');setTimeout(function(){try{window.dispatchEvent(new Event('resize'))}catch(e){}},50);},false);return r;}
R.prototype=O.prototype;T.WebGLRenderer=R;return true;}
var t=setInterval(function(){if(wrap())clearInterval(t)},30);setTimeout(function(){clearInterval(t)},20000);})();
