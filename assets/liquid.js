/* Liquid distortion: shows a source canvas through a WebGL shader that ripples under the pointer.
   Liquid.attach(sourceCanvas, { live }) overlays it; live = re-upload the source every frame.
   Returns null (and leaves the source visible) without WebGL or with reduced motion. */
(function(){
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;
  varying vec2 v; uniform sampler2D tex; uniform vec3 drop[16]; uniform float time, aspect, flow, strength;
  void main(){
    vec2 off = vec2(0.);
    for (int i = 0; i < 16; i++){
      float age = time - drop[i].z;
      if (age < 0. || age > 2.) continue;
      vec2 d = (v - drop[i].xy) * vec2(aspect, 1.);
      float r = length(d) + .0001;
      float wave = sin(r * 42. - age * 11.) * exp(-pow((r - age * .28) * 9., 2.)) * exp(-age * 2.2);
      off += d / r * wave * .028 * strength;
    }
    off += flow * vec2(sin(v.y * 9. + time * .9), cos(v.x * 7. + time * .7));
    vec4 c = texture2D(tex, v + off);
    vec4 a = texture2D(tex, v + off * 1.12), b = texture2D(tex, v + off * .88);
    gl_FragColor = vec4(a.r, c.g, b.b, max(c.a, max(a.a, b.a)));
  }`;

  function attach(source, opts = {}){
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    const cv = document.createElement('canvas');
    const gl = cv.getContext('webgl', { premultipliedAlpha: true });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const U = n => gl.getUniformLocation(prog, n);
    const uDrop = U('drop'), uTime = U('time'), uAspect = U('aspect'), uFlow = U('flow'), uStrength = U('strength');
    const drops = new Float32Array(48).fill(-10);
    let n = 0, lx = 0, ly = 0, src = source, dirty = true;
    const now = () => performance.now() / 1000;

    cv.style.cssText = 'position:absolute;pointer-events:none;';
    function place(){
      src.parentElement.appendChild(cv);
      cv.style.left = src.offsetLeft + 'px'; cv.style.top = src.offsetTop + 'px';
      cv.style.width = src.offsetWidth + 'px'; cv.style.height = src.offsetHeight + 'px';
      src.style.opacity = 0; dirty = true;
    }
    function drop(e){
      const b = src.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      if (Math.hypot(x - lx, y - ly) < .025 && e.type !== 'pointerdown') return;
      lx = x; ly = y; drops.set([x, y, now()], (n++ % 16) * 3);
    }
    const listen = (el, on) => ['pointermove', 'pointerdown'].forEach(t => el[on ? 'addEventListener' : 'removeEventListener'](t, drop));

    function frame(){
      requestAnimationFrame(frame);
      if (!cv.isConnected) return;
      const b = src.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight || !b.width) return;
      if (cv.width !== src.width || cv.height !== src.height){ cv.width = src.width; cv.height = src.height; dirty = true; }
      cv.style.width = src.offsetWidth + 'px'; cv.style.height = src.offsetHeight + 'px';
      if (opts.live || dirty){ gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); dirty = false; }
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform3fv(uDrop, drops); gl.uniform1f(uTime, now()); gl.uniform1f(uAspect, b.width / b.height);
      gl.uniform1f(uFlow, opts.flow || 0); gl.uniform1f(uStrength, opts.strength || 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    place(); listen(src, true); requestAnimationFrame(frame);
    return {
      move(next){
        if (next === src && cv.isConnected) return;
        listen(src, false); src.style.opacity = ''; src = next; drops.fill(-10); place(); listen(src, true);
      },
      leave(){ src.style.opacity = ''; cv.remove(); },
    };
  }
  window.Liquid = { attach };
})();
