// 游戏配置
const GAME_CONFIG = {
    canvasWidth: 800,
    canvasHeight: 450,
    gravity: 0.125,
    jumpForce: -5.5,
    playerSpeed: 3,
    runSpeed: 4.5,
    bulletSpeed: 5,
    enemySpeed: 1.5,
    bulletCooldown: 15,
    meleeCooldown: 30,
    maxHealth: 100,
    maxArmor: 50,
    invincibleTime: 90,
    respawnTime: 120
};
// 加载敌人走路GIF
const enemyWalkLeft = new Image();
enemyWalkLeft.src = 'image/zuo.gif';
const enemyWalkRight = new Image();
enemyWalkRight.src = 'image/you.gif';

// 加载主角PNG图片（虽然不用，但要保留防止报错）
const playerWalkLeft = new Image();
playerWalkLeft.src = 'image/zzuo.png';
const playerWalkRight = new Image();
playerWalkRight.src = 'image/zzyou.png';
const playerJumpRight = new Image();
playerJumpRight.src = 'image/ty.png';
const playerJumpLeft = new Image();
playerJumpLeft.src = 'image/tz.png';


// 游戏状态
let gameState = {
    lives: 3,
    health: GAME_CONFIG.maxHealth,
    armor: GAME_CONFIG.maxArmor,
    score: 0,
    level: 0,
    isPlaying: false,
    levelScore: 0,
    wave: 0,
    totalWaves: 0,
    enemiesDefeated: 0,
    checkpointX: 100,
    checkpointY: 300,
    hasCheckpoint: false,
    isPaused: false,
    showSavePrompt: false,
    saveTimer: 0
};

// 玩家状态
let player = {
    x: 100,
    y: 300,
    width: 48,
    height: 72,
    vx: 0,
    vy: 0,
    facingRight: true,
    state: 'idle', // idle, walk, run, jump, crouch, climb, hurt, attack_melee
    isJumping: false,
    isCrouching: false,
    isClimbing: false,
    bulletCooldown: 0,
    meleeCooldown: 0,
    jumpCooldown: 0,
    invincible: false,
    invincibleTime: 0,
    animFrame: 0,
    animTimer: 0,
    attackTimer: 0,
    hurtTimer: 0,
    direction: 1,
    coatAngle: 0,
    hatBounce: 0,
    legPhase: 0
};

