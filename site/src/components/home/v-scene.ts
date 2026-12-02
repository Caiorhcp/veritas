import { BoxGeometry, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Raycaster, Scene, Vector2, WebGLRenderer } from "three";
import { isPoint, MARK_BLOCKS } from "@/components/Logo";

type Block = { mesh: Mesh; home: [number, number, number]; from: [number, number, number]; spin: [number, number]; delay: number; lift: number };

const ease = (t: number) => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3;
const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888";

/** Os sete módulos do V em 3D: chegam espalhados, se montam e se inclinam para o ponteiro. Toque desmonta e monta de novo. */
export function mountScene(canvas: HTMLCanvasElement, host: HTMLElement, onFirstFrame: () => void): () => void {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 100);
  camera.position.set(0, 0, 15);
  scene.add(new HemisphereLight(0xffffff, 0x333333, 2.4));
  const sun = new DirectionalLight(0xffffff, 2.8);
  sun.position.set(4, 6, 8);
  scene.add(sun);

  const group = new Group();
  scene.add(group);
  const geo = new BoxGeometry(0.875, 0.875, 0.875);
  const ink = new MeshStandardMaterial({ roughness: 0.62 });
  const point = new MeshStandardMaterial({ roughness: 0.5 });
  const paint = () => {
    // no tema claro o grafite puro vira silhueta: clareia um pouco para as faces aparecerem
    ink.color = new Color(css("--block")).lerp(new Color(0xffffff), document.documentElement.dataset.theme === "light" ? 0.14 : 0);
    point.color = new Color(css("--signal"));
  };
  paint();

  const scatter = (): [number, number, number] => [(Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7, (Math.random() - 0.3) * 6];
  const blocks: Block[] = MARK_BLOCKS.map((b, i) => {
    const mesh = new Mesh(geo, isPoint(b) ? point : ink);
    group.add(mesh);
    return { mesh, home: [b[0] - 2, 1.5 - b[1], 0], from: scatter(), spin: [Math.random() * 4 - 2, Math.random() * 4 - 2], delay: i * 0.07, lift: 0 };
  });

  let start = performance.now();
  let awakeUntil = start + 4000;
  const target = new Vector2(0, 0);
  const tilt = new Vector2(0, 0);
  const ray = new Raycaster();
  const ndc = new Vector2(9, 9);
  let hovered: Mesh | null = null;

  const wake = (ms = 2500) => {
    awakeUntil = Math.max(awakeUntil, performance.now() + ms);
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };
  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    target.set(ndc.x, ndc.y);
    wake();
  };
  const onLeave = () => {
    target.set(0, 0);
    ndc.set(9, 9);
    wake();
  };
  const onTap = () => {
    for (const b of blocks) {
      b.from = scatter();
      b.spin = [Math.random() * 4 - 2, Math.random() * 4 - 2];
    }
    start = performance.now();
    wake(3500);
  };
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);
  host.addEventListener("click", onTap);

  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    wake(100);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let visible = true;
  let raf = 0;
  let first = true;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake(600);
  });
  io.observe(host);
  const themes = new MutationObserver(() => {
    paint();
    wake(100);
  });
  themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  function frame(now: number) {
    raf = 0;
    const t = (now - start) / 1000;
    tilt.lerp(target, 0.08);
    group.rotation.set(0.32 - tilt.y * 0.35, -0.5 + tilt.x * 0.5, 0);
    ray.setFromCamera(ndc, camera);
    hovered = (ray.intersectObjects(group.children, false)[0]?.object as Mesh) ?? null;
    for (const b of blocks) {
      const k = ease((t - b.delay) / 1.4);
      b.lift += ((b.mesh === hovered ? 0.6 : 0) - b.lift) * 0.15;
      const bob = Math.sin(now / 900 + b.home[0]) * 0.04;
      b.mesh.position.set(b.from[0] + (b.home[0] - b.from[0]) * k, b.from[1] + (b.home[1] - b.from[1]) * k + bob, b.from[2] + (b.home[2] - b.from[2]) * k + b.lift);
      b.mesh.rotation.set(b.spin[0] * (1 - k), b.spin[1] * (1 - k), 0);
    }
    renderer.render(scene, camera);
    if (first) {
      first = false;
      onFirstFrame();
    }
    // dorme quando nada se mexe; acorda com o ponteiro, o toque, o tema ou a volta à tela
    if (visible && !document.hidden && now < awakeUntil) raf = requestAnimationFrame(frame);
  }
  resize();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    themes.disconnect();
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    host.removeEventListener("click", onTap);
    geo.dispose();
    ink.dispose();
    point.dispose();
    renderer.dispose();
  };
}
