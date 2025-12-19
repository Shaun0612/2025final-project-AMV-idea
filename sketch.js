let categories = [];
let particles = [];
let trail = [];
let layout = { scale: 1 };
let animStartTime;

function setup() {
  // 強制設定像素密度為 1，大幅提升大螢幕與高解析度螢幕的效能
  pixelDensity(1);
  createCanvas(windowWidth, windowHeight);
  animStartTime = millis();
  // 初始化靈感類別資料
  categories = [
    {
      title: "1. 節奏與視覺驅動",
      tips: [
        "• 節拍切換：利用鼓點或歌聲基準",
        "• 視覺享受：酷炫的特效及轉場",
        "• 沒想法：只要畫面夠酷就對了"
      ],
      x: 50, y: 150, w: 220, h: 250, color: color(100, 200, 255)
    },
    {
      title: "2. 敘事與意境引導",
      tips: [
        "• 起承轉合：建立明確故事結構",
        "• 情感堆砌：回憶堆疊與角色結合",
        "• 歌詞帶入：畫面與歌詞意境結合"
      ],
      x: 290, y: 150, w: 220, h: 250, color: color(255, 100, 150)
    },
    {
      title: "3. 無腦且高效的方案",
      tips: [
        "• 節省時間：直接使用 OP/ED \n\n 或者官方 PV 的畫面"
      ],
      x: 530, y: 150, w: 220, h: 250, color: color(150, 255, 100)
    }
  ];
  
  // 建立背景背景粒子
  for (let i = 0; i < 50; i++) {
    particles.push(new Particle());
  }
  
  // 初始調整版面位置
  updateLayout();
}

function draw() {
  background(20);
  
  // 計算動畫經過時間
  let t = millis() - animStartTime;
  
  // 1. 繪製背景特效
  for (let p of particles) {
    p.update();
    p.show();
  }
  
  // 2. 標題
  textAlign(CENTER, TOP);
  // 標題淡入：0~1500ms
  let titleAlpha = constrain(map(t, 0, 1500, 0, 255), 0, 255);
  fill(255, titleAlpha);
  textSize(32 * layout.scale);
  text("🎬 MAD 剪輯靈感快速方案", width/2, 40 * layout.scale);
  textSize(16 * layout.scale);


  // 3. 繪製互動卡片
  for (let i = 0; i < categories.length; i++) {
    let cat = categories[i];
    // 卡片依序淡入：每張卡片延遲 400ms，動畫持續 1200ms
    let startDelay = 500 + (i * 400);
    let cardAlpha = constrain(map(t, startDelay, startDelay + 1200, 0, 255), 0, 255);

    let isHover = mouseX > cat.x && mouseX < cat.x + cat.w && mouseY > cat.y && mouseY < cat.y + cat.h;
    
    // 卡片陰影與發光
    noStroke();
    if (isHover) {
      let glowAlpha = map(cardAlpha, 0, 255, 0, 50);
      fill(red(cat.color), green(cat.color), blue(cat.color), glowAlpha);
      rect(cat.x - 5 * layout.scale, cat.y - 5 * layout.scale, cat.w + 10 * layout.scale, cat.h + 10 * layout.scale, 15 * layout.scale);
      stroke(255, cardAlpha);
      strokeWeight(2);
    } else {
      noStroke();
    }
    
    // 主卡片
    fill(40, cardAlpha);
    rect(cat.x, cat.y, cat.w, cat.h, 10 * layout.scale);
    
    // 標題文字
    noStroke();
    textAlign(CENTER, TOP);
    fill(red(cat.color), green(cat.color), blue(cat.color), cardAlpha);
    textSize(20 * layout.scale);
    text(cat.title, cat.x + cat.w/2, cat.y + 20 * layout.scale);
    
    // 提示內容
    textAlign(LEFT);
    fill(240, cardAlpha);
    textSize(14 * layout.scale);
    let textY = cat.y + 70 * layout.scale;
    for (let tip of cat.tips) {
      text(tip, cat.x + 15, textY, cat.w - 30);
      textY += 60 * layout.scale;
    }
  }
  
  // 4. 鼠標特效 (拖尾 + 點擊) - 移至最上層
  if (dist(mouseX, mouseY, pmouseX, pmouseY) > 0) {
    for (let i = 0; i < 2; i++) {
      trail.push(new TrailParticle(mouseX, mouseY));
    }
  }
  for (let i = trail.length - 1; i >= 0; i--) {
    trail[i].update();
    trail[i].show();
    if (trail[i].isDead()) {
      trail.splice(i, 1);
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateLayout();
}

function mousePressed() {
  // 點擊爆發特效
  for (let i = 0; i < 20; i++) {
    trail.push(new TrailParticle(mouseX, mouseY, 8));
  }
}

function updateLayout() {
  // 基準尺寸
  let baseCardW = 220;
  let baseCardH = 250;
  let baseGap = 20;
  let totalBaseW = (3 * baseCardW) + (2 * baseGap);
  
  // 計算縮放比例：目標是讓內容佔據視窗寬度的 85% 左右，同時不超過高度限制
  let scaleW = (width * 0.85) / totalBaseW;
  let scaleH = (height * 0.7) / baseCardH; 
  layout.scale = min(scaleW, scaleH);

  let cardW = baseCardW * layout.scale;
  let cardH = baseCardH * layout.scale;
  let gap = baseGap * layout.scale;
  
  // 計算總寬度以進行置中
  let totalW = (categories.length * cardW) + ((categories.length - 1) * gap);
  let startX = (width - totalW) / 2;
  // 垂直置中，並保留標題空間
  let startY = (height - cardH) / 2 + 40 * layout.scale;

  for (let i = 0; i < categories.length; i++) {
    categories[i].x = startX + i * (cardW + gap);
    categories[i].y = startY;
    categories[i].w = cardW;
    categories[i].h = cardH;
  }
}

// 簡單粒子類別，模擬剪輯動感
class Particle {
  constructor() {
    this.x = random(width);
    this.y = random(height);
    this.vx = random(-0.5, 0.5);
    this.vy = random(-0.5, 0.5);
    this.size = random(2, 5);
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > width) this.vx *= -1;
    if (this.y < 0 || this.y > height) this.vy *= -1;
  }
  show() {
    noStroke();
    fill(255, 30);
    ellipse(this.x, this.y, this.size);
  }
}

// 鼠標拖尾粒子類別
class TrailParticle {
  constructor(x, y, speed = 2) {
    this.x = x;
    this.y = y;
    this.vx = random(-speed, speed);
    this.vy = random(-speed, speed);
    this.life = 255;
    this.size = random(5, 10);
    // 隨機選取主題色
    this.color = random([
      color(100, 200, 255),
      color(255, 100, 150),
      color(150, 255, 100)
    ]);
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= 15; // 淡出速度
    this.size *= 0.9; // 縮小
  }
  show() {
    noStroke();
    fill(red(this.color), green(this.color), blue(this.color), this.life);
    ellipse(this.x, this.y, this.size);
  }
  isDead() {
    return this.life <= 0;
  }
}