// 关卡配置 - 第一关：清晨废弃贸易港口（20分钟+流程）
const LEVELS = [
    {
        name: "🌅 清晨废弃贸易港口",
        background: { top: "#d4a574", bottom: "#87ceeb" },
        cameraX: 0,
        levelWidth: 15000,
        sections: [
            // 区域1: 港口入口 (0-1500) - 新手引导区
            { startX: 0, endX: 1500, spawnZones: [
                { trigger: 100, enemies: [
                    { x: 300, y: 340, type: "pirate", health: 2, patrolRange: 150 },
                    { x: 400, y: 340, type: "pirate", health: 2, patrolRange: 100 }
                ]},
                { trigger: 400, enemies: [
                    { x: 600, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 700, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 800, y: 340, type: "pirate", health: 2, patrolRange: 100 }
                ]},
                { trigger: 900, enemies: [
                    { x: 1100, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 1200, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 1300, y: 280, type: "archer", health: 2, patrolRange: 80 }
                ]}
            ]},
            // 区域2: 破损商船区 (1500-3500) - 海面战斗
            { startX: 1500, endX: 3500, spawnZones: [
                { trigger: 1600, enemies: [
                    { x: 1800, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 1900, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 2000, y: 280, type: "archer", health: 2, patrolRange: 80 },
                    { x: 2100, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 2200, y: 340, type: "pirate", health: 2, patrolRange: 100 }
                ]},
                { trigger: 2300, enemies: [
                    { x: 2500, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 2600, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 2700, y: 280, type: "archer", health: 2, patrolRange: 80 },
                    { x: 2800, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 2900, y: 340, type: "pirate", health: 2, patrolRange: 100 }
                ]},
                { trigger: 3000, enemies: [
                    { x: 3200, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 3300, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 3400, y: 280, type: "archer", health: 2, patrolRange: 80 }
                ]}
            ]},
            // 区域3: 木屋仓库区 (3500-6000) - 复杂地形
            { startX: 3500, endX: 6000, spawnZones: [
                { trigger: 3600, enemies: [
                    { x: 3800, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 3900, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 4000, y: 280, type: "archer", health: 2, patrolRange: 80 },
                    { x: 4100, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 4200, y: 340, type: "soldier", health: 3, patrolRange: 120 }
                ]},
                { trigger: 4300, enemies: [
                    { x: 4500, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 4600, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 4700, y: 220, type: "archer", health: 2, patrolRange: 60 },
                    { x: 4800, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 4900, y: 340, type: "soldier", health: 3, patrolRange: 120 }
                ]},
                { trigger: 5000, enemies: [
                    { x: 5200, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 5300, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 5400, y: 280, type: "archer", health: 2, patrolRange: 80 },
                    { x: 5500, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 5600, y: 340, type: "soldier", health: 3, patrolRange: 120 }
                ]},
                { trigger: 5700, enemies: [
                    { x: 5800, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 5850, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 5900, y: 280, type: "archer", health: 2, patrolRange: 80 }
                ]}
            ]},
            // 区域4: 码头栈道区 (6000-9000) - 悬空平台
            { startX: 6000, endX: 9000, spawnZones: [
                { trigger: 6100, enemies: [
                    { x: 6300, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 6400, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 6500, y: 280, type: "archer", health: 2, patrolRange: 80 },
                    { x: 6600, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 6700, y: 340, type: "pirate", health: 2, patrolRange: 100 }
                ]},
                { trigger: 6800, enemies: [
                    { x: 7000, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 7100, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 7200, y: 220, type: "archer", health: 2, patrolRange: 60 },
                    { x: 7300, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 7400, y: 340, type: "pirate", health: 2, patrolRange: 100 }
                ]},
                { trigger: 7500, enemies: [
                    { x: 7700, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 7800, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 7900, y: 280, type: "archer", health: 2, patrolRange: 80 },
                    { x: 8000, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 8100, y: 340, type: "pirate", health: 2, patrolRange: 100 }
                ]},
                { trigger: 8200, enemies: [
                    { x: 8400, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 8500, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 8600, y: 280, type: "archer", health: 2, patrolRange: 80 },
                    { x: 8700, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 8800, y: 340, type: "pirate", health: 2, patrolRange: 100 }
                ]}
            ]},
            // 区域5: 防御栅栏据点 (9000-12000) - 最终决战
            { startX: 9000, endX: 12000, spawnZones: [
                { trigger: 9100, enemies: [
                    { x: 9300, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 9400, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 9500, y: 280, type: "archer", health: 2, patrolRange: 80 },
                    { x: 9600, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 9700, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 9900, y: 280, type: "archer", health: 2, patrolRange: 80 }
                ]},
                { trigger: 10000, enemies: [
                    { x: 10200, y: 340, type: "soldier", health: 3, patrolRange: 120 },
                    { x: 10300, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 10400, y: 280, type: "archer", health: 2, patrolRange: 80 },
                    { x: 10500, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 10600, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 10800, y: 220, type: "archer", health: 2, patrolRange: 60 }
                ]},
                { trigger: 10900, enemies: [
                    { x: 11100, y: 300, type: "boss", health: 20, patrolRange: 150 },
                    { x: 11200, y: 340, type: "soldier", health: 3, patrolRange: 100 },
                    { x: 11300, y: 340, type: "soldier", health: 3, patrolRange: 100 },
                    { x: 11400, y: 340, type: "pirate", health: 2, patrolRange: 100 },
                    { x: 11500, y: 280, type: "archer", health: 2, patrolRange: 80 }
                ]}
            ]},
            // 区域6: 港口出口 (12000-15000)
            { startX: 12000, endX: 15000, spawnZones: [] }
        ],
        platforms: [
            // === 区域1: 港口入口地面 ===
            { x: 0, y: 400, width: 300, height: 50, type: "ground" },
            { x: 400, y: 400, width: 200, height: 50, type: "ground" },
            { x: 700, y: 400, width: 300, height: 50, type: "ground" },
            { x: 1100, y: 400, width: 400, height: 50, type: "ground" },
            
            // 入口平台
            { x: 150, y: 320, width: 120, height: 20, type: "wood" },
            { x: 350, y: 260, width: 100, height: 20, type: "wood" },
            { x: 600, y: 300, width: 150, height: 20, type: "wood" },
            { x: 900, y: 280, width: 120, height: 20, type: "wood" },
            
            // === 区域2: 破损商船区 ===
            { x: 1500, y: 400, width: 250, height: 50, type: "ground" },
            { x: 1850, y: 400, width: 200, height: 50, type: "ground" },
            { x: 2150, y: 400, width: 250, height: 50, type: "ground" },
            { x: 2500, y: 400, width: 200, height: 50, type: "ground" },
            { x: 2800, y: 400, width: 300, height: 50, type: "ground" },
            { x: 3200, y: 400, width: 300, height: 50, type: "ground" },
            
            // 商船甲板平台
            { x: 1600, y: 320, width: 180, height: 20, type: "wood" },
            { x: 1850, y: 260, width: 150, height: 20, type: "wood" },
            { x: 2050, y: 200, width: 120, height: 20, type: "wood" },
            { x: 2250, y: 280, width: 160, height: 20, type: "wood" },
            { x: 2500, y: 320, width: 140, height: 20, type: "wood" },
            { x: 2700, y: 260, width: 100, height: 20, type: "wood" },
            { x: 2900, y: 320, width: 180, height: 20, type: "wood" },
            { x: 3100, y: 260, width: 120, height: 20, type: "wood" },
            
            // === 区域3: 木屋仓库区 ===
            { x: 3500, y: 400, width: 300, height: 50, type: "ground" },
            { x: 3900, y: 400, width: 250, height: 50, type: "ground" },
            { x: 4250, y: 400, width: 300, height: 50, type: "ground" },
            { x: 4650, y: 400, width: 250, height: 50, type: "ground" },
            { x: 5000, y: 400, width: 300, height: 50, type: "ground" },
            { x: 5400, y: 400, width: 300, height: 50, type: "ground" },
            { x: 5800, y: 400, width: 200, height: 50, type: "ground" },
            
            // 仓库多层平台
            { x: 3600, y: 320, width: 150, height: 20, type: "wood" },
            { x: 3800, y: 240, width: 120, height: 20, type: "wood" },
            { x: 4000, y: 320, width: 180, height: 20, type: "wood" },
            { x: 4200, y: 260, width: 140, height: 20, type: "wood" },
            { x: 4400, y: 200, width: 100, height: 20, type: "wood" },
            { x: 4600, y: 320, width: 160, height: 20, type: "wood" },
            { x: 4800, y: 260, width: 120, height: 20, type: "wood" },
            { x: 5000, y: 200, width: 100, height: 20, type: "wood" },
            { x: 5200, y: 320, width: 150, height: 20, type: "wood" },
            { x: 5400, y: 260, width: 120, height: 20, type: "wood" },
            { x: 5600, y: 200, width: 100, height: 20, type: "wood" },
            
            // === 区域4: 码头栈道区 ===
            { x: 6000, y: 400, width: 250, height: 50, type: "ground" },
            { x: 6350, y: 400, width: 200, height: 50, type: "ground" },
            { x: 6650, y: 400, width: 250, height: 50, type: "ground" },
            { x: 7000, y: 400, width: 200, height: 50, type: "ground" },
            { x: 7300, y: 400, width: 250, height: 50, type: "ground" },
            { x: 7650, y: 400, width: 200, height: 50, type: "ground" },
            { x: 7950, y: 400, width: 250, height: 50, type: "ground" },
            { x: 8300, y: 400, width: 200, height: 50, type: "ground" },
            { x: 8600, y: 400, width: 400, height: 50, type: "ground" },
            
            // 悬空栈道平台
            { x: 6100, y: 340, width: 100, height: 20, type: "wood" },
            { x: 6250, y: 280, width: 120, height: 20, type: "wood" },
            { x: 6450, y: 220, width: 100, height: 20, type: "wood" },
            { x: 6650, y: 280, width: 140, height: 20, type: "wood" },
            { x: 6850, y: 340, width: 100, height: 20, type: "wood" },
            { x: 7050, y: 280, width: 120, height: 20, type: "wood" },
            { x: 7250, y: 220, width: 100, height: 20, type: "wood" },
            { x: 7450, y: 300, width: 120, height: 20, type: "wood" },
            { x: 7650, y: 340, width: 100, height: 20, type: "wood" },
            { x: 7850, y: 280, width: 120, height: 20, type: "wood" },
            { x: 8050, y: 220, width: 100, height: 20, type: "wood" },
            { x: 8250, y: 300, width: 120, height: 20, type: "wood" },
            { x: 8450, y: 340, width: 100, height: 20, type: "wood" },
            { x: 8650, y: 280, width: 120, height: 20, type: "wood" },
            
            // === 区域5: 防御栅栏据点 ===
            { x: 9000, y: 400, width: 300, height: 50, type: "ground" },
            { x: 9400, y: 400, width: 300, height: 50, type: "ground" },
            { x: 9800, y: 400, width: 300, height: 50, type: "ground" },
            { x: 10200, y: 400, width: 300, height: 50, type: "ground" },
            { x: 10600, y: 400, width: 300, height: 50, type: "ground" },
            { x: 11000, y: 400, width: 400, height: 50, type: "ground" },
            { x: 11500, y: 400, width: 500, height: 50, type: "ground" },
            
            // 据点平台
            { x: 9100, y: 320, width: 150, height: 20, type: "stone" },
            { x: 9300, y: 260, width: 120, height: 20, type: "stone" },
            { x: 9500, y: 320, width: 180, height: 20, type: "stone" },
            { x: 9700, y: 260, width: 140, height: 20, type: "stone" },
            { x: 9900, y: 200, width: 100, height: 20, type: "stone" },
            { x: 10100, y: 320, width: 160, height: 20, type: "stone" },
            { x: 10300, y: 260, width: 120, height: 20, type: "stone" },
            { x: 10500, y: 200, width: 100, height: 20, type: "stone" },
            { x: 10700, y: 320, width: 150, height: 20, type: "stone" },
            { x: 10900, y: 260, width: 120, height: 20, type: "stone" },
            { x: 11100, y: 320, width: 180, height: 20, type: "stone" },
            { x: 11300, y: 260, width: 140, height: 20, type: "stone" },
            { x: 11500, y: 200, width: 100, height: 20, type: "stone" },
            
            // === 区域6: 港口出口 ===
            { x: 12000, y: 400, width: 3000, height: 50, type: "ground" }
        ],
        checkpoints: [
            { x: 1500, y: 360 },
            { x: 3500, y: 360 },
            { x: 6000, y: 360 },
            { x: 9000, y: 360 },
            { x: 12000, y: 360 }
        ],
        items: [
            // 每张地图5个爱心回复道具
            { x: 2000, y: 280, type: "heart" },
            { x: 5000, y: 280, type: "heart" },
            { x: 7500, y: 280, type: "heart" },
            { x: 10000, y: 280, type: "heart" },
            { x: 12500, y: 360, type: "heart" }
        ],
        treasures: [
            // 区域1
            { x: 180, y: 280, value: 100 },
            { x: 380, y: 220, value: 150 },
            { x: 650, y: 260, value: 200 },
            { x: 950, y: 240, value: 250 },
            
            // 区域2
            { x: 1600, y: 280, value: 200 },
            { x: 1850, y: 220, value: 250 },
            { x: 2050, y: 160, value: 300 },
            { x: 2250, y: 240, value: 250 },
            { x: 2500, y: 280, value: 300 },
            { x: 2700, y: 220, value: 350 },
            { x: 2900, y: 280, value: 300 },
            { x: 3100, y: 220, value: 350 },
            { x: 3300, y: 280, value: 400 },
            
            // 区域3
            { x: 3600, y: 280, value: 300 },
            { x: 3800, y: 200, value: 350 },
            { x: 4000, y: 280, value: 400 },
            { x: 4200, y: 220, value: 450 },
            { x: 4400, y: 160, value: 500 },
            { x: 4600, y: 280, value: 400 },
            { x: 4800, y: 220, value: 450 },
            { x: 5000, y: 160, value: 500 },
            { x: 5200, y: 280, value: 450 },
            { x: 5400, y: 220, value: 500 },
            { x: 5600, y: 160, value: 550 },
            { x: 5850, y: 280, value: 500 },
            
            // 区域4
            { x: 6100, y: 300, value: 400 },
            { x: 6250, y: 240, value: 450 },
            { x: 6450, y: 180, value: 500 },
            { x: 6650, y: 240, value: 550 },
            { x: 6850, y: 300, value: 500 },
            { x: 7050, y: 240, value: 550 },
            { x: 7250, y: 180, value: 600 },
            { x: 7450, y: 260, value: 550 },
            { x: 7650, y: 300, value: 600 },
            { x: 7850, y: 240, value: 650 },
            { x: 8050, y: 180, value: 700 },
            { x: 8250, y: 260, value: 650 },
            { x: 8450, y: 300, value: 700 },
            { x: 8650, y: 240, value: 750 },
            { x: 8850, y: 300, value: 700 },
            
            // 区域5
            { x: 9100, y: 280, value: 600 },
            { x: 9300, y: 220, value: 650 },
            { x: 9500, y: 280, value: 700 },
            { x: 9700, y: 220, value: 750 },
            { x: 9900, y: 160, value: 800 },
            { x: 10100, y: 280, value: 750 },
            { x: 10300, y: 220, value: 800 },
            { x: 10500, y: 160, value: 850 },
            { x: 10700, y: 280, value: 800 },
            { x: 10900, y: 220, value: 850 },
            { x: 11100, y: 280, value: 900 },
            { x: 11300, y: 220, value: 950 },
            { x: 11500, y: 160, value: 1000 },
            
            // 区域6: 终点宝藏
            { x: 12500, y: 360, value: 1000 },
            { x: 13000, y: 360, value: 1500 },
            { x: 13500, y: 360, value: 2000 }
        ],
        story: {
            ending: "亡灵海盗初临近海，杰克突破第一道海域防线，深海危机尚未揭晓..."
        },
        wobblyPlanks: [
            // 区域2: 商船区松动木板
            { x: 1800, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 2600, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 3000, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            
            // 区域3: 仓库区松动木板
            { x: 3800, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 4500, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 5200, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            
            // 区域4: 栈道区松动木板
            { x: 6400, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 7100, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 7800, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            
            // 区域5: 据点区松动木板
            { x: 9400, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 10100, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 10800, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 }
        ]
    },
    // ===== 第二关：正午热带丛林海盗营地 =====
    {
        name: "🌴 正午热带丛林海盗营地",
        background: { top: "#2d5016", bottom: "#87ceeb" },
        cameraX: 0,
        levelWidth: 18000,
        sections: [
            // 区域1: 丛林边缘 (0-2000) - 新手适应区
            { startX: 0, endX: 2000, spawnZones: [
                { trigger: 100, enemies: [
                    { x: 300, y: 340, type: "ambush_pirate", health: 3, patrolRange: 100 },
                    { x: 500, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 }
                ]},
                { trigger: 600, enemies: [
                    { x: 800, y: 340, type: "knife_scout", health: 2, patrolRange: 120 },
                    { x: 900, y: 280, type: "knife_scout", health: 2, patrolRange: 100 },
                    { x: 1000, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 }
                ]},
                { trigger: 1200, enemies: [
                    { x: 1400, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 1500, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 1600, y: 280, type: "knife_scout", health: 2, patrolRange: 100 },
                    { x: 1700, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 }
                ]}
            ]},
            // 区域2: 丛林深处 (2000-5000) - 复杂地形
            { startX: 2000, endX: 5000, spawnZones: [
                { trigger: 2100, enemies: [
                    { x: 2300, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 2400, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 2500, y: 280, type: "knife_scout", health: 2, patrolRange: 100 },
                    { x: 2600, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 }
                ]},
                { trigger: 2800, enemies: [
                    { x: 3000, y: 340, type: "ambush_pirate", health: 3, patrolRange: 100 },
                    { x: 3100, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 3200, y: 280, type: "knife_scout", health: 2, patrolRange: 100 },
                    { x: 3300, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 3400, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 }
                ]},
                { trigger: 3600, enemies: [
                    { x: 3800, y: 340, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 3900, y: 280, type: "musket_gunner", health: 3, patrolRange: 100 },
                    { x: 4000, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 4100, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 4200, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 }
                ]},
                { trigger: 4400, enemies: [
                    { x: 4600, y: 340, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 4700, y: 280, type: "knife_scout", health: 2, patrolRange: 100 },
                    { x: 4800, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 4900, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 }
                ]}
            ]},
            // 区域3: 海盗丛林营地 (5000-9000) - 核心战斗区
            { startX: 5000, endX: 9000, spawnZones: [
                { trigger: 5100, enemies: [
                    { x: 5300, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 5400, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 5500, y: 280, type: "musket_gunner", health: 3, patrolRange: 100 },
                    { x: 5600, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 },
                    { x: 5700, y: 340, type: "knife_scout", health: 2, patrolRange: 100 }
                ]},
                { trigger: 5900, enemies: [
                    { x: 6100, y: 340, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 6200, y: 280, type: "musket_gunner", health: 3, patrolRange: 100 },
                    { x: 6300, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 6400, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 6500, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 }
                ]},
                { trigger: 6700, enemies: [
                    { x: 6900, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 7000, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 7100, y: 280, type: "knife_scout", health: 2, patrolRange: 100 },
                    { x: 7200, y: 340, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 7300, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 },
                    { x: 7400, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 }
                ]},
                { trigger: 7600, enemies: [
                    { x: 7800, y: 340, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 7900, y: 280, type: "musket_gunner", health: 3, patrolRange: 100 },
                    { x: 8000, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 8100, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 8200, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 },
                    { x: 8300, y: 280, type: "knife_scout", health: 2, patrolRange: 100 }
                ]},
                { trigger: 8500, enemies: [
                    { x: 8700, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 8800, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 8900, y: 280, type: "musket_gunner", health: 3, patrolRange: 100 }
                ]}
            ]},
            // 区域4: 营地核心区 (9000-13000) - 高强度战斗
            { startX: 9000, endX: 13000, spawnZones: [
                { trigger: 9100, enemies: [
                    { x: 9300, y: 340, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 9400, y: 280, type: "musket_gunner", health: 3, patrolRange: 100 },
                    { x: 9500, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 9600, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 9700, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 },
                    { x: 9800, y: 280, type: "knife_scout", health: 2, patrolRange: 100 }
                ]},
                { trigger: 10000, enemies: [
                    { x: 10200, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 10300, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 10400, y: 280, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 10500, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 },
                    { x: 10600, y: 340, type: "knife_scout", health: 2, patrolRange: 100 },
                    { x: 10700, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 }
                ]},
                { trigger: 10900, enemies: [
                    { x: 11100, y: 340, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 11200, y: 280, type: "musket_gunner", health: 3, patrolRange: 100 },
                    { x: 11300, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 11400, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 },
                    { x: 11500, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 11600, y: 280, type: "knife_scout", health: 2, patrolRange: 100 }
                ]},
                { trigger: 11800, enemies: [
                    { x: 12000, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 12100, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 12200, y: 280, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 12300, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 },
                    { x: 12400, y: 340, type: "knife_scout", health: 2, patrolRange: 100 },
                    { x: 12500, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 12600, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 }
                ]},
                { trigger: 12700, enemies: [
                    { x: 12900, y: 340, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 13000, y: 280, type: "musket_gunner", health: 3, patrolRange: 100 }
                ]}
            ]},
            // 区域5: 海岸浅滩决战 (13000-16000) - Boss战
            { startX: 13000, endX: 16000, spawnZones: [
                { trigger: 13100, enemies: [
                    { x: 13300, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 13400, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 },
                    { x: 13500, y: 280, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 13600, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 },
                    { x: 13700, y: 340, type: "knife_scout", health: 2, patrolRange: 100 }
                ]},
                { trigger: 13900, enemies: [
                    { x: 14100, y: 340, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 14200, y: 280, type: "musket_gunner", health: 3, patrolRange: 100 },
                    { x: 14300, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 14400, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 },
                    { x: 14500, y: 340, type: "ambush_pirate", health: 3, patrolRange: 80 }
                ]},
                { trigger: 14700, enemies: [
                    { x: 14900, y: 300, type: "captain", health: 25, patrolRange: 150 },
                    { x: 15000, y: 340, type: "axe_pirate", health: 4, patrolRange: 100 },
                    { x: 15100, y: 340, type: "musket_gunner", health: 3, patrolRange: 120 },
                    { x: 15200, y: 340, type: "fire_thrower", health: 3, patrolRange: 80 },
                    { x: 15300, y: 280, type: "knife_scout", health: 2, patrolRange: 100 }
                ]}
            ]},
            // 区域6: 海岸出口 (16000-18000)
            { startX: 16000, endX: 18000, spawnZones: [] }
        ],
        platforms: [
            // === 区域1: 丛林边缘 ===
            { x: 0, y: 400, width: 250, height: 50, type: "ground" },
            { x: 350, y: 400, width: 200, height: 50, type: "ground" },
            { x: 650, y: 400, width: 250, height: 50, type: "ground" },
            { x: 1000, y: 400, width: 300, height: 50, type: "ground" },
            { x: 1400, y: 400, width: 300, height: 50, type: "ground" },
            { x: 1800, y: 400, width: 200, height: 50, type: "ground" },
            
            // 树桩平台
            { x: 150, y: 320, width: 100, height: 20, type: "wood" },
            { x: 350, y: 260, width: 80, height: 20, type: "wood" },
            { x: 550, y: 320, width: 120, height: 20, type: "wood" },
            { x: 800, y: 280, width: 100, height: 20, type: "wood" },
            { x: 1050, y: 240, width: 80, height: 20, type: "wood" },
            { x: 1250, y: 300, width: 120, height: 20, type: "wood" },
            { x: 1500, y: 260, width: 100, height: 20, type: "wood" },
            { x: 1700, y: 320, width: 80, height: 20, type: "wood" },
            
            // === 区域2: 丛林深处 ===
            { x: 2000, y: 400, width: 250, height: 50, type: "ground" },
            { x: 2350, y: 400, width: 200, height: 50, type: "ground" },
            { x: 2650, y: 400, width: 250, height: 50, type: "ground" },
            { x: 3000, y: 400, width: 200, height: 50, type: "ground" },
            { x: 3300, y: 400, width: 250, height: 50, type: "ground" },
            { x: 3650, y: 400, width: 200, height: 50, type: "ground" },
            { x: 3950, y: 400, width: 250, height: 50, type: "ground" },
            { x: 4300, y: 400, width: 200, height: 50, type: "ground" },
            { x: 4600, y: 400, width: 400, height: 50, type: "ground" },
            
            // 藤蔓索道平台
            { x: 2100, y: 340, width: 80, height: 20, type: "vine" },
            { x: 2300, y: 280, width: 100, height: 20, type: "vine" },
            { x: 2500, y: 220, width: 80, height: 20, type: "vine" },
            { x: 2700, y: 280, width: 120, height: 20, type: "vine" },
            { x: 2900, y: 340, width: 80, height: 20, type: "vine" },
            { x: 3100, y: 280, width: 100, height: 20, type: "vine" },
            { x: 3300, y: 220, width: 80, height: 20, type: "vine" },
            { x: 3500, y: 300, width: 100, height: 20, type: "vine" },
            { x: 3700, y: 340, width: 80, height: 20, type: "vine" },
            { x: 3900, y: 280, width: 100, height: 20, type: "vine" },
            { x: 4100, y: 220, width: 80, height: 20, type: "vine" },
            { x: 4300, y: 300, width: 100, height: 20, type: "vine" },
            { x: 4500, y: 340, width: 80, height: 20, type: "vine" },
            
            // === 区域3: 海盗丛林营地 ===
            { x: 5000, y: 400, width: 300, height: 50, type: "ground" },
            { x: 5400, y: 400, width: 250, height: 50, type: "ground" },
            { x: 5750, y: 400, width: 300, height: 50, type: "ground" },
            { x: 6150, y: 400, width: 250, height: 50, type: "ground" },
            { x: 6500, y: 400, width: 300, height: 50, type: "ground" },
            { x: 6900, y: 400, width: 250, height: 50, type: "ground" },
            { x: 7250, y: 400, width: 300, height: 50, type: "ground" },
            { x: 7650, y: 400, width: 250, height: 50, type: "ground" },
            { x: 8000, y: 400, width: 300, height: 50, type: "ground" },
            { x: 8400, y: 400, width: 250, height: 50, type: "ground" },
            { x: 8750, y: 400, width: 250, height: 50, type: "ground" },
            
            // 营地木质高台
            { x: 5100, y: 320, width: 150, height: 20, type: "wood" },
            { x: 5300, y: 260, width: 120, height: 20, type: "wood" },
            { x: 5500, y: 320, width: 180, height: 20, type: "wood" },
            { x: 5700, y: 260, width: 140, height: 20, type: "wood" },
            { x: 5900, y: 200, width: 100, height: 20, type: "wood" },
            { x: 6100, y: 320, width: 160, height: 20, type: "wood" },
            { x: 6300, y: 260, width: 120, height: 20, type: "wood" },
            { x: 6500, y: 200, width: 100, height: 20, type: "wood" },
            { x: 6700, y: 320, width: 150, height: 20, type: "wood" },
            { x: 6900, y: 260, width: 120, height: 20, type: "wood" },
            { x: 7100, y: 200, width: 100, height: 20, type: "wood" },
            { x: 7300, y: 320, width: 160, height: 20, type: "wood" },
            { x: 7500, y: 260, width: 120, height: 20, type: "wood" },
            { x: 7700, y: 200, width: 100, height: 20, type: "wood" },
            { x: 7900, y: 320, width: 150, height: 20, type: "wood" },
            { x: 8100, y: 260, width: 120, height: 20, type: "wood" },
            { x: 8300, y: 320, width: 140, height: 20, type: "wood" },
            { x: 8500, y: 260, width: 100, height: 20, type: "wood" },
            { x: 8700, y: 320, width: 120, height: 20, type: "wood" },
            
            // === 区域4: 营地核心区 ===
            { x: 9000, y: 400, width: 300, height: 50, type: "ground" },
            { x: 9400, y: 400, width: 300, height: 50, type: "ground" },
            { x: 9800, y: 400, width: 300, height: 50, type: "ground" },
            { x: 10200, y: 400, width: 300, height: 50, type: "ground" },
            { x: 10600, y: 400, width: 300, height: 50, type: "ground" },
            { x: 11000, y: 400, width: 300, height: 50, type: "ground" },
            { x: 11400, y: 400, width: 300, height: 50, type: "ground" },
            { x: 11800, y: 400, width: 300, height: 50, type: "ground" },
            { x: 12200, y: 400, width: 300, height: 50, type: "ground" },
            { x: 12600, y: 400, width: 400, height: 50, type: "ground" },
            
            // 瞭望平台
            { x: 9100, y: 320, width: 150, height: 20, type: "stone" },
            { x: 9300, y: 260, width: 120, height: 20, type: "stone" },
            { x: 9500, y: 320, width: 180, height: 20, type: "stone" },
            { x: 9700, y: 260, width: 140, height: 20, type: "stone" },
            { x: 9900, y: 200, width: 100, height: 20, type: "stone" },
            { x: 10100, y: 320, width: 160, height: 20, type: "stone" },
            { x: 10300, y: 260, width: 120, height: 20, type: "stone" },
            { x: 10500, y: 200, width: 100, height: 20, type: "stone" },
            { x: 10700, y: 320, width: 150, height: 20, type: "stone" },
            { x: 10900, y: 260, width: 120, height: 20, type: "stone" },
            { x: 11100, y: 200, width: 100, height: 20, type: "stone" },
            { x: 11300, y: 320, width: 160, height: 20, type: "stone" },
            { x: 11500, y: 260, width: 120, height: 20, type: "stone" },
            { x: 11700, y: 200, width: 100, height: 20, type: "stone" },
            { x: 11900, y: 320, width: 150, height: 20, type: "stone" },
            { x: 12100, y: 260, width: 120, height: 20, type: "stone" },
            { x: 12300, y: 320, width: 140, height: 20, type: "stone" },
            { x: 12500, y: 260, width: 100, height: 20, type: "stone" },
            
            // === 区域5: 海岸浅滩 ===
            { x: 13000, y: 400, width: 300, height: 50, type: "ground" },
            { x: 13400, y: 400, width: 250, height: 50, type: "ground" },
            { x: 13750, y: 400, width: 300, height: 50, type: "ground" },
            { x: 14150, y: 400, width: 250, height: 50, type: "ground" },
            { x: 14500, y: 400, width: 300, height: 50, type: "ground" },
            { x: 14900, y: 400, width: 400, height: 50, type: "ground" },
            { x: 15400, y: 400, width: 600, height: 50, type: "ground" },
            
            // 礁石平台
            { x: 13100, y: 340, width: 100, height: 20, type: "stone" },
            { x: 13300, y: 280, width: 80, height: 20, type: "stone" },
            { x: 13500, y: 340, width: 120, height: 20, type: "stone" },
            { x: 13700, y: 280, width: 100, height: 20, type: "stone" },
            { x: 13900, y: 340, width: 80, height: 20, type: "stone" },
            { x: 14100, y: 280, width: 100, height: 20, type: "stone" },
            { x: 14300, y: 340, width: 120, height: 20, type: "stone" },
            { x: 14500, y: 280, width: 100, height: 20, type: "stone" },
            { x: 14700, y: 340, width: 80, height: 20, type: "stone" },
            { x: 14900, y: 300, width: 150, height: 20, type: "stone" },
            { x: 15100, y: 260, width: 120, height: 20, type: "stone" },
            { x: 15300, y: 300, width: 100, height: 20, type: "stone" },
            
            // === 区域6: 海岸出口 ===
            { x: 16000, y: 400, width: 2000, height: 50, type: "ground" }
        ],
        checkpoints: [
            { x: 2000, y: 360 },
            { x: 5000, y: 360 },
            { x: 9000, y: 360 },
            { x: 13000, y: 360 },
            { x: 16000, y: 360 }
        ],
        items: [
            // 5个爱心回复道具
            { x: 2500, y: 280, type: "heart" },
            { x: 6000, y: 280, type: "heart" },
            { x: 9500, y: 280, type: "heart" },
            { x: 12000, y: 280, type: "heart" },
            { x: 15000, y: 360, type: "heart" }
        ],
        treasures: [
            // 区域1
            { x: 180, y: 280, value: 150 },
            { x: 380, y: 220, value: 200 },
            { x: 650, y: 260, value: 250 },
            { x: 950, y: 240, value: 300 },
            { x: 1250, y: 260, value: 350 },
            { x: 1550, y: 220, value: 400 },
            
            // 区域2
            { x: 2100, y: 300, value: 300 },
            { x: 2350, y: 240, value: 350 },
            { x: 2550, y: 180, value: 400 },
            { x: 2750, y: 240, value: 450 },
            { x: 2950, y: 300, value: 400 },
            { x: 3150, y: 240, value: 450 },
            { x: 3350, y: 180, value: 500 },
            { x: 3550, y: 260, value: 450 },
            { x: 3750, y: 300, value: 500 },
            { x: 3950, y: 240, value: 550 },
            { x: 4150, y: 180, value: 600 },
            { x: 4350, y: 260, value: 550 },
            { x: 4550, y: 300, value: 600 },
            
            // 区域3
            { x: 5100, y: 280, value: 500 },
            { x: 5350, y: 220, value: 550 },
            { x: 5550, y: 280, value: 600 },
            { x: 5750, y: 220, value: 650 },
            { x: 5950, y: 160, value: 700 },
            { x: 6150, y: 280, value: 650 },
            { x: 6350, y: 220, value: 700 },
            { x: 6550, y: 160, value: 750 },
            { x: 6750, y: 280, value: 700 },
            { x: 6950, y: 220, value: 750 },
            { x: 7150, y: 160, value: 800 },
            { x: 7350, y: 280, value: 750 },
            { x: 7550, y: 220, value: 800 },
            { x: 7750, y: 160, value: 850 },
            { x: 7950, y: 280, value: 800 },
            { x: 8150, y: 220, value: 850 },
            { x: 8350, y: 280, value: 900 },
            { x: 8550, y: 220, value: 950 },
            { x: 8750, y: 280, value: 900 },
            
            // 区域4
            { x: 9100, y: 280, value: 800 },
            { x: 9350, y: 220, value: 850 },
            { x: 9550, y: 280, value: 900 },
            { x: 9750, y: 220, value: 950 },
            { x: 9950, y: 160, value: 1000 },
            { x: 10150, y: 280, value: 950 },
            { x: 10350, y: 220, value: 1000 },
            { x: 10550, y: 160, value: 1050 },
            { x: 10750, y: 280, value: 1000 },
            { x: 10950, y: 220, value: 1050 },
            { x: 11150, y: 160, value: 1100 },
            { x: 11350, y: 280, value: 1050 },
            { x: 11550, y: 220, value: 1100 },
            { x: 11750, y: 160, value: 1150 },
            { x: 11950, y: 280, value: 1100 },
            { x: 12150, y: 220, value: 1150 },
            { x: 12350, y: 280, value: 1200 },
            { x: 12550, y: 220, value: 1250 },
            
            // 区域5
            { x: 13100, y: 300, value: 1000 },
            { x: 13350, y: 240, value: 1050 },
            { x: 13550, y: 300, value: 1100 },
            { x: 13750, y: 240, value: 1150 },
            { x: 13950, y: 300, value: 1200 },
            { x: 14150, y: 240, value: 1250 },
            { x: 14350, y: 300, value: 1300 },
            { x: 14550, y: 240, value: 1350 },
            { x: 14750, y: 300, value: 1400 },
            { x: 14950, y: 260, value: 1500 },
            { x: 15150, y: 220, value: 1600 },
            { x: 15350, y: 260, value: 1700 },
            
            // 区域6: 终点宝藏
            { x: 16500, y: 360, value: 2000 },
            { x: 17000, y: 360, value: 2500 },
            { x: 17500, y: 360, value: 3000 }
        ],
        story: {
            ending: "丛林驻敌尽数溃败，内陆防线彻底瓦解，深海沉船的诡异阴影悄然浮现..."
        },
        wobblyPlanks: [
            // 区域2: 丛林松动木板
            { x: 2200, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 2800, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 3400, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 4000, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            
            // 区域3: 营地松动木板
            { x: 5200, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 5800, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 6400, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 7000, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 7600, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 8200, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            
            // 区域4: 核心区松动木板
            { x: 9200, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 9800, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 10400, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 11000, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 11600, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 },
            { x: 12200, y: 395, width: 60, health: 2, broken: false, shakeTimer: 0 }
        ]
    }
];

// 游戏对象
let bullets = [];
let enemyBullets = [];
let enemies = [];
let activeWaves = [];
let defeatedWaves = [];
let platforms = [];
let treasures = [];
let items = [];
let checkpoints = [];
let particles = [];
let camera = { x: 0, y: 0 };

// 键盘状态
let keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    space: false,
    shift: false,
    keyZ: false
};

// 初始化
function initDOM() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    canvas.width = GAME_CONFIG.canvasWidth;
    canvas.height = GAME_CONFIG.canvasHeight;
    setupEventListeners();
}

function setupEventListeners() {
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
}

function handleKeyDown(e) {
    if (gameState.isPaused) return;
    
    switch(e.code) {
        case 'ArrowLeft':
        case 'KeyA':
            keys.left = true;
            player.facingRight = false;
            player.direction = -1;
            break;
        case 'ArrowRight':
        case 'KeyD':
            keys.right = true;
            player.facingRight = true;
            player.direction = 1;
            break;
        case 'ArrowUp':
        case 'KeyK':
            keys.up = true;
            if (player.isClimbing) {
                player.vy = -3;
            } else if (!player.isJumping && !player.isCrouching) {
                player.vy = GAME_CONFIG.jumpForce;
                player.isJumping = true;
                player.state = 'jump';
            }
            break;
        case 'KeyW':
            keys.up = false; // W键不再用于跳跃
            break;
        case 'ArrowDown':
        case 'KeyS':
            keys.down = true;
            if (!player.isJumping) {
                player.isCrouching = true;
                player.state = 'crouch';
            }
            break;
        case 'ShiftLeft':
        case 'ShiftRight':
            keys.shift = true;
            break;
        case 'Space':
        case 'KeyJ':
            e.preventDefault();
            shootBullet();
            break;
        case 'KeyW':
            // W+A / W+D 方向射击
            if (keys.left) shootBulletDirection(-1, -1);
            else if (keys.right) shootBulletDirection(1, -1);
            break;
        case 'KeyS':
            // A+S / D+S 方向射击
            if (keys.left) shootBulletDirection(-1, 1);
            else if (keys.right) shootBulletDirection(1, 1);
            break;
        case 'KeyW':
            // W+A / W+D 方向射击
            if (keys.left) shootBulletDirection(-1, -1); // 左上方
            else if (keys.right) shootBulletDirection(1, -1); // 右上方
            break;
        case 'KeyS':
            // A+S / D+S 方向射击
            if (keys.left) shootBulletDirection(-1, 1); // 左下方
            else if (keys.right) shootBulletDirection(1, 1); // 右下方
            break;
        case 'KeyZ':
        case 'KeyX':
            keys.keyZ = true;
            meleeAttack();
            break;
        case 'Equal':
        case 'NumpadAdd':
            nextLevel();
            break;
        case 'KeyP':
        case 'Escape':
            gameState.isPaused = !gameState.isPaused;
            break;
    }
}

function handleKeyUp(e) {
    switch(e.code) {
        case 'ArrowLeft':
        case 'KeyA':
            keys.left = false;
            break;
        case 'ArrowRight':
        case 'KeyD':
            keys.right = false;
            break;
        case 'ArrowUp':
        case 'KeyK':
            keys.up = false;
            break;
        case 'KeyW':
            keys.up = false;
            break;
        case 'ArrowDown':
        case 'KeyS':
            keys.down = false;
            player.isCrouching = false;
            break;
        case 'ShiftLeft':
        case 'ShiftRight':
            keys.shift = false;
            break;
        case 'Space':
        case 'KeyJ':
            break;
        case 'KeyZ':
        case 'KeyX':
            keys.keyZ = false;
            break;
    }
}

// 触摸控制
function touchLeft(val) { keys.left = val; if(val) { player.facingRight = false; player.direction = -1; } }
function touchRight(val) { keys.right = val; if(val) { player.facingRight = true; player.direction = 1; } }
function touchUp() { keys.up = true; if (player.isClimbing) { player.vy = -3; } else if (!player.isJumping && !player.isCrouching) { player.vy = GAME_CONFIG.jumpForce; player.isJumping = true; player.state = 'jump'; } setTimeout(() => keys.up = false, 100); }
function touchDown(val) { keys.down = val; if(val && !player.isJumping) { player.isCrouching = true; player.state = 'crouch'; } else { player.isCrouching = false; } }
function touchShoot() { shootBullet(); }
function touchMelee() { meleeAttack(); }

// 开始游戏
function startGame() {
    gameState = {
        lives: 1,
        hearts: 5,
        maxHearts: 5,
        score: 0,
        level: 0,
        isPlaying: true,
        levelScore: 0,
        wave: 0,
        totalWaves: 0,
        enemiesDefeated: 0,
        checkpointX: 100,
        checkpointY: 300,
        hasCheckpoint: false,
        isPaused: false,
        showSavePrompt: false,
        saveTimer: 0
    };
    initLevel(0);
    showScreen('gameScreen');
    updateUI();
    gameLoop();
}

// 初始化关卡
function initLevel(levelIndex) {
    const level = LEVELS[levelIndex];
    
    player = {
        x: gameState.hasCheckpoint ? gameState.checkpointX : 100,
        y: gameState.hasCheckpoint ? gameState.checkpointY : 300,
        width: 48,
        height: 72,
        vx: 0,
        vy: 0,
        facingRight: true,
        state: 'idle',
        isJumping: false,
        isCrouching: false,
        isClimbing: false,
        bulletCooldown: 0,
        meleeCooldown: 0,
        jumpCooldown: 0,
        invincible: false,
        invincibleTime: 0,
        animFrame: 0,
        animTimer: 0,
        attackTimer: 0,
        hurtTimer: 0,
        direction: 1,
        coatAngle: 0,
        hatBounce: 0,
        legPhase: 0
    };
    
    bullets = [];
    enemyBullets = [];
    particles = [];
    activeWaves = [];
    defeatedWaves = [];
    
    platforms = level.platforms.map(p => ({...p}));
    treasures = level.treasures.map(t => ({
        x: t.x, y: t.y, width: 32, height: 32,
        value: t.value, collected: false,
        bobOffset: Math.random() * Math.PI * 2
    }));
    items = (level.items || []).map(i => ({
        x: i.x, y: i.y, width: 28, height: 28,
        type: i.type, value: i.value,
        collected: false, bobOffset: Math.random() * Math.PI * 2
    }));
    checkpoints = (level.checkpoints || []).map(c => ({
        x: c.x, y: c.y, width: 40, height: 60, activated: false
    }));
    
    enemies = [];
    gameState.totalWaves = level.sections.reduce((sum, s) => sum + s.spawnZones.length, 0);
    gameState.wave = 0;
    gameState.enemiesDefeated = 0;
    gameState.levelScore = 0;
    camera.x = 0;
    
    document.getElementById('levelName').textContent = level.name;
    document.getElementById('levelName').style.animation = 'none';
    setTimeout(() => {
        document.getElementById('levelName').style.animation = 'levelNameShow 2s ease-out';
    }, 10);
    
    saveGame();
}

// 保存游戏
function saveGame() {
    const saveData = {
        gameState: {
            lives: gameState.lives,
            hearts: gameState.hearts,
            maxHearts: gameState.maxHearts,
            score: gameState.score,
            level: gameState.level,
            checkpointX: gameState.checkpointX,
            checkpointY: gameState.checkpointY,
            hasCheckpoint: gameState.hasCheckpoint
        },
        player: {
            x: player.x,
            y: player.y,
            facingRight: player.facingRight
        }
    };
    try {
        localStorage.setItem('pirateAdventure_save', JSON.stringify(saveData));
        gameState.showSavePrompt = true;
        gameState.saveTimer = 60;
    } catch(e) { console.log('Save failed:', e); }
}

// 加载游戏
function loadGame() {
    try {
        const saveData = JSON.parse(localStorage.getItem('pirateAdventure_save'));
        if (saveData) {
            Object.assign(gameState, saveData.gameState);
            Object.assign(player, saveData.player);
            gameState.isPlaying = true;
            initLevel(gameState.level);
            showScreen('gameScreen');
            updateUI();
            gameLoop();
            return true;
        }
    } catch(e) { console.log('Load failed:', e); }
    return false;
}

// 更新玩家
function updatePlayer() {
    if (player.invincible) {
        player.invincibleTime--;
        if (player.invincibleTime <= 0) player.invincible = false;
    }
    
    if (player.bulletCooldown > 0) player.bulletCooldown--;
    if (player.meleeCooldown > 0) player.meleeCooldown--;
    if (player.jumpCooldown > 0) player.jumpCooldown--;
    if (player.attackTimer > 0) player.attackTimer--;
    if (player.hurtTimer > 0) player.hurtTimer--;
    
    // 非攀爬状态才应用重力和移动
    if (!player.isClimbing) {
        // 移动
        let speed = keys.shift ? GAME_CONFIG.runSpeed : GAME_CONFIG.playerSpeed;
        if (player.isCrouching) speed *= 0.4;
        
        if (keys.left) {
            player.x -= speed;
            player.state = keys.shift ? 'run' : 'walk';
        } else if (keys.right) {
            player.x += speed;
            player.state = keys.shift ? 'run' : 'walk';
        } else if (!player.isJumping && !player.isCrouching && player.attackTimer <= 0) {
            player.state = 'idle';
        }
        
        // 重力
        player.vy += GAME_CONFIG.gravity;
        player.y += player.vy;
        
        // 平台碰撞
        let onPlatform = false;
        platforms.forEach(platform => {
            if (player.vy >= 0 &&
                player.y + player.height >= platform.y &&
                player.y + player.height <= platform.y + platform.height + player.vy + 5 &&
                player.x + player.width > platform.x + 5 &&
                player.x < platform.x + platform.width - 5) {
                player.y = platform.y - player.height;
                player.vy = 0;
                player.isJumping = false;
                onPlatform = true;
            }
        });
        
        if (!onPlatform) {
            player.isJumping = true;
            if (player.state !== 'jump') player.state = 'jump';
        }
    }
    
    // 边界
    const level = LEVELS[gameState.level];
    player.x = Math.max(camera.x, Math.min(camera.x + GAME_CONFIG.canvasWidth - player.width, player.x));
    if (player.y > GAME_CONFIG.canvasHeight + 100) {
        playerHit(true);
        player.x = gameState.checkpointX;
        player.y = gameState.checkpointY;
    }
    
    // 动画更新
    player.animTimer++;
    if (player.animTimer >= 8) {
        player.animTimer = 0;
        player.animFrame = (player.animFrame + 1) % 4;
    }
    
    // 风衣飘动
    if (player.state === 'run') {
        player.coatAngle = Math.sin(Date.now() / 100) * 0.3;
    } else if (player.state === 'walk') {
        player.coatAngle = Math.sin(Date.now() / 150) * 0.15;
    } else {
        player.coatAngle *= 0.9;
    }
    
    // 帽子弹跳
    player.hatBounce = Math.sin(Date.now() / 200) * 2;
    
    // 腿部动画
    if (player.state === 'walk' || player.state === 'run') {
        player.legPhase += keys.shift ? 0.3 : 0.2;
    } else {
        player.legPhase *= 0.9;
    }
    
    // 检查检查点
    checkpoints.forEach(cp => {
        if (!cp.activated && rectCollision(player, cp)) {
            cp.activated = true;
            gameState.checkpointX = cp.x;
            gameState.checkpointY = cp.y - player.height;
            gameState.hasCheckpoint = true;
            createParticles(cp.x + cp.width/2, cp.y, '#00ff88');
            saveGame();
        }
    });
}

// 检查位置下方是否有平台
function hasGroundBelow(x, y, width, height) {
    const checkPoints = [x + 5, x + width / 2, x + width - 5];
    for (const checkX of checkPoints) {
        for (const platform of platforms) {
            // 检查敌人底部是否在平台表面附近（允许一定误差）
            if (checkX > platform.x && 
                checkX < platform.x + platform.width &&
                y + height >= platform.y - 5 && 
                y + height <= platform.y + platform.height + 15) {
                return true;
            }
            // 也检查敌人是否在平台内部（空中平台）
            if (checkX > platform.x && 
                checkX < platform.x + platform.width &&
                y >= platform.y - height && 
                y <= platform.y + platform.height) {
                return true;
            }
        }
    }
    return false;
}

// 波次管理
function updateWaves() {
    const level = LEVELS[gameState.level];
    
    level.sections.forEach(section => {
        section.spawnZones.forEach((zone, idx) => {
            const zoneKey = `${section.startX}-${idx}`;
            if (!defeatedWaves.includes(zoneKey) && 
                player.x >= zone.trigger && 
                !activeWaves.includes(zoneKey)) {
                activeWaves.push(zoneKey);
                
                zone.enemies.forEach(e => {
                    let spawnX = e.x;
                    let spawnY = e.y;
                    const enemyWidth = e.type === 'boss' ? 70 : 45;
                    const enemyHeight = e.type === 'boss' ? 80 : 65;
                    
                    // 找到生成位置下方最近的平台，调整Y坐标使其站在平台上
                    let foundPlatform = false;
                    for (const platform of platforms) {
                        if (spawnX + enemyWidth > platform.x && 
                            spawnX < platform.x + platform.width &&
                            spawnY + enemyHeight >= platform.y - 10 && 
                            spawnY + enemyHeight <= platform.y + platform.height + 50) {
                            // 调整敌人位置使其站在平台表面
                            spawnY = platform.y - enemyHeight;
                            foundPlatform = true;
                            break;
                        }
                    }
                    
                    // 如果找不到平台，不生成该敌人
                    if (!foundPlatform) {
                        console.log(`Enemy at (${spawnX}, ${spawnY}) skipped - no platform below`);
                        return;
                    }
                    
                    const patrolRange = e.patrolRange || 100;
                    enemies.push({
                        x: spawnX, y: spawnY,
                        width: enemyWidth,
                        height: enemyHeight,
                        type: e.type,
                        health: e.health,
                        maxHealth: e.health,
                        moveDir: 1,
                        shootTimer: Math.random() * 50,
                        animFrame: 0,
                        animTimer: 0,
                        state: 'idle',
                        hitTimer: 0,
                        patrolStart: spawnX - patrolRange,
                        patrolEnd: spawnX + patrolRange,
                        vy: 0
                    });
                });
            }
        });
    });
}

// 射击
function shootBullet() {
    if (player.bulletCooldown > 0 || player.attackTimer > 0) return;
    
    let bulletY = player.isCrouching ? player.y + 40 : player.y + 30;
    
    bullets.push({
        x: player.facingRight ? player.x + player.width : player.x - 15,
        y: bulletY,
        width: 18,
        height: 8,
        vx: player.facingRight ? GAME_CONFIG.bulletSpeed : -GAME_CONFIG.bulletSpeed,
        vy: 0,
        trail: []
    });
    
    player.bulletCooldown = GAME_CONFIG.bulletCooldown;
    createParticles(
        player.facingRight ? player.x + player.width + 10 : player.x - 10,
        bulletY + 4,
        '#ffd700',
        3
    );
}

// 方向射击
function shootBulletDirection(dirX, dirY) {
    if (player.bulletCooldown > 0 || player.attackTimer > 0) return;
    
    const bulletSpeed = GAME_CONFIG.bulletSpeed;
    const startX = player.x + player.width / 2;
    const startY = player.y + 30;
    
    bullets.push({
        x: startX,
        y: startY,
        width: 18,
        height: 8,
        vx: dirX * bulletSpeed,
        vy: dirY * bulletSpeed,
        trail: []
    });
    
    player.bulletCooldown = GAME_CONFIG.bulletCooldown;
    createParticles(startX, startY, '#ffd700', 3);
}

// 近战攻击
function meleeAttack() {
    if (player.meleeCooldown > 0 || player.attackTimer > 0) return;
    
    player.attackTimer = 20;
    player.meleeCooldown = GAME_CONFIG.meleeCooldown;
    player.state = 'attack_melee';
    
    const meleeRange = 53;
    const meleeX = player.facingRight ? player.x + player.width : player.x - meleeRange;
    const meleeBox = {
        x: meleeX,
        y: player.y - 9,
        width: meleeRange,
        height: 45
    };
    
    // 增加玩家自身位置的判定范围（覆盖重叠情况）
    const playerMeleeBox = {
        x: player.x - 10,
        y: player.y - 10,
        width: player.width + 20,
        height: player.height + 20
    };
    
    enemies.forEach((enemy, idx) => {
        // 前方攻击范围或玩家重叠范围都能砍到
        if (rectCollision(meleeBox, enemy) || rectCollision(playerMeleeBox, enemy)) {
            const damage = 2;
            enemy.health -= damage;
            enemy.hitTimer = 10;
            enemy.x += player.direction * 30;
            createParticles(enemy.x + enemy.width/2, enemy.y + enemy.height/2, '#ff8800', 5);
            
            if (enemy.health <= 0) {
                defeatEnemy(idx);
            }
        }
    });
}

// 更新子弹
function updateBullets() {
    bullets = bullets.filter(b => {
        b.trail.push({x: b.x, y: b.y, life: 5});
        b.trail = b.trail.filter(t => { t.life--; return t.life > 0; });
        b.x += b.vx;
        b.y += (b.vy || 0);
        return b.x > camera.x - 20 && b.x < camera.x + GAME_CONFIG.canvasWidth + 20;
    });
    
    // 敌人子弹被砍刀挡掉
    if (player.state === 'attack_melee' && player.attackTimer > 0) {
        const meleeRange = 53;
        const meleeX = player.facingRight ? player.x + player.width : player.x - meleeRange;
        const meleeBox = {
            x: meleeX,
            y: player.y - 9,
            width: meleeRange,
            height: 45
        };
        
        enemyBullets = enemyBullets.filter(b => {
            if (rectCollision(meleeBox, b)) {
                createParticles(b.x, b.y, '#ffd700', 6);
                return false;
            }
            return true;
        });
    }
    
    enemyBullets = enemyBullets.filter(b => {
        b.x += b.vx;
        b.y += (b.vy || 0);
        return b.x > camera.x - 20 && b.x < camera.x + GAME_CONFIG.canvasWidth + 20;
    });
}

// 更新敌人
function updateEnemies() {
    enemies.forEach(enemy => {
        enemy.animTimer++;
        if (enemy.animTimer >= 10) {
            enemy.animTimer = 0;
            enemy.animFrame = (enemy.animFrame + 1) % 4;
        }
        if (enemy.hitTimer > 0) enemy.hitTimer--;
        
        // 敌人重力系统
        if (!enemy.vy) enemy.vy = 0;
        enemy.vy += GAME_CONFIG.gravity * 0.8;
        enemy.y += enemy.vy;
        
        // 平台碰撞
        let enemyOnPlatform = false;
        platforms.forEach(platform => {
            if (enemy.vy >= 0 &&
                enemy.y + enemy.height >= platform.y &&
                enemy.y + enemy.height <= platform.y + platform.height + enemy.vy + 5 &&
                enemy.x + enemy.width > platform.x + 5 &&
                enemy.x < platform.x + platform.width - 5) {
                enemy.y = platform.y - enemy.height;
                enemy.vy = 0;
                enemyOnPlatform = true;
            }
        });
        
        // 如果掉出屏幕，重置位置
        if (enemy.y > GAME_CONFIG.canvasHeight + 100) {
            enemy.y = 200;
            enemy.vy = 0;
        }
        
        // 检测前方是否有坑洞
        function shouldTurnAroundDueToPit(enemy) {
            const checkDistance = 30;
            const checkX = enemy.x + (enemy.moveDir > 0 ? enemy.width + checkDistance : -checkDistance);
            return !hasGroundBelow(checkX, enemy.y, enemy.width, enemy.height);
        }
        
        const distToPlayer = Math.abs(player.x - enemy.x);
        
        if (enemy.type === 'boss') {
            // Boss AI: 在自己的区域内巡逻
            if (enemyOnPlatform) {
                // 检测前方是否有坑洞
                if (shouldTurnAroundDueToPit(enemy)) {
                    enemy.moveDir *= -1;
                }
                
                enemy.x += enemy.moveDir * GAME_CONFIG.enemySpeed * 0.8;
                if (enemy.x <= enemy.patrolStart || enemy.x >= enemy.patrolEnd) {
                    enemy.moveDir *= -1;
                }
            }
        } else if (enemy.type === 'archer' || enemy.type === 'knife_scout') {
            // 弓箭手/飞刀哨兵：在自己的范围内来回巡逻
            if (enemyOnPlatform) {
                // 检测前方是否有坑洞
                if (shouldTurnAroundDueToPit(enemy)) {
                    enemy.moveDir *= -1;
                }
                
                enemy.x += enemy.moveDir * GAME_CONFIG.enemySpeed * 0.6;
                if (enemy.x <= enemy.patrolStart || enemy.x >= enemy.patrolEnd) {
                    enemy.moveDir *= -1;
                }
            }
        } else if (enemy.type === 'captain') {
            // 海盗队长：Boss级敌人
            if (enemyOnPlatform) {
                if (shouldTurnAroundDueToPit(enemy)) {
                    enemy.moveDir *= -1;
                }
                enemy.x += enemy.moveDir * GAME_CONFIG.enemySpeed * 0.8;
                if (enemy.x <= enemy.patrolStart || enemy.x >= enemy.patrolEnd) {
                    enemy.moveDir *= -1;
                }
            }
        } else if (enemy.type === 'ambush_pirate' || enemy.type === 'axe_pirate' || enemy.type === 'musket_gunner' || enemy.type === 'fire_thrower') {
            // 丛林海盗：巡逻
            if (enemyOnPlatform) {
                if (shouldTurnAroundDueToPit(enemy)) {
                    enemy.moveDir *= -1;
                }
                enemy.x += GAME_CONFIG.enemySpeed * enemy.moveDir * 0.5;
                if (enemy.x <= enemy.patrolStart || enemy.x >= enemy.patrolEnd) {
                    enemy.moveDir *= -1;
                }
            }
        } else {
            // 普通敌人：巡逻
            if (enemyOnPlatform) {
                // 检测前方是否有坑洞，如果有则返回
                if (shouldTurnAroundDueToPit(enemy)) {
                    enemy.moveDir *= -1;
                }
                
                enemy.x += GAME_CONFIG.enemySpeed * enemy.moveDir * 0.5;
                if (enemy.x <= enemy.patrolStart || enemy.x >= enemy.patrolEnd) {
                    enemy.moveDir *= -1;
                }
            }
        }
        
        // 射击
        if (distToPlayer < 500) {
            enemy.shootTimer++;
            const shootInterval = enemy.type === 'boss' ? 52 : enemy.type === 'captain' ? 60 : enemy.type === 'archer' ? 104 : enemy.type === 'knife_scout' ? 80 : enemy.type === 'musket_gunner' ? 90 : enemy.type === 'fire_thrower' ? 110 : 130;
            if (enemy.shootTimer >= shootInterval) {
                enemyShoot(enemy);
                enemy.shootTimer = 0;
            }
        }
        
        enemy.state = Math.abs(enemy.moveDir) > 0 ? 'walk' : 'idle';
    });
}

// 敌人射击
function enemyShoot(enemy) {
    const dir = enemy.moveDir > 0 ? 1 : -1;
    
    if (enemy.type === 'archer') {
        // 弓箭：抛物线
        enemyBullets.push({
            x: enemy.x + (dir > 0 ? enemy.width : 0),
            y: enemy.y + 20,
            width: 12,
            height: 12,
            vx: dir * 4,
            vy: -3,
            type: 'arrow'
        });
    } else if (enemy.type === 'knife_scout') {
        // 飞刀：直线快速
        enemyBullets.push({
            x: enemy.x + (dir > 0 ? enemy.width : 0),
            y: enemy.y + 20,
            width: 10,
            height: 10,
            vx: dir * 5,
            vy: 0,
            type: 'knife'
        });
    } else if (enemy.type === 'musket_gunner') {
        // 燧发枪：直线高速
        enemyBullets.push({
            x: enemy.x + (dir > 0 ? enemy.width : 0),
            y: enemy.y + 25,
            width: 10,
            height: 10,
            vx: dir * 5.5,
            type: 'musket'
        });
    } else if (enemy.type === 'fire_thrower') {
        // 火焰瓶：抛物线
        enemyBullets.push({
            x: enemy.x + (dir > 0 ? enemy.width : 0),
            y: enemy.y + 20,
            width: 14,
            height: 14,
            vx: dir * 3,
            vy: -2,
            type: 'fire'
        });
    } else if (enemy.type === 'boss') {
        // Boss: 三连发
        for (let i = -1; i <= 1; i++) {
            enemyBullets.push({
                x: enemy.x + enemy.width/2,
                y: enemy.y + 30,
                width: 14,
                height: 14,
                vx: dir * 4,
                vy: i * 1.5,
                type: 'cannon'
            });
        }
    } else if (enemy.type === 'captain') {
        // 海盗队长：双发
        for (let i = 0; i < 2; i++) {
            enemyBullets.push({
                x: enemy.x + (dir > 0 ? enemy.width : 0),
                y: enemy.y + 25 + i * 8,
                width: 12,
                height: 12,
                vx: dir * 4,
                vy: i === 0 ? -1 : 0,
                type: 'bullet'
            });
        }
    } else {
        enemyBullets.push({
            x: enemy.x + (dir > 0 ? enemy.width : 0),
            y: enemy.y + 25,
            width: 12,
            height: 12,
            vx: dir * 3.5,
            type: 'bullet'
        });
    }
}

// 碰撞检测
function checkCollisions() {
    // 子弹击中敌人
    bullets.forEach((bullet, bi) => {
        enemies.forEach((enemy, ei) => {
            if (rectCollision(bullet, enemy)) {
                bullets.splice(bi, 1);
                enemy.health--;
                enemy.hitTimer = 8;
                createParticles(bullet.x, bullet.y, '#ffd700', 4);
                
                if (enemy.health <= 0) {
                    defeatEnemy(ei);
                }
            }
        });
    });
    
    // 敌人子弹击中玩家
    if (!player.invincible && player.hurtTimer <= 0) {
        enemyBullets.forEach((bullet, i) => {
            if (rectCollision(bullet, player)) {
                enemyBullets.splice(i, 1);
                playerHit(false);
            }
        });
        
        // 敌人碰到玩家
        enemies.forEach(enemy => {
            if (rectCollision(enemy, player)) {
                playerHit(false);
            }
        });
    }
    
    // 收集宝藏
    treasures.forEach((treasure, i) => {
        if (!treasure.collected && rectCollision(player, treasure)) {
            treasure.collected = true;
            gameState.score += treasure.value;
            gameState.levelScore += treasure.value;
            createParticles(treasure.x + 16, treasure.y + 16, '#ffd700', 8);
            updateUI();
        }
    });
    
    // 拾取道具
    items.forEach((item, i) => {
        if (!item.collected && rectCollision(player, item)) {
            item.collected = true;
            gameState.hearts = Math.min(gameState.maxHearts, gameState.hearts + 1);
            createParticles(item.x + 14, item.y + 14, '#ff4466', 8);
            updateUI();
        }
    });
    
    // 检查关卡完成 - 玩家到达终点
    const level = LEVELS[gameState.level];
    if (player.x >= level.levelWidth - 200 && gameState.isPlaying) {
        gameState.isPlaying = false;
        gameState.levelComplete = true;
        gameState.storyTimer = 0;
        gameState.showStory = true;
        document.getElementById('levelScore').textContent = gameState.levelScore;
        showScreen('levelCompleteScreen');
    }
}

// 击败敌人
function defeatEnemy(index) {
    const enemy = enemies[index];
    const points = enemy.type === 'boss' ? 1000 : enemy.type === 'captain' ? 300 : enemy.type === 'officer' ? 200 : 100;
    gameState.score += points;
    gameState.levelScore += points;
    gameState.enemiesDefeated++;
    createParticles(enemy.x + enemy.width/2, enemy.y + enemy.height/2, '#ff4444', 12);
    enemies.splice(index, 1);
    updateUI();
}

// 玩家受伤
function playerHit(isFall) {
    if (player.invincible) return;
    
    gameState.hearts--;
    player.invincible = true;
    player.invincibleTime = GAME_CONFIG.invincibleTime;
    player.hurtTimer = 20;
    player.state = 'hurt';
    
    createParticles(player.x + player.width/2, player.y + player.height/2, '#ff0000', 8);
    updateUI();
    
    if (gameState.hearts <= 0) {
        gameOver();
    }
}

// 游戏结束
function gameOver() {
    gameState.isPlaying = false;
    document.getElementById('finalScore').textContent = gameState.score;
    showScreen('gameOverScreen');
}

// 下一关
function nextLevel() {
    gameState.level++;
    if (gameState.level >= LEVELS.length) {
        gameState.level = 0;
    }
    gameState.hearts = gameState.maxHearts;
    gameState.isPlaying = true;
    gameState.hasCheckpoint = false;
    initLevel(gameState.level);
    updateUI();
    showScreen('gameScreen');
}

// 重新开始
function restartGame() {
    gameState.lives = 1;
    gameState.hearts = gameState.maxHearts;
    gameState.isPlaying = true;
    gameState.hasCheckpoint = false;
    initLevel(gameState.level);
    updateUI();
    showScreen('gameScreen');
}

// 返回菜单
function backToMenu() {
    gameState.isPlaying = false;
    showScreen('startScreen');
}

// 更新松动木板
function updateWobblyPlanks() {
    const level = LEVELS[gameState.level];
    if (!level.wobblyPlanks) return;
    
    level.wobblyPlanks.forEach(plank => {
        if (plank.broken) return;
        
        // 玩家站在木板上
        if (player.x + player.width > plank.x && player.x < plank.x + plank.width &&
            player.y + player.height >= plank.y && player.y + player.height <= plank.y + 10) {
            plank.shakeTimer = (plank.shakeTimer || 0) + 1;
            
            if (plank.shakeTimer > 60) { // 1秒后木板断裂
                plank.health--;
                if (plank.health <= 0) {
                    plank.broken = true;
                    createParticles(plank.x + plank.width/2, plank.y, '#8b4513', 8);
                }
            }
        } else {
            plank.shakeTimer = Math.max(0, (plank.shakeTimer || 0) - 1);
        }
    });
}

// 更新相机
function updateCamera() {
    const level = LEVELS[gameState.level];
    const targetX = player.x - GAME_CONFIG.canvasWidth / 3;
    camera.x += (targetX - camera.x) * 0.1;
    camera.x = Math.max(0, Math.min(level.levelWidth - GAME_CONFIG.canvasWidth, camera.x));
}

// 创建粒子
function createParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 8,
            vy: -Math.random() * 6 - 2,
            life: 1,
            color: color,
            size: Math.random() * 5 + 2
        });
    }
}

