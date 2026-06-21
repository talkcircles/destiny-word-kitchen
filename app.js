/**
 * Word Kitchen Game Logic
 * 1. Particle Canvas Engine (Visual Cauldron Sparks)
 * 2. Audio Engine (Web Audio API Synthesizers)
 * 3. Game State & pantry selection handlers
 * 4. Challenge System & Mascot Reviews
 */

// --- PARTICLE ENGINE ---
const canvas = document.getElementById('sparkle-canvas');
const ctx = canvas.getContext('2d');

let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
  constructor(x, y, color = '#ffffff', shape = 'star') {
    this.x = x;
    this.y = y;
    this.color = color;
    this.shape = shape;
    
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 6 + 3;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed - Math.random() * 4; // drift upward
    
    this.size = Math.random() * 12 + 6;
    this.alpha = 1.0;
    this.decay = Math.random() * 0.02 + 0.015;
    this.angle = Math.random() * Math.PI * 2;
    this.spin = (Math.random() - 0.5) * 0.12;
    this.gravity = 0.12;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.vx *= 0.98;
    this.angle += this.spin;
    this.alpha -= this.decay;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;

    ctx.beginPath();
    if (this.shape === 'star') {
      this.drawStarPath(0, 0, 5, this.size, this.size / 2);
    } else if (this.shape === 'heart') {
      this.drawHeartPath(0, 0, this.size);
    } else if (this.shape === 'bubble') {
      ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.arc(0, 0, this.size / 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.closePath();
    if (this.shape !== 'bubble') {
      ctx.fill();
    }
    ctx.restore();
  }

  drawStarPath(cx, cy, spikes, outerRadius, innerRadius) {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    let step = Math.PI / spikes;

    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
  }

  drawHeartPath(x, y, size) {
    const w = size;
    const h = size;
    ctx.moveTo(x, y - h / 4);
    ctx.bezierCurveTo(x, y - h / 2, x - w / 2, y - h / 2, x - w / 2, y - h / 4);
    ctx.bezierCurveTo(x - w / 2, y + h / 8, x, y + h / 3, x, y + h / 2);
    ctx.bezierCurveTo(x, y + h / 3, x + w / 2, y + h / 8, x + w / 2, y - h / 4);
    ctx.bezierCurveTo(x + w / 2, y - h / 2, x, y - h / 2, x, y - h / 4);
  }
}

function spawnParticles(x, y, color = '#ffffff', count = 10, forceShape = null) {
  const shapes = ['star', 'heart', 'bubble', 'sparkle'];
  for (let i = 0; i < count; i++) {
    const shape = forceShape || shapes[Math.floor(Math.random() * shapes.length)];
    particles.push(new Particle(x, y, color, shape));
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    if (particles[i].alpha <= 0) {
      particles.splice(i, 1);
    } else {
      particles[i].draw();
    }
  }
  requestAnimationFrame(animateParticles);
}
requestAnimationFrame(animateParticles);

// Idle cauldron bubbling particles
setInterval(() => {
  const cauldron = document.getElementById('cauldron');
  if (!cauldron) return;
  
  const rect = cauldron.getBoundingClientRect();
  const liquidX = rect.left + rect.width / 2 + (Math.random() - 0.5) * rect.width * 0.6;
  const liquidY = rect.top + rect.height * 0.25 + (Math.random() - 0.5) * 8;
  
  // Random color theme
  const colors = ['#34d399', '#60a5fa', '#fcd34d', '#f472b6'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  
  // Spawn 1 idle bubble
  spawnParticles(liquidX, liquidY, color, 1, 'bubble');
}, 400);


// --- AUDIO ENGINE ---
let audioCtx = null;
let masterGain = null;

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.4, audioCtx.currentTime);
  masterGain.connect(audioCtx.destination);
}

function playBubblePop() {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(200, now);
  osc.frequency.exponentialRampToValueAtTime(1000, now + 0.05);
  
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.2, now + 0.005);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  
  osc.connect(gainNode);
  gainNode.connect(masterGain);
  
  osc.start(now);
  osc.stop(now + 0.08);
}

