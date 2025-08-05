// 3D Avatar for ISL Converter Extension
class ISLAvatar {
  constructor(container) {
    this.container = container;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.avatar = null;
    this.isPlaying = false;
    this.animationSequence = [];
    this.currentFrame = 0;
    
    this.init();
  }
  
  init() {
    if (!window.THREE) {
      console.error('Three.js not loaded');
      return;
    }
    
    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);
    
    // Camera setup
    this.camera = new THREE.PerspectiveCamera(75, 300 / 200, 0.1, 1000);
    this.camera.position.set(0, 0, 5);
    
    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(300, 200);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);
    
    // Create avatar
    this.createAvatar();
    
    // Start animation loop
    this.animate();
  }
  
  createAvatar() {
    this.avatar = new THREE.Group();
    
    // Head
    const headGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const headMaterial = new THREE.MeshLambertMaterial({ color: 0xffdbac });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.5;
    head.castShadow = true;
    this.avatar.add(head);
    
    // Body
    const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.4, 1.0, 8);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x4a90e2 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.5;
    body.castShadow = true;
    this.avatar.add(body);
    
    // Arms
    const armGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.8, 8);
    const armMaterial = new THREE.MeshLambertMaterial({ color: 0xffdbac });
    
    const leftArm = new THREE.Mesh(armGeometry, armMaterial);
    leftArm.position.set(-0.5, 0.6, 0);
    leftArm.rotation.z = 0.2;
    leftArm.castShadow = true;
    leftArm.name = 'leftArm';
    this.avatar.add(leftArm);
    
    const rightArm = new THREE.Mesh(armGeometry, armMaterial);
    rightArm.position.set(0.5, 0.6, 0);
    rightArm.rotation.z = -0.2;
    rightArm.castShadow = true;
    rightArm.name = 'rightArm';
    this.avatar.add(rightArm);
    
    // Hands
    const handGeometry = new THREE.SphereGeometry(0.1, 12, 12);
    const handMaterial = new THREE.MeshLambertMaterial({ color: 0xffdbac });
    
    const leftHand = new THREE.Mesh(handGeometry, handMaterial);
    leftHand.position.set(-0.7, 0.2, 0);
    leftHand.castShadow = true;
    leftHand.name = 'leftHand';
    this.avatar.add(leftHand);
    
    const rightHand = new THREE.Mesh(handGeometry, handMaterial);
    rightHand.position.set(0.7, 0.2, 0);
    rightHand.castShadow = true;
    rightHand.name = 'rightHand';
    this.avatar.add(rightHand);
    
    this.scene.add(this.avatar);
  }
  
  animate() {
    requestAnimationFrame(() => this.animate());
    this.renderer.render(this.scene, this.camera);
  }
  
  async playAnimation(animationSequence) {
    if (!animationSequence || animationSequence.length === 0) {
      this.resetPose();
      return;
    }
    
    this.animationSequence = animationSequence;
    this.isPlaying = true;
    
    for (let i = 0; i < animationSequence.length; i++) {
      if (!this.isPlaying) break;
      
      const frame = animationSequence[i];
      await this.animateFrame(frame);
      await this.delay(1000); // 1 second per sign
    }
    
    this.isPlaying = false;
    this.resetPose();
  }
  
  async animateFrame(frame) {
    if (!this.avatar) return;
    
    const leftHand = this.avatar.getObjectByName('leftHand');
    const rightHand = this.avatar.getObjectByName('rightHand');
    const leftArm = this.avatar.getObjectByName('leftArm');
    const rightArm = this.avatar.getObjectByName('rightArm');
    
    if (!leftHand || !rightHand || !leftArm || !rightArm) return;
    
    // Animate based on sign data
    switch (frame.location || 'neutral_space') {
      case 'forehead':
        this.animateToPosition(leftHand, { x: -0.3, y: 1.3, z: 0.2 });
        this.animateToPosition(rightHand, { x: 0.3, y: 1.3, z: 0.2 });
        this.animateToRotation(leftArm, { z: -0.5 });
        this.animateToRotation(rightArm, { z: 0.5 });
        break;
        
      case 'chest':
        this.animateToPosition(leftHand, { x: -0.3, y: 0.8, z: 0.2 });
        this.animateToPosition(rightHand, { x: 0.3, y: 0.8, z: 0.2 });
        this.animateToRotation(leftArm, { z: 0 });
        this.animateToRotation(rightArm, { z: 0 });
        break;
        
      case 'neutral_space':
      default:
        this.animateToPosition(leftHand, { x: -0.7, y: 0.2, z: 0 });
        this.animateToPosition(rightHand, { x: 0.7, y: 0.2, z: 0 });
        this.animateToRotation(leftArm, { z: 0.2 });
        this.animateToRotation(rightArm, { z: -0.2 });
        break;
    }
    
    // Add movement animation
    if (frame.movement === 'wave') {
      await this.waveAnimation(rightHand);
    } else if (frame.movement === 'circular') {
      await this.circularAnimation(leftHand, rightHand);
    }
  }
  
  animateToPosition(object, targetPosition, duration = 500) {
    const startPosition = { ...object.position };
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = this.easeInOutQuad(progress);
      
      object.position.x = startPosition.x + (targetPosition.x - startPosition.x) * eased;
      object.position.y = startPosition.y + (targetPosition.y - startPosition.y) * eased;
      object.position.z = startPosition.z + (targetPosition.z - startPosition.z) * eased;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    animate();
  }
  
  animateToRotation(object, targetRotation, duration = 500) {
    const startRotation = { ...object.rotation };
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = this.easeInOutQuad(progress);
      
      if (targetRotation.x !== undefined) {
        object.rotation.x = startRotation.x + (targetRotation.x - startRotation.x) * eased;
      }
      if (targetRotation.y !== undefined) {
        object.rotation.y = startRotation.y + (targetRotation.y - startRotation.y) * eased;
      }
      if (targetRotation.z !== undefined) {
        object.rotation.z = startRotation.z + (targetRotation.z - startRotation.z) * eased;
      }
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    animate();
  }
  
  async waveAnimation(hand) {
    const originalY = hand.position.y;
    for (let i = 0; i < 3; i++) {
      this.animateToPosition(hand, { x: hand.position.x, y: originalY + 0.2, z: hand.position.z }, 200);
      await this.delay(200);
      this.animateToPosition(hand, { x: hand.position.x, y: originalY, z: hand.position.z }, 200);
      await this.delay(200);
    }
  }
  
  async circularAnimation(leftHand, rightHand) {
    const radius = 0.3;
    const steps = 8;
    const centerX = 0;
    const centerY = 0.8;
    
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius * 0.5;
      
      this.animateToPosition(leftHand, { x: x - 0.2, y: y, z: 0.1 }, 100);
      this.animateToPosition(rightHand, { x: x + 0.2, y: y, z: 0.1 }, 100);
      await this.delay(100);
    }
  }
  
  resetPose() {
    if (!this.avatar) return;
    
    const leftHand = this.avatar.getObjectByName('leftHand');
    const rightHand = this.avatar.getObjectByName('rightHand');
    const leftArm = this.avatar.getObjectByName('leftArm');
    const rightArm = this.avatar.getObjectByName('rightArm');
    
    if (leftHand) this.animateToPosition(leftHand, { x: -0.7, y: 0.2, z: 0 });
    if (rightHand) this.animateToPosition(rightHand, { x: 0.7, y: 0.2, z: 0 });
    if (leftArm) this.animateToRotation(leftArm, { z: 0.2 });
    if (rightArm) this.animateToRotation(rightArm, { z: -0.2 });
  }
  
  stopAnimation() {
    this.isPlaying = false;
  }
  
  easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }
  
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  dispose() {
    if (this.renderer) {
      if (this.container && this.renderer.domElement) {
        this.container.removeChild(this.renderer.domElement);
      }
      this.renderer.dispose();
    }
  }
}