// 更新粒子
function updateParticles() {
    particles = particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25;
        p.life -= 0.025;
        return p.life > 0;
    });
}

// 更新UI
function updateUI() {
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('level').textContent = gameState.level + 1;
    
    // 在原本生命的位置显示血量红星
    const heartsContainer = document.querySelector('.hearts');
    if (heartsContainer) {
        heartsContainer.innerHTML = '';
        for (let i = 0; i < gameState.maxHearts; i++) {
            const span = document.createElement('span');
            span.className = 'heart' + (i >= gameState.hearts ? ' lost' : '');
            span.textContent = '❤️';
            heartsContainer.appendChild(span);
        }
    }
}

// 显示屏幕
function showScreen(screenId) {
    ['startScreen', 'gameScreen', 'gameOverScreen', 'levelCompleteScreen'].forEach(id => {
        document.getElementById(id).classList.toggle('hidden', id !== screenId);
    });
}

// 矩形碰撞
function rectCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

// 绘制
function draw() {
    const level = LEVELS[gameState.level];
    
    // 清空画布
    ctx.clearRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);
    
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    // 背景
    drawBackground(level);
    
    // 平台
    platforms.forEach(drawPlatform);
    
    // 检查点
    checkpoints.forEach(drawCheckpoint);
    
    // 道具
    items.forEach(drawItem);
    
    // 宝藏
    treasures.forEach(drawTreasure);
    
    // 松动木板
    if (level.wobblyPlanks) {
        level.wobblyPlanks.forEach(drawWobblyPlank);
    }
    
    // 子弹
    bullets.forEach(drawBullet);
    enemyBullets.forEach(drawEnemyBullet);
    
    // 敌人
    enemies.forEach(drawEnemy);
    
    // 玩家
    drawPlayer();
    
    // 粒子
    particles.forEach(drawParticle);
    
    ctx.restore();
    
    // HUD
    drawHUD();
}

