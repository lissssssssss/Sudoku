export default class SceneManager {
  constructor() {
    this.scenes = {};
    this.currentScene = null;
    this.ctx = null;
  }

  init(ctx) {
    this.ctx = ctx;
  }

  register(name, scene) {
    this.scenes[name] = scene;
    scene.manager = this;
  }

  switchTo(name, params = {}) {
    if (this.currentScene) {
      this.currentScene.onExit();
    }
    this.currentScene = this.scenes[name];
    if (this.currentScene) {
      this.currentScene.onEnter(params);
    }
  }

  current() {
    return this.currentScene;
  }

  update() {
    if (this.currentScene) {
      this.currentScene.update();
    }
  }

  render() {
    if (this.currentScene) {
      this.currentScene.render(this.ctx);
    }
  }

  onTouchStart(x, y) {
    if (this.currentScene) {
      this.currentScene.onTouchStart(x, y);
    }
  }

  onTouchEnd(x, y) {
    if (this.currentScene) {
      this.currentScene.onTouchEnd(x, y);
    }
  }
}