// Boiling/Sizzling sound
function playBoilSound(duration) {
  initAudio();
  const now = audioCtx.currentTime;
  
  // Create noise source for sizzling
  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  
  const noiseSource = audioCtx.createBufferSource();
  noiseSource.buffer = buffer;
  
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(800, now);
  // Modulate filter frequency to sound like bubbling
  for (let t = 0; t < duration; t += 0.1) {
    filter.frequency.linearRampToValueAtTime(600 + Math.random() * 400, now + t);
  }
  
  const gainNode = audioCtx.createGain();
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.12, now + 0.1);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  
  noiseSource.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(masterGain);
  
  noiseSource.start(now);
  noiseSource.stop(now + duration);
  
  // Play minor bell tones during boil
  for (let d = 0.2; d < duration - 0.4; d += 0.4) {
    setTimeout(() => {
      const osc = audioCtx.createOscillator();
      const bellGain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 600 + Math.random() * 600;
      
      bellGain.gain.setValueAtTime(0, audioCtx.currentTime);
      bellGain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 0.02);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.3);
      
      osc.connect(bellGain);
      bellGain.connect(masterGain);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    }, d * 1000);
  }
}

// Success fanfare chord
function playSuccessFanfare() {
  initAudio();
  const now = audioCtx.currentTime;
  const notes = [261.63, 329.63, 392.00, 523.25, 659.25]; // C4, E4, G4, C5, E5
  
  notes.forEach((freq, idx) => {
    const delay = idx * 0.05;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + delay);
    
    gainNode.gain.setValueAtTime(0, now + delay);
    gainNode.gain.linearRampToValueAtTime(0.15, now + delay + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.6);
    
    osc.connect(gainNode);
    gainNode.connect(masterGain);
    
    osc.start(now + delay);
    osc.stop(now + delay + 0.7);
  });
}

// Challenge completed bell cascade
function playChallengeCompleted() {
  initAudio();
  const now = audioCtx.currentTime;
  const notes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]; // Pentatonic roll
  
  notes.forEach((freq, idx) => {
    const delay = idx * 0.04;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + delay);
    
    gainNode.gain.setValueAtTime(0, now + delay);
    gainNode.gain.linearRampToValueAtTime(0.18, now + delay + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.4);
    
    osc.connect(gainNode);
    gainNode.connect(masterGain);
    
    osc.start(now + delay);
    osc.stop(now + delay + 0.45);
  });
}


// --- GAME STATE & pantry selection handlers ---

let selectedAdj = null;
let selectedVerb = null;
let selectedNoun = null;

let currentChallenge = null;
let score = 0;
let isCooking = false;

// Color themes matching type
const colors = {
  adj: '#ff758f',
  verb: '#00f5d4',
  noun: '#ffd166'
};

// Word card button click handlers
document.querySelectorAll('.word-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    if (isCooking) return;
    
    const word = btn.getAttribute('data-word');
    const type = btn.getAttribute('data-type');
    
    playBubblePop();
    
    // Sparkles from button click
    const rect = btn.getBoundingClientRect();
    spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, colors[type], 6);
    
    if (type === 'adj') {
      // Toggle off previous active button
      document.querySelectorAll('.word-adj').forEach(b => b.classList.remove('active-adj'));
      if (selectedAdj === word) {
        selectedAdj = null;
        updatePlaceholder('adj', 'Describing Word');
      } else {
        selectedAdj = word;
        btn.classList.add('active-adj');
        updatePlaceholder('adj', word);
      }
    } else if (type === 'verb') {
      document.querySelectorAll('.word-verb').forEach(b => b.classList.remove('active-verb'));
      if (selectedVerb === word) {
        selectedVerb = null;
        updatePlaceholder('verb', 'Action Word');
      } else {
        selectedVerb = word;
        btn.classList.add('active-verb');
        updatePlaceholder('verb', word);
      }
    } else if (type === 'noun') {
      document.querySelectorAll('.word-noun').forEach(b => b.classList.remove('active-noun'));
      if (selectedNoun === word) {
        selectedNoun = null;
        updatePlaceholder('noun', 'Food Word');
      } else {
        selectedNoun = word;
        btn.classList.add('active-noun');
        updatePlaceholder('noun', word);
      }
    }
    
    checkCookAvailability();
  });
});