// 绘制背景
function drawBackground(level) {
    const gradient = ctx.createLinearGradient(camera.x, 0, camera.x, GAME_CONFIG.canvasHeight);
    gradient.addColorStop(0, level.background.top);
    gradient.addColorStop(1, level.background.bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(camera.x, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);
    
    // 远景装饰 - 薄雾
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 20; i++) {
        const x = camera.x + i * 100 + Math.sin(Date.now()/2000 + i) * 15;
        const y = 300 + Math.sin(Date.now()/1500 + i * 0.3) * 20;
        ctx.beginPath();
        ctx.ellipse(x, y, 60 + Math.sin(Date.now()/1000 + i) * 10, 20, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 云朵
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    for (let i = 0; i < 8; i++) {
        const x = camera.x + (i * 400 + Date.now()/80) % (level.levelWidth);
        const y = 40 + i * 25;
        drawCloud(x, y, 30 + i * 8);
    }
    
    // 破损海盗船背景
    drawPirateShipBackground(level);
    
    // 动态雾效
    drawFogEffect();
}

// 绘制破损海盗船背景
function drawPirateShipBackground(level) {
    const time = Date.now() / 1000;
    
    // 在商船区绘制破损海盗船
    if (camera.x < 3500) {
        const shipX = 1800 - camera.x * 0.3;
        const shipY = 280;
        const bobY = Math.sin(time * 0.5) * 3;
        
        ctx.save();
        ctx.globalAlpha = 0.4;
        
        // 船体
        ctx.fillStyle = '#5a3a2a';
        ctx.beginPath();
        ctx.moveTo(shipX, shipY + bobY);
        ctx.lineTo(shipX + 120, shipY + bobY);
        ctx.lineTo(shipX + 100, shipY + 40 + bobY);
        ctx.lineTo(shipX + 20, shipY + 40 + bobY);
        ctx.fill();
        
        // 桅杆
        ctx.fillStyle = '#4a2a1a';
        ctx.fillRect(shipX + 50, shipY - 60 + bobY, 6, 60);
        
        // 破损的帆
        ctx.fillStyle = '#8a7a6a';
        ctx.beginPath();
        ctx.moveTo(shipX + 56, shipY - 55 + bobY);
        ctx.lineTo(shipX + 90, shipY - 30 + bobY);
        ctx.lineTo(shipX + 56, shipY - 20 + bobY);
        ctx.fill();
        
        // 破洞
        ctx.fillStyle = '#3a2a1a';
        ctx.beginPath();
        ctx.arc(shipX + 70, shipY - 35 + bobY, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // 海面波光
        ctx.fillStyle = 'rgba(100, 150, 200, 0.3)';
        for (let i = 0; i < 15; i++) {
            const waveX = shipX - 50 + i * 15 + Math.sin(time + i) * 5;
            const waveY = shipY + 45 + bobY + Math.sin(time * 2 + i * 0.5) * 3;
            ctx.fillRect(waveX, waveY, 8, 2);
        }
        
        ctx.restore();
    }
    
    // 在更远的地方再绘制一艘
    if (camera.x > 2000 && camera.x < 5000) {
        const shipX = 3200 - camera.x * 0.2;
        const shipY = 260;
        const bobY = Math.sin(time * 0.4 + 1) * 4;
        
        ctx.save();
        ctx.globalAlpha = 0.3;
        
        // 船体
        ctx.fillStyle = '#4a3020';
        ctx.beginPath();
        ctx.moveTo(shipX, shipY + bobY);
        ctx.lineTo(shipX + 100, shipY + bobY);
        ctx.lineTo(shipX + 80, shipY + 35 + bobY);
        ctx.lineTo(shipX + 15, shipY + 35 + bobY);
        ctx.fill();
        
        // 桅杆
        ctx.fillStyle = '#3a2010';
        ctx.fillRect(shipX + 40, shipY - 50 + bobY, 5, 50);
        
        // 破损的帆
        ctx.fillStyle = '#7a6a5a';
        ctx.beginPath();
        ctx.moveTo(shipX + 45, shipY - 45 + bobY);
        ctx.lineTo(shipX + 75, shipY - 25 + bobY);
        ctx.lineTo(shipX + 45, shipY - 15 + bobY);
        ctx.fill();
        
        ctx.restore();
    }
}

// 动态雾效
function drawFogEffect() {
    const time = Date.now() / 1000;
    
    ctx.save();
    ctx.globalAlpha = 0.08;
    
    for (let i = 0; i < 12; i++) {
        const x = camera.x + (i * 150 + time * 20) % (GAME_CONFIG.canvasWidth + 200) - 100;
        const y = 100 + Math.sin(time * 0.3 + i * 0.5) * 80 + i * 20;
        const size = 40 + Math.sin(time * 0.5 + i) * 15;
        
        const fogGrad = ctx.createRadialGradient(x, y, 0, x, y, size);
        fogGrad.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
        fogGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = fogGrad;
        ctx.beginPath();
        ctx.ellipse(x, y, size * 1.5, size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
}

function drawCloud(x, y, size) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.arc(x + size * 0.8, y - size * 0.3, size * 0.7, 0, Math.PI * 2);
    ctx.arc(x + size * 1.2, y, size * 0.6, 0, Math.PI * 2);
    ctx.fill();
}

// 绘制平台
function drawPlatform(platform) {
    if (platform.type === 'ground') {
        // 地面纹理
        ctx.fillStyle = '#3a2415';
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
        // 草地层
        const grassGrad = ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + 15);
        grassGrad.addColorStop(0, '#4a8c3f');
        grassGrad.addColorStop(1, '#3a6c2f');
        ctx.fillStyle = grassGrad;
        ctx.fillRect(platform.x, platform.y, platform.width, 15);
        
        // 草地细节
        ctx.fillStyle = '#5a9c4f';
        for (let i = 0; i < platform.width; i += 8) {
            ctx.fillRect(platform.x + i, platform.y, 4, 3);
        }
    } else if (platform.type === 'wood') {
        // 木质平台
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
        // 木纹
        ctx.fillStyle = '#8b6433';
        for (let i = 0; i < platform.width; i += 20) {
            ctx.fillRect(platform.x + i, platform.y + 2, 18, 3);
        }
        
        // 高光
        ctx.fillStyle = '#a07848';
        ctx.fillRect(platform.x, platform.y, platform.width, 4);
        
        // 阴影
        ctx.fillStyle = '#4a3418';
        ctx.fillRect(platform.x, platform.y + platform.height - 3, platform.width, 3);
    } else if (platform.type === 'stone') {
        // 石质平台
        ctx.fillStyle = '#5a5a5a';
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
        // 石块纹理
        ctx.fillStyle = '#6a6a6a';
        for (let i = 0; i < platform.width; i += 25) {
            ctx.fillRect(platform.x + i, platform.y + 3, 22, 5);
        }
        
        // 高光
        ctx.fillStyle = '#7a7a7a';
        ctx.fillRect(platform.x, platform.y, platform.width, 3);
    }
}

// 绘制松动木板
function drawWobblyPlank(plank) {
    if (plank.broken) return;
    
    const shake = plank.shakeTimer ? Math.sin(plank.shakeTimer * 0.3) * 3 : 0;
    
    ctx.save();
    ctx.translate(shake, 0);
    
    // 木板
    ctx.fillStyle = '#a0522d';
    ctx.fillRect(plank.x, plank.y, plank.width, 10);
    
    // 裂痕
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plank.x + 10, plank.y);
    ctx.lineTo(plank.x + 20, plank.y + 10);
    ctx.moveTo(plank.x + 40, plank.y);
    ctx.lineTo(plank.x + 35, plank.y + 10);
    ctx.stroke();
    
    // 松动指示
    if (plank.shakeTimer > 0) {
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.fillRect(plank.x, plank.y, plank.width, 10);
    }
    
    ctx.restore();
}

// 绘制检查点
function drawCheckpoint(cp) {
    ctx.fillStyle = cp.activated ? '#00ff88' : '#888';
    ctx.fillRect(cp.x + 15, cp.y, 8, cp.height);
    
    // 旗帜
    ctx.fillStyle = cp.activated ? '#00ff88' : '#ff4444';
    ctx.beginPath();
    ctx.moveTo(cp.x + 23, cp.y);
    ctx.lineTo(cp.x + 45, cp.y + 15);
    ctx.lineTo(cp.x + 23, cp.y + 30);
    ctx.fill();
    
    if (cp.activated) {
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#00ff88';
        ctx.fillRect(cp.x + 15, cp.y, 8, cp.height);
        ctx.shadowBlur = 0;
    }
}

// 绘制玩家
function drawPlayer() {
    ctx.save();
    
    if (player.invincible && Math.floor(player.invincibleTime / 5) % 2 === 0) {
        ctx.globalAlpha = 0.5;
    }
    
    const x = player.x;
    const y = player.y;
    
    // 强制使用代码绘制，不用图片
    if (!player.facingRight) {
        ctx.translate(x + player.width, y);
        ctx.scale(-1, 1);
        ctx.translate(-x, -y);
    }
    
    // ======================================
    // 🎨 开始绘制新海盗角色
    // ======================================
    
    // 腿部（棕色裤子）
    ctx.fillStyle = '#5c3d2e';
    ctx.fillRect(x + 12, y + 45, 9, 15);  // 左腿
    ctx.fillRect(x + 27, y + 45, 9, 15);  // 右腿
    
    // 靴子
    ctx.fillStyle = '#3d2314';
    ctx.fillRect(x + 10, y + 55, 13, 7);
    ctx.fillRect(x + 25, y + 55, 13, 7);
    
    // 上衣（白色衬衣）
    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(x + 12, y + 20, 24, 28);
    
    // 红色外套（主体）
    ctx.fillStyle = '#dc143c';
    ctx.fillRect(x + 8, y + 22, 32, 26);
    
    // 外套金边
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 8, y + 22, 32, 26);
    
    // 外套下摆（燕尾）
    ctx.fillStyle = '#dc143c';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 48);
    ctx.lineTo(x + 2, y + 62);
    ctx.lineTo(x + 15, y + 48);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 48);
    ctx.lineTo(x + 46, y + 62);
    ctx.lineTo(x + 33, y + 48);
    ctx.fill();
    
    // 腰带
    ctx.fillStyle = '#5c3d2e';
    ctx.fillRect(x + 10, y + 40, 28, 6);
    // 腰带扣
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(x + 20, y + 39, 8, 8);
    
    // 头（肤色）
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(x + 24, y + 14, 13, 0, Math.PI * 2);
    ctx.fill();
    
    // 红头巾
    ctx.fillStyle = '#dc143c';
    ctx.beginPath();
    ctx.arc(x + 24, y + 10, 14, Math.PI, 0);
    ctx.fill();
    // 头巾尾巴
    ctx.fillStyle = '#dc143c';
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 10);
    ctx.lineTo(x - 5, y + 5);
    ctx.lineTo(x - 3, y + 18);
    ctx.lineTo(x + 8, y + 15);
    ctx.fill();
    
    // 海盗帽（黑色）
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 5);
    ctx.lineTo(x + 24, y - 12);
    ctx.lineTo(x + 40, y + 5);
    ctx.lineTo(x + 44, y + 18);
    ctx.lineTo(x + 4, y + 18);
    ctx.fill();
    
    // 帽子金边
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 6);
    ctx.lineTo(x + 24, y - 10);
    ctx.lineTo(x + 42, y + 6);
    ctx.stroke();
    
    // 帽子上的骷髅头
    ctx.fillStyle = '#f5f5f5';
    ctx.beginPath();
    ctx.arc(x + 24, y + 2, 5, 0, Math.PI * 2);
    ctx.fill();
    // 骷髅眼睛
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 21, y + 1, 2, 3);
    ctx.fillRect(x + 25, y + 1, 2, 3);
    // 骷髅骨头
    ctx.strokeStyle = '#f5f5f5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 16, y - 2);
    ctx.lineTo(x + 32, y + 6);
    ctx.moveTo(x + 32, y - 2);
    ctx.lineTo(x + 16, y + 6);
    ctx.stroke();
    
    // 眼睛
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 20, y + 12, 3, 4);
    ctx.fillRect(x + 26, y + 12, 3, 4);
    // 眉毛
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 9);
    ctx.lineTo(x + 23, y + 8);
    ctx.moveTo(x + 25, y + 8);
    ctx.lineTo(x + 30, y + 9);
    ctx.stroke();
    
    // 大胡子
    ctx.fillStyle = '#2d1810';
    ctx.beginPath();
    ctx.arc(x + 24, y + 22, 9, 0, Math.PI);
    ctx.fill();
    // 胡子细节
    ctx.fillRect(x + 18, y + 18, 12, 5);
    
    // 耳环（金）
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(x + 12, y + 16, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // 手臂（持枪）
    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(x + 34, y + 24, 14, 8);
    
    // 手枪
    // 枪柄
    ctx.fillStyle = '#5c3d2e';
    ctx.fillRect(x + 36, y + 26, 10, 12);
    // 枪身
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(x + 42, y + 22, 20, 8);
    // 枪管
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x + 58, y + 23, 8, 6);
    // 扳机
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(x + 46, y + 30, 4, 4);
    
    // ======================================
    // 近战攻击动画
    // ======================================
    if (player.state === 'attack_melee' && player.attackTimer > 0) {
        const swingProgress = 1 - (player.attackTimer / 20);
        const swingAngle = swingProgress * Math.PI;
        
        ctx.save();
        ctx.translate(x + 25, y + 30);
        ctx.rotate(swingAngle - Math.PI / 2);
        
        // 砍刀
        ctx.fillStyle = '#c0c0c0';
        ctx.beginPath();
        ctx.moveTo(-5, -7);
        ctx.lineTo(5, -7);
        ctx.lineTo(8, -47);
        ctx.lineTo(-8, -47);
        ctx.fill();
        
        ctx.restore();
    }
    
    ctx.restore();
}

