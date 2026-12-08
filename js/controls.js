import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./physics.js";

export class InputController {
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.justPressed = new Set();

    this.mouse = {
      x: CANVAS_WIDTH * 0.5,
      y: CANVAS_HEIGHT * 0.5,
      down: false,
      justDown: false,
      justUp: false,
      dragging: false
    };

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onMouseDown = this._handleMouseDown.bind(this);
    this._onMouseMove = this._handleMouseMove.bind(this);
    this._onMouseUp = this._handleMouseUp.bind(this);
    this._onBlur = this._handleBlur.bind(this);

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("blur", this._onBlur);
    canvas.addEventListener("mousedown", this._onMouseDown);
    window.addEventListener("mousemove", this._onMouseMove);
    window.addEventListener("mouseup", this._onMouseUp);
  }

  _toCanvasCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return { x: CANVAS_WIDTH * 0.5, y: CANVAS_HEIGHT * 0.5 };
    }
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT
    };
  }

  _handleKeyDown(e) {
    const code = e.code;
    if (
      code === "Space" ||
      code === "Tab" ||
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight"
    ) {
      e.preventDefault();
    }
    if (!this.keysDown.has(code)) {
      this.justPressed.add(code);
    }
    this.keysDown.add(code);
  }

  _handleKeyUp(e) {
    this.keysDown.delete(e.code);
  }

  _handleMouseDown(e) {
    if (e.button !== 0) return;
    const pt = this._toCanvasCoords(e.clientX, e.clientY);
    this.mouse.x = pt.x;
    this.mouse.y = pt.y;
    this.mouse.down = true;
    this.mouse.justDown = true;
    this.mouse.dragging = true;
  }

  _handleMouseMove(e) {
    const pt = this._toCanvasCoords(e.clientX, e.clientY);
    this.mouse.x = pt.x;
    this.mouse.y = pt.y;
  }

  _handleMouseUp(e) {
    if (e.button !== 0) return;
    const pt = this._toCanvasCoords(e.clientX, e.clientY);
    this.mouse.x = pt.x;
    this.mouse.y = pt.y;
    this.mouse.down = false;
    this.mouse.justUp = true;
    this.mouse.dragging = false;
  }

  _handleBlur() {
    this.keysDown.clear();
    this.justPressed.clear();
    this.mouse.down = false;
    this.mouse.dragging = false;
  }

  isLeft() {
    return this.keysDown.has("KeyA") || this.keysDown.has("ArrowLeft");
  }

  isRight() {
    return this.keysDown.has("KeyD") || this.keysDown.has("ArrowRight");
  }

  isJumpHeld() {
    return (
      this.keysDown.has("KeyW") ||
      this.keysDown.has("ArrowUp") ||
      this.keysDown.has("Space")
    );
  }

  wasJumpPressed() {
    return (
      this.justPressed.has("KeyW") ||
      this.justPressed.has("ArrowUp") ||
      this.justPressed.has("Space")
    );
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  endFrame() {
    this.justPressed.clear();
    this.mouse.justDown = false;
    this.mouse.justUp = false;
  }

  destroy() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("blur", this._onBlur);
    this.canvas.removeEventListener("mousedown", this._onMouseDown);
    window.removeEventListener("mousemove", this._onMouseMove);
    window.removeEventListener("mouseup", this._onMouseUp);
  }
}