function updatePlaceholder(type, text) {
  const el = document.getElementById(`place-${type}`);
  if (!el) return;
  
  el.innerText = text;
  
  if (text === 'Describing Word' || text === 'Action Word' || text === 'Food Word') {
    el.classList.remove('filled', 'filled-adj', 'filled-verb', 'filled-noun');
  } else {
    el.classList.add('filled', `filled-${type}`);
  }
}

function checkCookAvailability() {
  const btnCook = document.getElementById('btn-cook');
  if (selectedAdj && selectedVerb && selectedNoun) {
    btnCook.removeAttribute('disabled');
  } else {
    btnCook.setAttribute('disabled', 'true');
  }
}

// Reset button
document.getElementById('btn-reset').addEventListener('click', () => {
  if (isCooking) return;
  
  playBubblePop();
  resetCauldron();
});

function resetCauldron() {
  selectedAdj = null;
  selectedVerb = null;
  selectedNoun = null;
  
  document.querySelectorAll('.word-btn').forEach(b => {
    b.classList.remove('active-adj', 'active-verb', 'active-noun');
  });
  
  updatePlaceholder('adj', 'Describing Word');
  updatePlaceholder('verb', 'Action Word');
  updatePlaceholder('noun', 'Food Word');
  
  checkCookAvailability();
}


// --- CHALLENGE SYSTEM & MASCOT REVIEWS ---

// Pre-defined challenges
const challenges = [
  { text: "Bake a Fluffy Pizza! 🍕", adj: "Fluffy", verb: "Bake", noun: "Pizza" },
  { text: "Stir a Sparkly Potion! 🧪", adj: "Sparkly", verb: "Stir", noun: "Potion" },
  { text: "Freeze a Giant Ice Cream! 🍦", adj: "Giant", verb: "Freeze", noun: "Ice Cream" },
  { text: "Sprinkle a Glowing Star! 🌟", adj: "Glowing", verb: "Sprinkle", noun: "Star" },
  { text: "Wiggle a Stinky Jelly! 🍮", adj: "Stinky", verb: "Wiggle", noun: "Jelly" },
  { text: "Shake a Cosmic Cupcake! 🧁", adj: "Cosmic", verb: "Shake", noun: "Cupcake" },
  { text: "Bake a Sweet Cookie! 🍪", adj: "Sweet", verb: "Bake", noun: "Cookie" },
  { text: "Stir a Magic Soup! 🥣", adj: "Magic", verb: "Stir", noun: "Soup" }
];

// Funny mascot adjectives reactions
const tasteReviews = {
  Sparkly: "It tastes like carbonated magic, fizzy sprite, and galaxy dust! ☄️",
  Stinky: "Ewww! It smells like stinky socks and muddy gym shoes! Double yuck! 🧦🤢",
  Cosmic: "Wow, it is floating and has tiny rings like Saturn around it! 🪐",
  Fluffy: "Mmm, it is super soft like a fluffy cloud and bounces like a pillow! ☁️",
  Glowing: "Ooh! It glows in the dark and makes your teeth shine purple! 💡",
  Sweet: "Yum! It is extremely sweet and sugary, like candy rainbows! 🍬",
  Magic: "Wow! It turned blue, then pink, and gave me rabbit ears! 🐰🔮",
  Giant: "Oh my, it is so huge we need a giant shovel to eat it! 🚜"
};

const actionWords = {
  Sprinkle: "sprinkled",
  Stir: "stirred",
  Bake: "baked",
  Shake: "shook up",
  Freeze: "froze",
  Wiggle: "wiggled"
};

// Generate random challenge
function generateChallenge() {
  let newChallenge;
  do {
    newChallenge = challenges[Math.floor(Math.random() * challenges.length)];
  } while (newChallenge === currentChallenge);
  
  currentChallenge = newChallenge;
  document.getElementById('challenge-text').innerText = currentChallenge.text;
}

// Chef Mascot Bubble speech updates
function updateChefSpeech(text) {
  document.getElementById('chef-bubble').innerText = text;
}

// Click mascot for funny bubbles
document.getElementById('mascot-container').addEventListener('click', () => {
  initAudio();
  playSuccessFanfare();
  
  const star = document.querySelector('.mascot-star');
  star.style.transform = 'scale(1.2) rotate(15deg)';
  setTimeout(() => { star.style.transform = ''; }, 200);
  
  const rect = star.getBoundingClientRect();
  spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, '#fbbf24', 15);
  
  const mascotLines = [
    "I'm Chef Star! Let's make some crazy meals!",
    "Does stinky pizza taste good? Only one way to find out!",
    "Click the recipe cards to choose your words, Destiny!",
    "You are doing a fantastic job, Chef Destiny!",
    "Let's win some stars! 🌟"
  ];
  updateChefSpeech(mascotLines[Math.floor(Math.random() * mascotLines.length)]);
});