// 绘制敌人
function drawEnemy(enemy) {
    const x = enemy.x;
    const y = enemy.y;
    const scale = enemy.type === 'boss' ? 2.0 : 1.5;
    const dir = enemy.moveDir > 0 ? 1 : -1;
    
    ctx.save();
    
    // 受击闪白
    if (enemy.hitTimer > 0) {
        ctx.globalAlpha = 0.7;
    }
    
    // 强制使用代码绘制，不用GIF
    if (dir === -1) {
        ctx.translate(x + enemy.width, y);
        ctx.scale(-1, 1);
        ctx.translate(-x, -y);
    }
    
    // ======================================
    // 🎨 绘制英国皇家海军军官
    // ======================================
    
    // 腿部（白色裤子）
    ctx.fillStyle = '#f0f0f0';
    const legAnim = enemy.state === 'walk' ? Math.sin(enemy.animFrame * Math.PI / 2) * 3 : 0;
    ctx.fillRect(x + 12, y + 48 + legAnim, 10, 15 - legAnim);
    ctx.fillRect(x + 26, y + 48 - legAnim, 10, 15 + legAnim);
    
    // 黑色靴子
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 10, y + 58, 14, 8);
    ctx.fillRect(x + 24, y + 58, 14, 8);
    // 靴子金边
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 10, y + 58, 14, 8);
    ctx.strokeRect(x + 24, y + 58, 14, 8);
    
    // 白色马甲/衬衣
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(x + 14, y + 22, 20, 28);
    
    // 蓝色军大衣
    ctx.fillStyle = '#1a3a6a';
    ctx.fillRect(x + 8, y + 20, 32, 30);
    
    // 大衣金边装饰
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 8, y + 20, 32, 30);
    
    // 大衣翻领
    ctx.fillStyle = '#0a2040';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 20);
    ctx.lineTo(x + 20, y + 35);
    ctx.lineTo(x + 8, y + 50);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 20);
    ctx.lineTo(x + 28, y + 35);
    ctx.lineTo(x + 40, y + 50);
    ctx.fill();
    
    // 金色纽扣
    ctx.fillStyle = '#ffd700';
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(x + 24, y + 30 + i * 7, 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 红色肩章
    ctx.fillStyle = '#dc143c';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 18);
    ctx.lineTo(x + 14, y + 22);
    ctx.lineTo(x + 6, y + 26);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 42, y + 18);
    ctx.lineTo(x + 34, y + 22);
    ctx.lineTo(x + 42, y + 26);
    ctx.fill();
    // 肩章金色装饰
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(x + 7, y + 20, 5, 3);
    ctx.fillRect(x + 36, y + 20, 5, 3);
    
    // 头部（肤色）
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(x + 24, y + 12, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // 头发（黑色）
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(x + 24, y + 8, 11, Math.PI, 0);
    ctx.fill();
    
    // 三角帽
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 2);
    ctx.lineTo(x + 24, y - 10);
    ctx.lineTo(x + 40, y + 2);
    ctx.lineTo(x + 44, y + 14);
    ctx.lineTo(x + 4, y + 14);
    ctx.fill();
    
    // 帽子金边
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 3);
    ctx.lineTo(x + 24, y - 8);
    ctx.lineTo(x + 42, y + 3);
    ctx.stroke();
    
    // 帽子上的英国国旗（米字旗）
    // 白色十字
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 24, y - 5);
    ctx.lineTo(x + 24, y + 6);
    ctx.moveTo(x + 16, y + 0);
    ctx.lineTo(x + 32, y + 0);
    ctx.stroke();
    // 红色十字
    ctx.strokeStyle = '#dc143c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 24, y - 5);
    ctx.lineTo(x + 24, y + 6);
    ctx.moveTo(x + 16, y + 0);
    ctx.lineTo(x + 32, y + 0);
    ctx.stroke();
    
    // 眼睛
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 20, y + 10, 3, 4);
    ctx.fillRect(x + 26, y + 10, 3, 4);
    
    // 眉毛
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 17, y + 7);
    ctx.lineTo(x + 23, y + 6);
    ctx.moveTo(x + 25, y + 6);
    ctx.lineTo(x + 31, y + 7);
    ctx.stroke();
    
    // 坏笑的嘴
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 24, y + 18, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();
    
    // 手臂
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(x + 34, y + 26, 12, 8);
    
    // 手枪
    // 枪柄
    ctx.fillStyle = '#5c3d2e';
    ctx.fillRect(x + 36, y + 28, 9, 10);
    // 枪身
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(x + 41, y + 24, 18, 7);
    // 枪管
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x + 55, y + 25, 7, 5);
    
    // Boss 标签
    if (enemy.type === 'boss' || enemy.type === 'captain') {
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('BOSS', x + 24, y - 10);
    }
    
    ctx.restore();
}

