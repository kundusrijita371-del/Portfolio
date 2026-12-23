import * as THREE from 'three';

export class RoomCameraController {
  constructor(camera, domElement, onElevationChange) {
    this.camera = camera;
    this.domElement = domElement;
    this.onElevationChange = onElevationChange;

    this.pos = new THREE.Vector3(0.3, 2.45, 3.8);
    this.target = new THREE.Vector3(0, 1.55, -0.4);
    this.desiredPos = this.pos.clone();
    this.desiredTarget = this.target.clone();

    this.keys = new Set();
    this.dpadMove = { x: 0, y: 0 };
    this.isDragging = false;
    this.hasDragged = false;
    this.pointerDownPos = { x: 0, y: 0 };
    this.lastPointer = { x: 0, y: 0 };
    this.velYaw = 0;
    this.velPitch = 0;

    this.flyAnim = null;
    this.lastElevLabel = '';

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (document.querySelector('dialog[open]')) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(e.key)) {
        this.keys.add(e.key.toLowerCase());
        this.flyAnim = null;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    this.domElement.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.hasDragged = false;
      this.velYaw = 0;
      this.velPitch = 0;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.flyAnim = null;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      const totalDx = e.clientX - this.pointerDownPos.x;
      const totalDy = e.clientY - this.pointerDownPos.y;
      const dragThreshold = e.pointerType === 'touch' ? 10 : 5;
      if (Math.hypot(totalDx, totalDy) > dragThreshold) {
        this.hasDragged = true;
      }
      this.lastPointer = { x: e.clientX, y: e.clientY };

      if (!this.hasDragged) return;

      const sensitivityX = e.pointerType === 'touch' ? 0.0046 : 0.0036;
      const sensitivityY = e.pointerType === 'touch' ? 0.0036 : 0.0028;
      const dyaw = -dx * sensitivityX;
      const dpitch = -dy * sensitivityY;

      this._rotateView(dyaw, dpitch);
      this.velYaw = dyaw;
      this.velPitch = dpitch;
    });

    const endDrag = () => {
      this.isDragging = false;
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    this.domElement.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.flyAnim = null;
        const forward = new THREE.Vector3().subVectors(this.desiredTarget, this.desiredPos).normalize();
        const step = -Math.sign(e.deltaY) * 0.45;
        this.desiredPos.addScaledVector(forward, step);
        this._clampBounds();
      },
      { passive: false }
    );
  }

  setDpad(x, y) {
    this.dpadMove.x = x;
    this.dpadMove.y = y;
    if (x !== 0 || y !== 0) {
      this.flyAnim = null;
      this.velYaw = 0;
      this.velPitch = 0;
    }
  }

  _rotateView(yawDelta, pitchDelta) {
    const offset = new THREE.Vector3().subVectors(this.desiredTarget, this.desiredPos);
    const sph = new THREE.Spherical().setFromVector3(offset);
    sph.theta += yawDelta;
    sph.phi = THREE.MathUtils.clamp(sph.phi + pitchDelta, 0.45, Math.PI - 0.45);
    offset.setFromSpherical(sph);
    this.desiredTarget.copy(this.desiredPos).add(offset);
  }

  _clampBounds() {
    const oldY = this.desiredPos.y;
    this.desiredPos.x = THREE.MathUtils.clamp(this.desiredPos.x, -11.6, 3.7);
    this.desiredPos.y = THREE.MathUtils.clamp(this.desiredPos.y, 1.05, 4.35);
    this.desiredPos.z = THREE.MathUtils.clamp(this.desiredPos.z, -2.9, 4.25);

    // Keep target vertical shift consistent when clamping Y
    const dy = this.desiredPos.y - oldY;
    this.desiredTarget.y += dy;
  }

  flyTo(posArr, targetArr) {
    this.velYaw = 0;
    this.velPitch = 0;
    this.flyAnim = {
      startPos: this.desiredPos.clone(),
      startTarget: this.desiredTarget.clone(),
      endPos: new THREE.Vector3(...posArr),
      endTarget: new THREE.Vector3(...targetArr),
      t: 0,
    };
  }

  update(dt) {
    // Apply smooth swipe momentum/inertia after releasing pointer
    if (!this.isDragging && !this.flyAnim) {
      if (Math.abs(this.velYaw) > 0.00005 || Math.abs(this.velPitch) > 0.00005) {
        this._rotateView(this.velYaw, this.velPitch);
        const decay = Math.exp(-5.2 * dt);
        this.velYaw *= decay;
        this.velPitch *= decay;
      } else {
        this.velYaw = 0;
        this.velPitch = 0;
      }
    }

    if (this.flyAnim) {
      this.flyAnim.t = Math.min(1, this.flyAnim.t + dt * 0.55);
      const t = this.flyAnim.t;
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.desiredPos.lerpVectors(this.flyAnim.startPos, this.flyAnim.endPos, ease);
      this.desiredTarget.lerpVectors(this.flyAnim.startTarget, this.flyAnim.endTarget, ease);
      if (this.flyAnim.t >= 1) this.flyAnim = null;
    } else {
      let h = this.dpadMove.x;
      let v = this.dpadMove.y;
      if (this.keys.has('arrowleft') || this.keys.has('a')) h -= 1;
      if (this.keys.has('arrowright') || this.keys.has('d')) h += 1;
      if (this.keys.has('arrowup') || this.keys.has('w')) v += 1;
      if (this.keys.has('arrowdown') || this.keys.has('s')) v -= 1;

      if (h !== 0 || v !== 0) {
        const forward = new THREE.Vector3().subVectors(this.desiredTarget, this.desiredPos);
        forward.y = 0;
        if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
        forward.normalize();
        const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

        const moveSpeed = 1.85 * dt;
        const vertSpeed = 1.45 * dt;

        this.desiredPos.addScaledVector(right, h * moveSpeed);
        this.desiredTarget.addScaledVector(right, h * moveSpeed);

        this.desiredPos.y += v * vertSpeed;
        this.desiredTarget.y += v * vertSpeed;
        this._clampBounds();
      }
    }

    const damp = 1 - Math.exp(-4.2 * dt);
    this.pos.lerp(this.desiredPos, damp);
    this.target.lerp(this.desiredTarget, damp);

    this.camera.position.copy(this.pos);
    this.camera.lookAt(this.target);

    const elevLabel =
      this.pos.y >= 3.0 ? 'Upper Gallery' : this.pos.y <= 1.55 ? 'Floor Level' : 'Desk Level';
    if (elevLabel !== this.lastElevLabel) {
      this.lastElevLabel = elevLabel;
      this.onElevationChange?.(elevLabel);
    }
  }
}