// COOK button clicked
document.getElementById('btn-cook').addEventListener('click', () => {
  if (isCooking) return;
  isCooking = true;
  
  const btnCook = document.getElementById('btn-cook');
  btnCook.setAttribute('disabled', 'true');
  
  // Cauldron element refs
  const cauldron = document.getElementById('cauldron');
  const soupLiquid = document.getElementById('soup-liquid');
  
  cauldron.classList.add('cooking');
  
  // Change soup liquid color randomly during cooking
  const colorInterval = setInterval(() => {
    const colorHex = `hsl(${Math.random() * 360}, 75%, 45%)`;
    soupLiquid.setAttribute('fill', colorHex);
  }, 250);
  
  playBoilSound(1.8);
  updateChefSpeech("Cooking, boiling, stirring... 🍲 Sizzle Sizzle!");
  
  // Visual Cauldron Sparks during cooking
  const sparkInterval = setInterval(() => {
    const rect = cauldron.getBoundingClientRect();
    const x = rect.left + rect.width / 2 + (Math.random() - 0.5) * rect.width * 0.4;
    const y = rect.top + rect.height * 0.25;
    spawnParticles(x, y, `hsl(${Math.random() * 360}, 90%, 65%)`, 4);
  }, 100);

  setTimeout(() => {
    // Stop cooking phase animations/intervals
    clearInterval(colorInterval);
    clearInterval(sparkInterval);
    cauldron.classList.remove('cooking');
    
    // Set soup liquid color based on noun category
    let finalLiquidColor = '#10b981'; // green default
    if (selectedNoun === 'Potion') finalLiquidColor = '#a855f7'; // purple
    else if (selectedNoun === 'Pizza') finalLiquidColor = '#f97316'; // orange
    else if (selectedNoun === 'Cookie' || selectedNoun === 'Cupcake') finalLiquidColor = '#fb7185'; // pink
    else if (selectedNoun === 'Ice Cream' || selectedNoun === 'Jelly') finalLiquidColor = '#38bdf8'; // light blue
    else if (selectedNoun === 'Star') finalLiquidColor = '#facc15'; // yellow
    
    soupLiquid.setAttribute('fill', finalLiquidColor);
    
    // Success fanfare
    playSuccessFanfare();
    
    // Massive particle explosion from cauldron center
    const rect = cauldron.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height * 0.25;
    
    spawnParticles(centerX, centerY, colors.adj, 12, 'star');
    spawnParticles(centerX, centerY, colors.verb, 12, 'bubble');
    spawnParticles(centerX, centerY, colors.noun, 12, 'heart');
    
    // Evaluate Recipe
    const recipeString = `You ${actionWords[selectedVerb]} a ${selectedAdj} ${selectedNoun}!`;
    const review = tasteReviews[selectedAdj] || "It smells super delicious!";
    
    let chefResponse = `✨ Done! ${recipeString} ${review}`;
    
    // Verify Challenge
    const isChallengeSuccess = 
      selectedAdj === currentChallenge.adj &&
      selectedVerb === currentChallenge.verb &&
      selectedNoun === currentChallenge.noun;
      
    if (isChallengeSuccess) {
      setTimeout(() => {
        playChallengeCompleted();
        score += 1;
        document.getElementById('score-val').innerText = score;
        
        // Extra winner sparks
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            spawnParticles(centerX, centerY + (Math.random() - 0.5) * 50, '#38bdf8', 12);
          }, i * 150);
        }
        
        chefResponse = `🏆 AMAZING, Destiny! You completed the challenge: "${currentChallenge.text}". Here is a golden star! 🌟`;
        updateChefSpeech(chefResponse);
        generateChallenge();
      }, 800);
    } else {
      updateChefSpeech(chefResponse);
    }
    
    // Allow actions again
    isCooking = false;
    resetCauldron();
  }, 1800);
});

// Start Game
generateChallenge();