// 绘制道具 - 爱心回血
function drawItem(item) {
    if (item.collected) return;
    
    item.bobOffset += 0.05;
    const yOffset = Math.sin(item.bobOffset) * 4;
    
    ctx.save();
    
    // 爱心
    ctx.fillStyle = '#ff4466';
    ctx.shadowColor = '#ff4466';
    ctx.shadowBlur = 15;
    ctx.font = '26px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('❤', item.x + 14, item.y + 24 + yOffset);
    
    ctx.shadowBlur = 0;
    ctx.restore();
}

// 绘制宝藏
function drawTreasure(treasure) {
    if (treasure.collected) return;
    
    treasure.bobOffset += 0.05;
    const yOffset = Math.sin(treasure.bobOffset) * 3;
    
    ctx.save();
    ctx.fillStyle = '#ffd700';
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 15;
    
    // 宝箱主体
    ctx.fillRect(treasure.x + 2, treasure.y + 8 + yOffset, 28, 20);
    
    // 箱盖
    ctx.fillStyle = '#e6c200';
    ctx.fillRect(treasure.x, treasure.y + 4 + yOffset, 32, 8);
    
    // 金属包边
    ctx.fillStyle = '#c9a84c';
    ctx.fillRect(treasure.x + 2, treasure.y + 6 + yOffset, 28, 2);
    ctx.fillRect(treasure.x + 2, treasure.y + 24 + yOffset, 28, 2);
    
    // 锁
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(treasure.x + 12, treasure.y + 14 + yOffset, 8, 8);
    ctx.fillStyle = '#c9a84c';
    ctx.fillRect(treasure.x + 14, treasure.y + 16 + yOffset, 4, 4);
    
    ctx.shadowBlur = 0;
    ctx.restore();
}

