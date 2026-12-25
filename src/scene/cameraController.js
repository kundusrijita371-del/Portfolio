import * as THREE from 'three';

export class RoomCameraController {
  constructor(camera, domElement, onElevationChange) {
    this.camera = camera;
    this.domElement = domElement;
    this.onElevationChange = onElevationChange;

    this.pos = new THREE.Vector3(0.3, 2.45, 3.8);
    this.desiredPos = this.pos.clone();

    // Explicit yaw/pitch angles for buttery-smooth 360° horizontal & vertical look
    this.yaw = 0;
    this.pitch = 0;
    this.desiredYaw = 0;
    this.desiredPitch = 0;
    this._setAnglesFromTarget(new THREE.Vector3(0, 1.55, -0.4));
    this.yaw = this.desiredYaw;
    this.pitch = this.desiredPitch;

    this.keys = new Set();
    this.dpadMove = { x: 0, y: 0 };
    this.isDragging = false;
    this.activePointerId = null;
    this.hasDragged = false;
    this.pointerDownPos = { x: 0, y: 0 };
    this.lastPointer = { x: 0, y: 0 };
    this.velYaw = 0;
    this.velPitch = 0;

    this.flyAnim = null;
    this.lastElevLabel = '';
    this._lookVec = new THREE.Vector3();

    this._bindEvents();
  }

