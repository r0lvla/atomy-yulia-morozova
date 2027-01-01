import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Rotate3d, Sparkles } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

const AMPOULE_IMG_URL = 'https://image.atomy.ru/480_480/RU/goods/R00227/org/634/250523000041634.png';
const HAIROIL_IMG_URL = 'https://image.atomy.ru/480_480/RU/goods/R00681/org/497/250523000042497.jpg';

/**
 * Hero3D showcase supporting default R00227 ampoule and active `heroPromo`
 * 3D scenes (`newyear2027`, `hairoil`). Uses official product photos as 2D fallback.
 */
export default function Hero3D({ onJumpToCatalog, onOpenPromo }) {
  const canvasRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  const promo = siteConfig.heroPromo;
  const isPromoActive = Boolean(promo?.enabled);
  const isNewYear = Boolean(isPromoActive && promo.modelId === 'newyear2027');
  const isHairOil = Boolean(isPromoActive && promo.modelId === 'hairoil');

  useEffect(() => {
    if (!siteConfig.features.enableHero3D) {
      setFallback(true);
      return undefined;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setFallback(true);
      return undefined;
    }

    let disposed = false;
    let rafId = 0;
    let cleanup = null;

    (async () => {
      try {
        const THREE = await import('three');
        const canvas = canvasRef.current;
        if (!canvas || disposed) return;

        const renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
          powerPreference: 'low-power',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = isNewYear ? 1.12 : 1.06;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // --- Branch 1: Festive New Year 2027 Promo Scene ---
        if (isNewYear) {
          const { buildNewYear2027Scene } = await import('./hero3d/models/newYear2027.js');
          if (disposed) {
            renderer.dispose();
            return;
          }
          const built = buildNewYear2027Scene(THREE, renderer, canvas);
          const animateNY = () => {
            if (disposed) return;
            built.update();
            renderer.render(built.scene, built.camera);
            rafId = requestAnimationFrame(animateNY);
          };
          animateNY();
          cleanup = () => {
            cancelAnimationFrame(rafId);
            built.dispose();
            renderer.dispose();
          };
          return;
        }

        // --- Branch 1b: R00681 Hair Essential Oil Gift Promo Scene ---
        if (isHairOil) {
          const { buildHairOilPromoScene } = await import('./hero3d/models/hairOilPromo.js');
          if (disposed) {
            renderer.dispose();
            return;
          }
          const built = buildHairOilPromoScene(THREE, renderer, canvas);
          const animateOil = () => {
            if (disposed) return;
            built.update();
            renderer.render(built.scene, built.camera);
            rafId = requestAnimationFrame(animateOil);
          };
          animateOil();
          cleanup = () => {
            cancelAnimationFrame(rafId);
            built.dispose();
            renderer.dispose();
          };
          return;
        }

        // --- Branch 2: Default R00227 Absolute CellActive Ampoule Scene ---
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 45);
        camera.position.set(0.25, 1.95, 9.6);
        camera.lookAt(0.0, 0.28, 0);

        const resize = () => {
          const rect = canvas.getBoundingClientRect();
          const w = Math.max(1, rect.width);
          const h = Math.max(1, rect.height);
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();

        scene.add(new THREE.AmbientLight(0xeef7ff, 1.05));
        const hemi = new THREE.HemisphereLight(0xf6fbff, 0xa8d0e8, 0.95);
        scene.add(hemi);

        const key = new THREE.DirectionalLight(0xffffff, 1.55);
        key.position.set(-4.5, 5.5, 5.0);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.near = 1;
        key.shadow.camera.far = 20;
        key.shadow.bias = -0.0005;
        scene.add(key);

        const rimRight = new THREE.DirectionalLight(0x8cdbff, 1.25);
        rimRight.position.set(4.5, 2.2, 2.0);
        scene.add(rimRight);

        const backGlow = new THREE.DirectionalLight(0x3baeff, 1.15);
        backGlow.position.set(0.2, 1.2, -5.0);
        scene.add(backGlow);

        const stage = new THREE.Group();
        scene.add(stage);

        const plinth = new THREE.Mesh(
          new THREE.BoxGeometry(3.85, 0.28, 2.35),
          new THREE.MeshStandardMaterial({ color: 0xd0e3f0, roughness: 0.62, metalness: 0.02 })
        );
        plinth.position.set(0.05, -1.58, 0);
        plinth.receiveShadow = true;
        stage.add(plinth);

        const subPlinth = new THREE.Mesh(
          new THREE.BoxGeometry(1.42, 0.28, 1.38),
          new THREE.MeshStandardMaterial({ color: 0xc2d9ea, roughness: 0.58, metalness: 0.02 })
        );
        subPlinth.position.set(-0.72, -1.3, 0.22);
        subPlinth.receiveShadow = true;
        subPlinth.castShadow = true;
        stage.add(subPlinth);

        const texturesToDispose = [];
        const makeTex = (w, h, draw) => {
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          draw(ctx, w, h);
          const tex = new THREE.CanvasTexture(c);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          texturesToDispose.push(tex);
          return tex;
        };

        const bottlePrintTex = makeTex(768, 1024, (ctx, w, h) => {
          ctx.clearRect(0, 0, w, h);
          const cx = w / 2;
          ctx.strokeStyle = 'rgba(220, 244, 255, 0.88)';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(cx - 205, 200);
          ctx.lineTo(cx + 205, 200);
          ctx.moveTo(cx - 205, 396);
          ctx.lineTo(cx + 205, 396);
          ctx.stroke();

          ctx.textAlign = 'center';
          const grad = ctx.createLinearGradient(cx - 190, 0, cx + 190, 0);
          grad.addColorStop(0, 'rgba(248, 252, 255, 0.98)');
          grad.addColorStop(0.55, 'rgba(226, 244, 255, 0.94)');
          grad.addColorStop(1, 'rgba(190, 224, 252, 0.92)');
          ctx.fillStyle = grad;

          ctx.font = '500 76px Inter, Arial, sans-serif';
          ctx.fillText('A T O M Y', cx, 286);
          ctx.font = '500 68px Inter, Arial, sans-serif';
          ctx.fillText('ABSOLUTE', cx, 368);

          ctx.fillStyle = 'rgba(225, 244, 255, 0.92)';
          ctx.font = '500 46px Inter, Arial, sans-serif';
          ctx.fillText('CellActive', cx, 610);
          ctx.font = '500 58px Inter, Arial, sans-serif';
          ctx.fillText('AMPOULE', cx, 676);

          ctx.fillStyle = 'rgba(220, 242, 255, 0.86)';
          ctx.font = '400 28px Inter, Arial, sans-serif';
          ctx.fillText('An ampoule infused', cx, 750);
          ctx.fillText('with CellActive', cx, 786);
          ctx.fillText('delivers', cx, 822);
          ctx.fillText('a powerful effect', cx, 858);

          ctx.fillStyle = 'rgba(215, 238, 255, 0.88)';
          ctx.font = '500 30px Inter, Arial, sans-serif';
          ctx.fillText('1.4 FL. OZ.  40 mL', cx, 968);
        });

        const boxFrontTex = makeTex(768, 1536, (ctx, w, h) => {
          ctx.fillStyle = '#fbfcfd';
          ctx.fillRect(0, 0, w, h);
          const gold = '#9e7d4b';
          const cx = w / 2;

          ctx.strokeStyle = gold;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx - 216, 246);
          ctx.lineTo(cx + 216, 246);
          ctx.moveTo(cx - 216, 448);
          ctx.lineTo(cx + 216, 448);
          ctx.stroke();

          ctx.fillStyle = gold;
          ctx.textAlign = 'center';
          ctx.font = '500 76px Inter, Arial, sans-serif';
          ctx.fillText('A T O M Y', cx, 332);
          ctx.font = '500 68px Inter, Arial, sans-serif';
          ctx.fillText('ABSOLUTE', cx, 416);

          ctx.strokeStyle = '#b49058';
          ctx.lineWidth = 10;
          ctx.strokeRect(122, 698, w - 244, 572);

          ctx.fillStyle = '#9c7c4a';
          ctx.font = '600 50px Inter, Arial, sans-serif';
          ctx.fillText('CellActive', cx, 912);
          ctx.font = '500 60px Inter, Arial, sans-serif';
          ctx.fillText('AMPOULE', cx, 982);

          ctx.fillStyle = '#5e646c';
          ctx.font = '400 30px Inter, Arial, sans-serif';
          ctx.fillText('An ampoule infused', cx, 1086);
          ctx.fillText('with CellActive', cx, 1126);
          ctx.fillText('delivers', cx, 1166);
          ctx.fillText('a powerful effect', cx, 1206);

          ctx.fillStyle = '#8d7247';
          ctx.font = '500 34px Inter, Arial, sans-serif';
          ctx.fillText('1.4 FL. OZ.  40 mL', cx, 1418);
        });

        const boxSideTex = makeTex(512, 1536, (ctx, w, h) => {
          ctx.fillStyle = '#ebedf0';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#3c4043';
          ctx.font = '600 30px Inter, Arial, sans-serif';
          ctx.fillText('ATOMY ABSOLUTE', 44, 110);
          ctx.fillText('CELLACTIVE AMPOULE', 44, 148);
          ctx.font = '600 20px Inter, Arial, sans-serif';
          ctx.fillText('Ingredients', 44, 212);
          ctx.fillStyle = '#62676d';
          ctx.font = '400 13.5px Inter, Arial, sans-serif';
          const lines = [
            'CAMELLIA SINENSIS LEAF WATER, GLYCERIN,',
            'BETAINE, METHYLPROPANEDIOL, NIACINAMIDE,',
            'PROPANEDIOL, HYDROGENATED LECITHIN,',
            'DIOSCOREA JAPONICA ROOT EXTRACT,',
            'CENTELLA ASIATICA EXTRACT, FICUS CARICA',
            'FRUIT EXTRACT, ULMUS DAVIDIANA ROOT,',
            'AMARANTHUS CAUDATUS SEED EXTRACT,',
            'CERAMIDE NP, SODIUM HYALURONATE,',
            'ADENOSINE, PANTHENOL, SQUALANE,',
            'TOCOPHEROL, ALLANTOIN, BUTYLENE GLYCOL,',
            'CARBOMER, TROMETHAMINE, WATER',
          ];
          let y = 248;
          for (let i = 0; i < 58; i += 1) {
            ctx.fillText(lines[i % lines.length], 44, y);
            y += 20;
          }
        });

        const boxTopTex = makeTex(512, 512, (ctx, w, h) => {
          ctx.fillStyle = '#f8f9fb';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#b39567';
          ctx.textAlign = 'center';
          ctx.font = '500 38px Inter, Arial, sans-serif';
          ctx.fillText('CellActive', w / 2, h / 2 - 8);
          ctx.font = '400 42px Inter, Arial, sans-serif';
          ctx.fillText('AMPOULE', w / 2, h / 2 + 38);
        });

        const bottle = new THREE.Group();
        bottle.position.set(-0.72, -1.16, 0.22);
        stage.add(bottle);

        const heelPts = [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.49, 0.0),
          new THREE.Vector2(0.545, 0.045),
          new THREE.Vector2(0.56, 0.14),
          new THREE.Vector2(0.555, 0.22),
          new THREE.Vector2(0.45, 0.22),
          new THREE.Vector2(0.0, 0.18),
        ];
        const heel = new THREE.Mesh(
          new THREE.LatheGeometry(heelPts, 64),
          new THREE.MeshPhysicalMaterial({
            color: 0x003799,
            emissive: 0x001b5c,
            emissiveIntensity: 0.35,
            roughness: 0.12,
            metalness: 0.08,
            clearcoat: 1.0,
            clearcoatRoughness: 0.04,
          })
        );
        heel.castShadow = true;
        bottle.add(heel);

        const causticRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.495, 0.032, 16, 64),
          new THREE.MeshBasicMaterial({ color: 0x00c8ff, transparent: true, opacity: 0.55 })
        );
        causticRing.rotation.x = Math.PI / 2;
        causticRing.position.y = 0.21;
        bottle.add(causticRing);

        const essence = new THREE.Mesh(
          new THREE.CylinderGeometry(0.39, 0.485, 1.62, 56),
          new THREE.MeshStandardMaterial({
            color: 0x007bff,
            emissive: 0x005be0,
            emissiveIntensity: 0.48,
            roughness: 0.2,
            metalness: 0.08,
          })
        );
        essence.position.y = 1.02;
        bottle.add(essence);

        const pipette = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.032, 1.48, 16),
          new THREE.MeshStandardMaterial({
            color: 0xbde8ff,
            roughness: 0.25,
            transparent: true,
            opacity: 0.55,
          })
        );
        pipette.position.set(0.16, 1.12, 0.25);
        bottle.add(pipette);

        const glassPts = [
          new THREE.Vector2(0.555, 0.18),
          new THREE.Vector2(0.54, 0.58),
          new THREE.Vector2(0.505, 1.08),
          new THREE.Vector2(0.47, 1.56),
          new THREE.Vector2(0.445, 1.88),
          new THREE.Vector2(0.425, 1.94),
        ];
        const outerGlass = new THREE.Mesh(
          new THREE.LatheGeometry(glassPts, 64),
          new THREE.MeshPhysicalMaterial({
            color: 0x0076ff,
            roughness: 0.06,
            metalness: 0.04,
            transparent: true,
            opacity: 0.52,
            clearcoat: 1.0,
            clearcoatRoughness: 0.03,
            reflectivity: 1.0,
          })
        );
        outerGlass.castShadow = true;
        bottle.add(outerGlass);

        const printCone = new THREE.Mesh(
          new THREE.CylinderGeometry(0.468, 0.566, 1.56, 64, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
          new THREE.MeshBasicMaterial({
            map: bottlePrintTex,
            transparent: true,
            alphaTest: 0.04,
            depthWrite: true,
          })
        );
        printCone.position.y = 1.0;
        printCone.renderOrder = 3;
        bottle.add(printCone);

        const capPts = [];
        const yBot = 1.93;
        const yTop = 2.98;
        const rBot = 0.452;
        const rTop = 0.348;
        const ribCount = 22;
        const steps = ribCount * 4;
        for (let i = 0; i <= steps; i += 1) {
          const t = i / steps;
          const y = yBot + (yTop - yBot) * t;
          const baseR = rBot + (rTop - rBot) * t;
          const grooveMask = t > 0.04 && t < 0.94 ? 1 : 0;
          const ribOffset = grooveMask * Math.sin(t * ribCount * Math.PI * 2) * 0.0085;
          capPts.push(new THREE.Vector2(baseR + ribOffset, y));
        }
        capPts.push(new THREE.Vector2(0.344, 3.0));
        capPts.push(new THREE.Vector2(0.285, 3.0));
        capPts.push(new THREE.Vector2(0.28, 2.97));

        const whiteCap = new THREE.Mesh(
          new THREE.LatheGeometry(capPts, 72),
          new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.42, metalness: 0.04 })
        );
        whiteCap.castShadow = true;
        whiteCap.receiveShadow = true;
        bottle.add(whiteCap);

        const bezel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.282, 0.285, 0.036, 48),
          new THREE.MeshStandardMaterial({ color: 0xbcb9b4, roughness: 0.26, metalness: 0.85 })
        );
        bezel.position.y = 3.005;
        bottle.add(bezel);

        const domePts = [];
        for (let i = 0; i <= 14; i += 1) {
          const u = i / 14;
          const r = 0.268 * Math.sin(u * Math.PI * 0.5);
          const y = 3.01 + 0.055 * Math.cos(u * Math.PI * 0.5);
          domePts.push(new THREE.Vector2(r, y));
        }
        const pushBtn = new THREE.Mesh(
          new THREE.LatheGeometry(domePts.reverse(), 48),
          new THREE.MeshStandardMaterial({ color: 0xe9c9b4, roughness: 0.24, metalness: 0.68 })
        );
        bottle.add(pushBtn);

        const plainWhite = new THREE.MeshStandardMaterial({ color: 0xf0f2f5, roughness: 0.55, metalness: 0.02 });
        const boxMats = [
          new THREE.MeshStandardMaterial({ map: boxSideTex, roughness: 0.58, metalness: 0.02 }),
          plainWhite,
          new THREE.MeshStandardMaterial({ map: boxTopTex, roughness: 0.52, metalness: 0.02 }),
          plainWhite,
          new THREE.MeshStandardMaterial({ map: boxFrontTex, roughness: 0.5, metalness: 0.04 }),
          plainWhite,
        ];
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.52, 0.96), boxMats);
        box.position.set(0.68, -0.18, -0.18);
        box.rotation.y = -0.32;
        box.castShadow = true;
        box.receiveShadow = true;
        stage.add(box);

        let dragging = false;
        let lastX = 0;
        let targetRotY = 0.14;
        let rotY = 0.14;

        const onDown = (e) => {
          dragging = true;
          lastX = e.clientX;
        };
        const onMove = (e) => {
          if (!dragging) return;
          targetRotY += (e.clientX - lastX) * 0.011;
          lastX = e.clientX;
        };
        const onUp = () => {
          dragging = false;
        };
        const onScroll = () => {
          if (!dragging) targetRotY = 0.14 + Math.min(window.scrollY * 0.0014, 0.85);
        };

        canvas.addEventListener('pointerdown', onDown);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('resize', resize);
        window.addEventListener('scroll', onScroll, { passive: true });

        const clock = new THREE.Clock();
        const animate = () => {
          if (disposed) return;
          const t = clock.getElapsedTime();
          const idleSway = dragging ? 0 : Math.sin(t * 0.55) * 0.18;
          rotY += (targetRotY + idleSway - rotY) * 0.075;
          stage.rotation.y = rotY;
          renderer.render(scene, camera);
          rafId = requestAnimationFrame(animate);
        };
        animate();

        cleanup = () => {
          cancelAnimationFrame(rafId);
          canvas.removeEventListener('pointerdown', onDown);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('resize', resize);
          window.removeEventListener('scroll', onScroll);
          texturesToDispose.forEach((tx) => tx.dispose());
          renderer.dispose();
        };
      } catch {
        if (!disposed) setFallback(true);
      }
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [isNewYear, isHairOil]);

  const handleCta = () => {
    if (isPromoActive && promo.ctaTarget === '#promo' && onOpenPromo) {
      onOpenPromo();
      return;
    }
    onJumpToCatalog?.();
  };

  const visualThemeClass = isNewYear
    ? 'hero-visual--newyear'
    : isHairOil
      ? 'hero-visual--lavender'
      : '';
  const badgeThemeClass = isNewYear
    ? 'hero-visual__badge--newyear'
    : isHairOil
      ? 'hero-visual__badge--lavender'
      : '';
  const captionThemeClass = isNewYear
    ? 'hero-visual__caption--newyear'
    : isHairOil
      ? 'hero-visual__caption--lavender'
      : '';
  const btnThemeClass = isNewYear
    ? 'btn--gold-holo'
    : isHairOil
      ? 'btn--lavender'
      : 'btn--outline-blue';
  const iconColor = isNewYear ? '#f5cf6e' : isHairOil ? '#7b589c' : '#00b5ef';

  return (
    <div className={`hero-visual ${visualThemeClass}`}>
      <div className={`hero-visual__badge ${badgeThemeClass}`}>
        {fallback ? <Sparkles size={13} color={iconColor} /> : <Rotate3d size={13} color={iconColor} />}
        {isNewYear || isHairOil
          ? `${promo.badge} · покрутите 3D`
          : fallback
            ? 'Оригинал R00227'
            : 'Интерактивное 3D · R00227 · покрутите'}
      </div>

      {fallback ? (
        <div className="hero-fallback" style={{ padding: 0, width: '100%', height: '100%' }}>
          <img
            src={isHairOil ? HAIROIL_IMG_URL : isNewYear ? './assets/promo/hemohim-front.jpg' : AMPOULE_IMG_URL}
            alt={isPromoActive ? promo.title : 'Атоми Абсолют СеллАктив Ампула (R00227)'}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            referrerPolicy="no-referrer"
          />
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          className={`hero-visual__canvas ${isNewYear || isHairOil ? 'hero-visual__canvas--promo' : ''}`}
          aria-label={
            isHairOil
              ? 'Интерактивная 3D-модель Атоми Масло для волос (R00681) — подарок при заказе от 9 000 ₽'
              : isNewYear
                ? 'Интерактивная новогодняя 3D-витрина Atomy 2027: ёлка, Щелкунчик, ХемоХИМ, Ампула Absolute, Аляска Е-Омега 3'
                : 'Интерактивная 3D-модель Атоми Абсолют СеллАктив Ампула R00227'
          }
        />
      )}

      <div className={`hero-visual__caption ${captionThemeClass}`}>
        <div>
          <strong>{isPromoActive ? promo.title : 'Atomy Absolute CellActive Ampoule · R00227'}</strong>
          <span>{isPromoActive ? promo.subtitle : 'Официальный каталог с двумя ценами и баллами PV'}</span>
        </div>
        <button type="button" className={`btn btn--sm ${btnThemeClass}`} onClick={handleCta}>
          {isPromoActive ? promo.ctaLabel : 'В каталог'} <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