// 绘制子弹
function drawBullet(bullet) {
    // 弹道轨迹
    bullet.trail.forEach(t => {
        ctx.fillStyle = `rgba(255,215,0,${t.life / 5})`;
        ctx.fillRect(t.x, t.y, bullet.width * 0.6, bullet.height * 0.6);
    });
    
    ctx.fillStyle = '#ffd700';
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 12;
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    
    // 弹头高光
    ctx.fillStyle = '#fff';
    ctx.fillRect(bullet.x + (bullet.vx > 0 ? bullet.width - 4 : 0), bullet.y + 2, 4, 4);
    
    ctx.shadowBlur = 0;
}

function drawEnemyBullet(bullet) {
    ctx.fillStyle = '#ff4444';
    ctx.shadowColor = '#ff4444';
    ctx.shadowBlur = 10;
    
    if (bullet.type === 'arrow') {
        // 箭矢
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width/2, bullet.y + bullet.height/2, bullet.width/2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8b6914';
        ctx.fillRect(bullet.x - (bullet.vx > 0 ? 8 : -2), bullet.y + 4, 12, 4);
    } else if (bullet.type === 'cannon') {
        // 炮弹
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width/2, bullet.y + bullet.height/2, bullet.width/2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff8800';
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width/2, bullet.y + bullet.height/2, bullet.width/3, 0, Math.PI * 2);
        ctx.fill();
    } else if (bullet.type === 'knife') {
        // 飞刀
        ctx.fillStyle = '#cccccc';
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width/2, bullet.y + bullet.height/2, bullet.width/2, 0, Math.PI * 2);
        ctx.fill();
    } else if (bullet.type === 'musket') {
        // 燧发枪子弹
        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width/2, bullet.y + bullet.height/2, bullet.width/2, 0, Math.PI * 2);
        ctx.fill();
    } else if (bullet.type === 'fire') {
        // 火焰瓶
        ctx.fillStyle = '#ff4400';
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width/2, bullet.y + bullet.height/2, bullet.width/2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width/2, bullet.y + bullet.height/2, bullet.width/3, 0, Math.PI * 2);
        ctx.fill();
    } else {
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width/2, bullet.y + bullet.height/2, bullet.width/2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.shadowBlur = 0;
}

