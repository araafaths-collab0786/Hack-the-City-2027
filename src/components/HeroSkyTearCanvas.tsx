import { useEffect, useRef, useState } from 'react';

interface TrailPoint {
  nx: number;
  ny: number;
  radiusPx: number;
  bornAt: number;
}

interface HeroSkyTearCanvasProps {
  imageSrc: string;
  containerRef: React.RefObject<HTMLElement | null>;
}

const TEAR_LIFETIME_SEC = 1.35;
const MIN_STEP_PX = 6;
const MIN_INTERVAL_MS = 12;
const INTERP_STEP_PX = 10;
const MASK_MAX_WIDTH = 360;
const MASK_MAX_HEIGHT = 204;
const MAX_TRAIL_POINTS = 150;

const VERTEX_SHADER_SRC = `
  attribute vec2 aPosition;
  void main() {
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision highp float;

  uniform vec2 uResolution;
  uniform vec2 uTexSize;
  uniform float uTime;
  uniform float uReducedMotion;
  uniform sampler2D uPaperTex;
  uniform sampler2D uTearMask;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += amp * valueNoise(p);
      p = rot * p * 2.05;
      amp *= 0.5;
    }
    return v;
  }

  vec2 coverUV(vec2 uv, vec2 res, vec2 texRes) {
    float canvasAspect = res.x / max(res.y, 1.0);
    float texAspect = texRes.x / max(texRes.y, 1.0);
    vec2 outUv = uv;
    if (canvasAspect > texAspect) {
      float scaleY = texAspect / canvasAspect;
      outUv.y = (uv.y - 0.5) * scaleY + 0.5;
    } else {
      float scaleX = canvasAspect / texAspect;
      outUv.x = (uv.x - 0.5) * scaleX + 0.5;
    }
    return outUv;
  }

  vec3 renderStarryNightLayer(vec2 pAspect, vec2 uv, float motionTime) {
    vec3 nightDeep = vec3(0.024, 0.048, 0.125);
    vec3 nightMid = vec3(0.060, 0.115, 0.245);
    vec3 nightUpper = vec3(0.035, 0.070, 0.175);

    vec3 col = mix(nightMid, nightUpper, smoothstep(0.0, 0.75, uv.y));
    col = mix(col, nightDeep, smoothstep(0.65, 1.0, uv.y));

    float cloudA = fbm(pAspect * 2.8 + vec2(motionTime * 0.015, 0.4));
    float cloudB = fbm(pAspect * 5.2 + vec2(-motionTime * 0.01, 2.3));
    col += vec3(0.10, 0.20, 0.38) * smoothstep(0.36, 0.84, cloudA) * 0.80;
    col += vec3(0.15, 0.26, 0.46) * smoothstep(0.44, 0.88, cloudB) * 0.48;

    vec2 cell1 = floor(pAspect * 64.0);
    vec2 f1 = fract(pAspect * 64.0) - 0.5;
    float h1 = hash21(cell1);
    if (h1 > 0.89) {
      float twinkle = mix(0.75 + 0.25 * sin(motionTime * 2.6 + h1 * 70.0), 0.9, uReducedMotion);
      float s1 = smoothstep(0.22, 0.02, length(f1)) * twinkle;
      vec3 sCol = mix(vec3(0.84, 0.93, 1.0), vec3(1.0, 0.97, 0.92), fract(h1 * 17.3));
      col += sCol * s1 * 1.35;
    }

    vec2 cell2 = floor(pAspect * 145.0);
    vec2 f2 = fract(pAspect * 145.0) - 0.5;
    float h2 = hash21(cell2 + 13.7);
    if (h2 > 0.915) {
      float s2 = smoothstep(0.18, 0.015, length(f2));
      col += vec3(0.88, 0.94, 1.0) * s2 * 0.90;
    }

    return col;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution.xy;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 pAspect = vec2(uv.x * aspect, uv.y);

    vec2 paperUv = coverUV(uv, uResolution, uTexSize);
    paperUv = clamp(paperUv, 0.0, 1.0);
    vec3 paperSky = texture2D(uPaperTex, paperUv).rgb * 0.80;
    float paperGrain = (valueNoise(pAspect * 250.0) - 0.5) * 0.024;
    paperSky += paperGrain;

    vec3 baseIndigo = vec3(0.043, 0.039, 0.122);
    float vertMask = mix(0.75, 0.65, smoothstep(0.0, 0.5, 1.0 - uv.y));
    vertMask = mix(vertMask, 1.0, smoothstep(0.5, 1.0, 1.0 - uv.y));
    float horizMask = mix(0.85, 0.45, smoothstep(0.0, 0.5, uv.x));
    horizMask = mix(horizMask, 0.75, smoothstep(0.5, 1.0, uv.x));
    float scrimAlpha = clamp(1.0 - (1.0 - vertMask) * (1.0 - horizMask), 0.55, 0.95);
    paperSky = mix(paperSky, baseIndigo, scrimAlpha * 0.80);

    vec2 maskUv = vec2(uv.x, 1.0 - uv.y);
    float maskVal = texture2D(uTearMask, maskUv).r;
    float maskShadowVal = texture2D(uTearMask, clamp(maskUv + vec2(-0.006, -0.008), 0.0, 1.0)).r;

    vec3 finalCol = paperSky;

    if (maskVal > 0.012 || maskShadowVal > 0.012) {
      float coarseTear = fbm(pAspect * 20.0);
      float midTear = fbm(pAspect * 50.0);
      float fineFibre = valueNoise(pAspect * 195.0);
      float tearNoise =
        (coarseTear - 0.45) * 0.26 +
        (midTear - 0.50) * 0.11 +
        (fineFibre - 0.50) * 0.035;

      float weight = smoothstep(0.02, 0.30, maskVal);
      float field = (maskVal - 0.40) + tearNoise * weight;

      float weightShadow = smoothstep(0.02, 0.30, maskShadowVal);
      float fieldShadow = (maskShadowVal - 0.40) + tearNoise * weightShadow;

      if (field > -0.08 || fieldShadow > -0.08) {
        float motionTime = uTime * (1.0 - uReducedMotion);
        vec3 underCol = renderStarryNightLayer(pAspect, uv, motionTime);

        float innerShadow = smoothstep(0.12, -0.01, fieldShadow) * smoothstep(-0.005, 0.06, field);
        underCol *= mix(1.0, 0.16, innerShadow * 0.92);

        float outerLipShadow = smoothstep(-0.065, -0.015, field) * (1.0 - smoothstep(-0.015, 0.005, field));
        vec3 litPaper = paperSky * (1.0 - outerLipShadow * 0.28);

        float fibreHalf = 0.018 + midTear * 0.020;
        float fibreMask = smoothstep(-fibreHalf, -0.002, field) * (1.0 - smoothstep(0.004, 0.022, field));
        vec3 fibreCol = mix(vec3(0.80, 0.83, 0.89), vec3(0.98, 0.98, 1.0), fineFibre);

        float paperMask = 1.0 - smoothstep(-0.004, 0.005, field);
        finalCol = mix(underCol, litPaper, paperMask);
        finalCol = mix(finalCol, fibreCol, clamp(fibreMask * 0.98, 0.0, 1.0));
      }
    }

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function HeroSkyTearCanvas({ imageSrc, containerRef }: HeroSkyTearCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    let disposed = false;
    let imageLoaded = false;
    let texWidth = 1920;
    let texHeight = 1080;
    let isVisible = true;
    let rafId = 0;
    const startMs = performance.now();

    const trailPoints: TrailPoint[] = [];
    let lastPos: { xPx: number; yPx: number; ts: number } | null = null;

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = MASK_MAX_WIDTH;
    maskCanvas.height = MASK_MAX_HEIGHT;
    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl =
        canvas.getContext('webgl', {
          alpha: false,
          antialias: false,
          powerPreference: 'high-performance',
        }) ||
        (canvas.getContext('experimental-webgl', {
          alpha: false,
          antialias: false,
        }) as WebGLRenderingContext | null);
    } catch {
      gl = null;
    }

    let useWebGL = false;
    let glProgram: WebGLProgram | null = null;
    let glVert: WebGLShader | null = null;
    let glFrag: WebGLShader | null = null;
    let glBuffer: WebGLBuffer | null = null;
    let glPaperTex: WebGLTexture | null = null;
    let glMaskTex: WebGLTexture | null = null;
    let uResolutionLoc: WebGLUniformLocation | null = null;
    let uTexSizeLoc: WebGLUniformLocation | null = null;
    let uTimeLoc: WebGLUniformLocation | null = null;
    let uReducedMotionLoc: WebGLUniformLocation | null = null;
    let uPaperTexLoc: WebGLUniformLocation | null = null;
    let uTearMaskLoc: WebGLUniformLocation | null = null;

    if (gl) {
      glVert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
      glFrag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
      if (glVert && glFrag) {
        glProgram = gl.createProgram();
        if (glProgram) {
          gl.attachShader(glProgram, glVert);
          gl.attachShader(glProgram, glFrag);
          gl.linkProgram(glProgram);
          if (gl.getProgramParameter(glProgram, gl.LINK_STATUS)) {
            gl.useProgram(glProgram);
            glBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, glBuffer);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
              gl.STATIC_DRAW
            );
            const aPositionLoc = gl.getAttribLocation(glProgram, 'aPosition');
            gl.enableVertexAttribArray(aPositionLoc);
            gl.vertexAttribPointer(aPositionLoc, 2, gl.FLOAT, false, 0, 0);

            uResolutionLoc = gl.getUniformLocation(glProgram, 'uResolution');
            uTexSizeLoc = gl.getUniformLocation(glProgram, 'uTexSize');
            uTimeLoc = gl.getUniformLocation(glProgram, 'uTime');
            uReducedMotionLoc = gl.getUniformLocation(glProgram, 'uReducedMotion');
            uPaperTexLoc = gl.getUniformLocation(glProgram, 'uPaperTex');
            uTearMaskLoc = gl.getUniformLocation(glProgram, 'uTearMask');

            glPaperTex = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, glPaperTex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

            glMaskTex = gl.createTexture();
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, glMaskTex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

            useWebGL = true;
          } else {
            gl.deleteProgram(glProgram);
            glProgram = null;
          }
        }
      }
    }

    const ctx2d = !useWebGL ? canvas.getContext('2d') : null;
    if (!useWebGL && !ctx2d) {
      return;
    }

    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      return { rectW: Math.max(1, rect.width), rectH: Math.max(1, rect.height), w, h, dpr };
    };

    const rebuildMask = (nowSec: number, rectW: number, rectH: number): boolean => {
      const lifetime = prefersReducedMotion ? 0.9 : TEAR_LIFETIME_SEC;
      while (trailPoints.length > 0 && nowSec - trailPoints[0].bornAt >= lifetime) {
        trailPoints.shift();
      }

      // Solid opaque black base ensures true smooth [0..1] red channel values in WebGL
      maskCtx.globalCompositeOperation = 'source-over';
      maskCtx.fillStyle = '#000000';
      maskCtx.fillRect(0, 0, MASK_MAX_WIDTH, MASK_MAX_HEIGHT);
      if (trailPoints.length === 0) return false;

      const scaleX = MASK_MAX_WIDTH / rectW;
      const scaleY = MASK_MAX_HEIGHT / rectH;
      maskCtx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < trailPoints.length; i++) {
        const pt = trailPoints[i];
        const age = nowSec - pt.bornAt;
        const t = Math.max(0, Math.min(1, age / lifetime));

        const openIn = Math.min(1, t / 0.08);
        const closeOut = t < 0.20 ? 1 : 1 - Math.pow((t - 0.20) / 0.80, 1.45);
        const env = openIn * Math.max(0, closeOut);
        if (env <= 0.02) continue;

        const cx = pt.nx * MASK_MAX_WIDTH;
        const cy = pt.ny * MASK_MAX_HEIGHT;
        const rx = Math.max(1.8, pt.radiusPx * scaleX * (0.45 + 0.55 * env));
        const ry = Math.max(1.8, pt.radiusPx * scaleY * (0.45 + 0.55 * env));

        maskCtx.save();
        maskCtx.translate(cx, cy);
        maskCtx.scale(rx, ry);
        const grad = maskCtx.createRadialGradient(0, 0, 0.10, 0, 0, 1);
        grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, env * 0.92).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(255, 255, 255, ${(env * 0.55).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        maskCtx.fillStyle = grad;
        maskCtx.beginPath();
        maskCtx.arc(0, 0, 1, 0, Math.PI * 2);
        maskCtx.fill();
        maskCtx.restore();
      }

      maskCtx.globalCompositeOperation = 'source-over';
      return true;
    };

    const draw2DFallback = (nowSec: number): boolean => {
      if (!ctx2d) return false;
      const { rectW, rectH, w, h, dpr } = updateCanvasSize();
      ctx2d.clearRect(0, 0, w, h);

      const lifetime = prefersReducedMotion ? 0.9 : TEAR_LIFETIME_SEC;
      while (trailPoints.length > 0 && nowSec - trailPoints[0].bornAt >= lifetime) {
        trailPoints.shift();
      }
      if (trailPoints.length === 0) return false;

      ctx2d.save();
      ctx2d.beginPath();
      for (let i = 0; i < trailPoints.length; i++) {
        const pt = trailPoints[i];
        const t = Math.max(0, Math.min(1, (nowSec - pt.bornAt) / lifetime));
        const openIn = Math.min(1, t / 0.08);
        const closeOut = t < 0.20 ? 1 : 1 - Math.pow((t - 0.20) / 0.80, 1.45);
        const env = openIn * Math.max(0, closeOut);
        if (env <= 0.03) continue;

        const cx = pt.nx * rectW * dpr;
        const cy = pt.ny * rectH * dpr;
        const r = pt.radiusPx * 0.58 * dpr * env;
        const segments = 12;
        for (let s = 0; s < segments; s++) {
          const ang = (s / segments) * Math.PI * 2;
          const jitter = 0.78 + 0.36 * Math.sin(s * 3.7 + pt.nx * 35 + pt.ny * 29);
          const px = cx + Math.cos(ang) * r * jitter;
          const py = cy + Math.sin(ang) * r * jitter;
          if (s === 0) ctx2d.moveTo(px, py);
          else ctx2d.lineTo(px, py);
        }
        ctx2d.closePath();
      }
      ctx2d.lineWidth = 4 * dpr;
      ctx2d.strokeStyle = 'rgba(240, 244, 250, 0.94)';
      ctx2d.stroke();
      ctx2d.fillStyle = '#0c1b3a';
      ctx2d.fill();
      ctx2d.restore();
      return true;
    };

    const drawFrame = () => {
      if (disposed || !isVisible) {
        rafId = 0;
        return;
      }

      const nowSec = (performance.now() - startMs) / 1000;

      if (useWebGL && gl && glMaskTex) {
        if (!imageLoaded) {
          rafId = 0;
          return;
        }
        const { rectW, rectH, w, h } = updateCanvasSize();
        const hasActive = rebuildMask(nowSec, rectW, rectH);

        gl.viewport(0, 0, w, h);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, glMaskTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas);

        gl.uniform2f(uResolutionLoc, w, h);
        gl.uniform2f(uTexSizeLoc, texWidth, texHeight);
        gl.uniform1f(uTimeLoc, nowSec);
        gl.uniform1f(uReducedMotionLoc, prefersReducedMotion ? 1.0 : 0.0);
        gl.uniform1i(uPaperTexLoc, 0);
        gl.uniform1i(uTearMaskLoc, 1);

        gl.drawArrays(gl.TRIANGLES, 0, 6);

        if (hasActive) {
          rafId = window.requestAnimationFrame(drawFrame);
        } else {
          rafId = 0;
        }
      } else {
        const hasActive2D = draw2DFallback(nowSec);
        if (hasActive2D) {
          rafId = window.requestAnimationFrame(drawFrame);
        } else {
          rafId = 0;
        }
      }
    };

    const ensureLoop = () => {
      if (!rafId && isVisible && !disposed && (!useWebGL || imageLoaded)) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const pushPoint = (nx: number, ny: number, radiusPx: number, nowSec: number) => {
      trailPoints.push({ nx, ny, radiusPx, bornAt: nowSec });
      if (trailPoints.length > MAX_TRAIL_POINTS) {
        trailPoints.shift();
      }
    };

    const handleMove = (clientX: number, clientY: number) => {
      if (!isVisible || disposed) return;
      const nowMs = performance.now();
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const xPx = clientX - rect.left;
      const yPx = clientY - rect.top;
      if (xPx < 0 || yPx < 0 || xPx > rect.width || yPx > rect.height) {
        lastPos = null;
        return;
      }

      const nowSec = (nowMs - startMs) / 1000;
      const baseRadius = 24;

      if (!lastPos) {
        pushPoint(xPx / rect.width, yPx / rect.height, baseRadius, nowSec);
        lastPos = { xPx, yPx, ts: nowMs };
        ensureLoop();
        return;
      }

      if (nowMs - lastPos.ts < MIN_INTERVAL_MS) return;

      const dx = xPx - lastPos.xPx;
      const dy = yPx - lastPos.yPx;
      const distPx = Math.hypot(dx, dy);
      if (distPx < MIN_STEP_PX) return;

      if (distPx > 260) {
        pushPoint(xPx / rect.width, yPx / rect.height, baseRadius, nowSec);
        lastPos = { xPx, yPx, ts: nowMs };
        ensureLoop();
        return;
      }

      const steps = Math.max(1, Math.min(18, Math.ceil(distPx / INTERP_STEP_PX)));
      for (let s = 1; s <= steps; s++) {
        const frac = s / steps;
        const ix = lastPos.xPx + dx * frac;
        const iy = lastPos.yPx + dy * frac;
        const speedRadius = Math.min(30, Math.max(20, baseRadius + distPx * 0.04));
        pushPoint(ix / rect.width, iy / rect.height, speedRadius, nowSec);
      }

      lastPos = { xPx, yPx, ts: nowMs };
      ensureLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      handleMove(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        handleMove(touch.clientX, touch.clientY);
      }
    };

    const onTouchEnd = () => {
      lastPos = null;
    };

    const onResize = () => {
      if (isVisible) drawFrame();
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (isVisible) drawFrame();
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) {
          ensureLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    if (useWebGL && gl && glPaperTex) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const uploadPaper = () => {
        if (disposed || imageLoaded) return;
        texWidth = img.naturalWidth || 1920;
        texHeight = img.naturalHeight || 1080;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, glPaperTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        imageLoaded = true;
        setCanvasReady(true);
        drawFrame();
      };
      img.onerror = () => {
        // Fallback gracefully to original hero <img> if WebGL texture fails to load
        useWebGL = false;
        setCanvasReady(false);
      };
      img.onload = uploadPaper;
      img.src = imageSrc;
      if (img.complete && img.naturalWidth > 0) {
        uploadPaper();
      }
    } else {
      setCanvasReady(true);
    }

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });
    container.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('resize', onResize);
    reducedMotionQuery.addEventListener('change', onReducedMotionChange);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', onResize);
      reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
      if (gl) {
        if (glPaperTex) gl.deleteTexture(glPaperTex);
        if (glMaskTex) gl.deleteTexture(glMaskTex);
        if (glBuffer) gl.deleteBuffer(glBuffer);
        if (glProgram) gl.deleteProgram(glProgram);
        if (glVert) gl.deleteShader(glVert);
        if (glFrag) gl.deleteShader(glFrag);
      }
    };
  }, [imageSrc, containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${
        canvasReady ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