  _setAnglesFromTarget(target) {
    const dir = new THREE.Vector3().subVectors(target, this.desiredPos).normalize();
    this.desiredYaw = Math.atan2(dir.x, -dir.z);
    this.desiredPitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(dir.y, -0.99, 0.99)), -1.15, 1.15);
  }

  _shortestAngleDelta(from, to) {
    let diff = (to - from + Math.PI) % (Math.PI * 2);
    if (diff < 0) diff += Math.PI * 2;
    return diff - Math.PI;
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
      if (this.activePointerId !== null) return;
      this.activePointerId = e.pointerId;
      this.isDragging = true;
      this.hasDragged = false;
      this.velYaw = 0;
      this.velPitch = 0;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.flyAnim = null;
      try {
        this.domElement.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unsupported
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging || e.pointerId !== this.activePointerId) return;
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

      // Drag left -> look right, Drag right -> look left (natural grab-the-room feel)
      const sensitivityX = e.pointerType === 'touch' ? 0.0048 : 0.0038;
      const sensitivityY = e.pointerType === 'touch' ? 0.0038 : 0.003;
      const dyaw = THREE.MathUtils.clamp(-dx * sensitivityX, -0.12, 0.12);
      const dpitch = THREE.MathUtils.clamp(-dy * sensitivityY, -0.09, 0.09);

      this.desiredYaw += dyaw;
      this.desiredPitch = THREE.MathUtils.clamp(this.desiredPitch + dpitch, -1.15, 1.15);

      // Smooth velocity average for silky swipe momentum on release
      this.velYaw = this.velYaw * 0.45 + dyaw * 0.55;
      this.velPitch = this.velPitch * 0.45 + dpitch * 0.55;
    });

    const endDrag = (e) => {
      if (e.pointerId !== this.activePointerId) return;
      this.isDragging = false;
      this.activePointerId = null;
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // Support both vertical zoom (deltaY) and Mac/trackpad horizontal swipe (deltaX)
    this.domElement.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.flyAnim = null;

        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.6) {
          const turn = THREE.MathUtils.clamp(e.deltaX * 0.0032, -0.09, 0.09);
          this.desiredYaw += turn;
          this.velYaw = this.velYaw * 0.4 + turn * 0.6;
          return;
        }

        const forward = new THREE.Vector3(
          Math.sin(this.desiredYaw) * Math.cos(this.desiredPitch),
          Math.sin(this.desiredPitch),
          -Math.cos(this.desiredYaw) * Math.cos(this.desiredPitch)
        );
        const step = THREE.MathUtils.clamp(-e.deltaY * 0.008, -0.45, 0.45);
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

  stepForward(distance = 1.6) {
    this.flyAnim = null;
    this.velYaw = 0;
    this.velPitch = 0;
    const forward = new THREE.Vector3(Math.sin(this.desiredYaw), 0, -Math.cos(this.desiredYaw));
    this.desiredPos.addScaledVector(forward, distance);
    this._clampBounds();
  }

  _clampBounds() {
    this.desiredPos.x = THREE.MathUtils.clamp(this.desiredPos.x, -11.6, 3.7);
    this.desiredPos.y = THREE.MathUtils.clamp(this.desiredPos.y, 1.05, 4.35);
    this.desiredPos.z = THREE.MathUtils.clamp(this.desiredPos.z, -2.9, 4.25);
  }

  flyTo(posArr, targetArr) {
    this.velYaw = 0;
    this.velPitch = 0;
    const endPos = new THREE.Vector3(...posArr);
    const endTarget = new THREE.Vector3(...targetArr);
    const dir = new THREE.Vector3().subVectors(endTarget, endPos).normalize();
    const endYaw = Math.atan2(dir.x, -dir.z);
    const endPitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(dir.y, -0.99, 0.99)), -1.15, 1.15);

    this.flyAnim = {
      startPos: this.desiredPos.clone(),
      endPos,
      startYaw: this.desiredYaw,
      deltaYaw: this._shortestAngleDelta(this.desiredYaw, endYaw),
      startPitch: this.desiredPitch,
      endPitch,
      t: 0,
    };
  }

  update(dt) {
    // Apply smooth swipe momentum/inertia after releasing pointer
    if (!this.isDragging && !this.flyAnim) {
      if (Math.abs(this.velYaw) > 0.0001 || Math.abs(this.velPitch) > 0.0001) {
        this.desiredYaw += this.velYaw;
        this.desiredPitch = THREE.MathUtils.clamp(this.desiredPitch + this.velPitch, -1.15, 1.15);
        const decay = Math.exp(-5.0 * dt);
        this.velYaw *= decay;
        this.velPitch *= decay;
      } else {
        this.velYaw = 0;
        this.velPitch = 0;
      }
    }

    if (this.flyAnim) {
      this.flyAnim.t = Math.min(1, this.flyAnim.t + dt * 0.58);
      const t = this.flyAnim.t;
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.desiredPos.lerpVectors(this.flyAnim.startPos, this.flyAnim.endPos, ease);
      this.desiredYaw = this.flyAnim.startYaw + this.flyAnim.deltaYaw * ease;
      this.desiredPitch = THREE.MathUtils.lerp(this.flyAnim.startPitch, this.flyAnim.endPitch, ease);
      if (this.flyAnim.t >= 1) this.flyAnim = null;
    } else {
      let h = this.dpadMove.x;
      let v = this.dpadMove.y;
      if (this.keys.has('arrowleft') || this.keys.has('a')) h -= 1;
      if (this.keys.has('arrowright') || this.keys.has('d')) h += 1;
      if (this.keys.has('arrowup') || this.keys.has('w')) v += 1;
      if (this.keys.has('arrowdown') || this.keys.has('s')) v -= 1;

      if (h !== 0 || v !== 0) {
        const right = new THREE.Vector3(Math.cos(this.desiredYaw), 0, Math.sin(this.desiredYaw));
        const moveSpeed = 2.0 * dt;
        const vertSpeed = 1.5 * dt;

        this.desiredPos.addScaledVector(right, h * moveSpeed);
        this.desiredPos.y += v * vertSpeed;
        this._clampBounds();
      }
    }

    const posDamp = 1 - Math.exp(-5.0 * dt);
    const angleDamp = 1 - Math.exp(-10.0 * dt);
    this.pos.lerp(this.desiredPos, posDamp);
    this.yaw += (this.desiredYaw - this.yaw) * angleDamp;
    this.pitch += (this.desiredPitch - this.pitch) * angleDamp;

    this._lookVec.set(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * Math.cos(this.pitch)
    );

    this.camera.position.copy(this.pos);
    this.camera.lookAt(
      this.pos.x + this._lookVec.x,
      this.pos.y + this._lookVec.y,
      this.pos.z + this._lookVec.z
    );

    const elevLabel =
      this.pos.y >= 3.0 ? 'Upper Gallery' : this.pos.y <= 1.55 ? 'Floor Level' : 'Desk Level';
    if (elevLabel !== this.lastElevLabel) {
      this.lastElevLabel = elevLabel;
      this.onElevationChange?.(elevLabel);
    }
  }
}