// 绘制粒子
function drawParticle(p) {
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

// 绘制剧情字幕
function drawStorySubtitle() {
    const level = LEVELS[gameState.level];
    const storyText = level.story.ending;
    
    ctx.save();
    
    // 半透明背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, GAME_CONFIG.canvasHeight - 100, GAME_CONFIG.canvasWidth, 100);
    
    // 金色边框
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, GAME_CONFIG.canvasHeight - 90, GAME_CONFIG.canvasWidth - 40, 80);
    
    // 文字
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // 打字机效果
    const visibleLength = Math.min(storyText.length, Math.floor(gameState.storyTimer / 3));
    const displayText = storyText.substring(0, visibleLength);
    
    ctx.fillText(displayText, GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight - 50);
    
    ctx.restore();
}

// 绘制HUD
function drawHUD() {
    // 保存提示
    if (gameState.showSavePrompt && gameState.saveTimer > 0) {
        gameState.saveTimer--;
        ctx.fillStyle = `rgba(0,255,136,${gameState.saveTimer / 60})`;
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('✓ 游戏已保存', GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight - 30);
        if (gameState.saveTimer <= 0) gameState.showSavePrompt = false;
    }
    
    // 暂停
    if (gameState.isPaused) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏暂停', GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight / 2);
        ctx.font = '18px Arial';
        ctx.fillStyle = '#fff';
        ctx.fillText('按 P 或 ESC 继续', GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight / 2 + 40);
    }
    
    // 剧情字幕
    if (gameState.showStory) {
        drawStorySubtitle();
    }
}

// 游戏循环
function gameLoop() {
    if (gameState.isPlaying) {
        if (!gameState.isPaused) {
            updatePlayer();
            updateWaves();
            updateEnemies();
            updateBullets();
            updateWobblyPlanks();
            checkCollisions();
            updateParticles();
            updateCamera();
        }
        draw();
    }
    
    // 更新剧情字幕计时器
    if (gameState.showStory) {
        gameState.storyTimer = (gameState.storyTimer || 0) + 1;
        if (gameState.storyTimer > 300) { // 5秒后隐藏
            gameState.showStory = false;
        }
    }
    
    requestAnimationFrame(gameLoop);
}

// 初始化
window.onload = () => {
    initDOM();
};