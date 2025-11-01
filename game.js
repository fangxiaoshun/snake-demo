/**
 * 贪吃蛇游戏 - JavaScript 版本
 * 使用 HTML5 Canvas 实现
 */

// ==================== 游戏配置常量 ====================

// 获取画布和上下文
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏区域设置
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const BLOCK_SIZE = 20;  // 每个方块的大小
const GRID_WIDTH = CANVAS_WIDTH / BLOCK_SIZE;   // 网格宽度
const GRID_HEIGHT = CANVAS_HEIGHT / BLOCK_SIZE; // 网格高度

// 颜色配置
const COLORS = {
    background: '#1a1a2e',      // 深蓝黑色背景
    snakeHead: '#00ff88',       // 亮绿色蛇头
    snakeBody: '#00cc6a',       // 绿色蛇身
    food: '#ffcc00',            // 金黄色食物
    grid: '#2a2a3e',            // 网格线颜色
    text: '#ffffff'             // 白色文字
};

// 速度配置（每秒帧数）
const SPEEDS = {
    slow: 5,        // 简单模式
    normal: 8,      // 普通模式
    fast: 12,       // 困难模式
    extreme: 18     // 极限模式
};

// ==================== 游戏状态变量 ====================

let snake = [];                 // 蛇的身体数组（存储每节的坐标）
let direction = 'right';        // 当前移动方向
let nextDirection = 'right';    // 下一步移动方向（用于防止反向）
let food = { x: 0, y: 0 };     // 食物位置
let score = 0;                  // 当前分数
let highScore = 0;              // 最高分数
let gameLoop = null;            // 游戏循环定时器
let isGameRunning = false;      // 游戏是否正在运行
let isPaused = false;           // 游戏是否暂停
let currentSpeed = SPEEDS.normal; // 当前游戏速度

// ==================== 初始化函数 ====================

/**
 * 初始化游戏
 * 设置蛇的初始位置、生成食物、重置分数
 */
function initGame() {
    // 初始化蛇（从中心位置开始，长度为3）
    const centerX = Math.floor(GRID_WIDTH / 2);
    const centerY = Math.floor(GRID_HEIGHT / 2);
    
    snake = [
        { x: centerX, y: centerY },      // 蛇头
        { x: centerX - 1, y: centerY },  // 蛇身
        { x: centerX - 2, y: centerY }   // 蛇尾
    ];
    
    // 设置初始方向
    direction = 'right';
    nextDirection = 'right';
    
    // 重置分数
    score = 0;
    updateScoreDisplay();
    
    // 生成第一个食物
    generateFood();
    
    // 绘制游戏画面
    drawGame();
}

/**
 * 生成食物
 * 随机生成食物位置，确保不在蛇身上
 */
function generateFood() {
    let newFood;
    let isOnSnake;
    
    do {
        // 随机生成位置
        newFood = {
            x: Math.floor(Math.random() * GRID_WIDTH),
            y: Math.floor(Math.random() * GRID_HEIGHT)
        };
        
        // 检查食物是否在蛇身上
        isOnSnake = snake.some(segment => 
            segment.x === newFood.x && segment.y === newFood.y
        );
    } while (isOnSnake);
    
    food = newFood;
}

// ==================== 游戏逻辑函数 ====================

/**
 * 更新游戏状态
 * 处理蛇的移动、吃食物、碰撞检测
 */
function updateGame() {
    if (isPaused) return;
    
    // 更新方向（防止在一帧内反向）
    direction = nextDirection;
    
    // 获取蛇头当前位置
    const head = { ...snake[0] };
    
    // 根据方向计算新的蛇头位置
    switch (direction) {
        case 'up':
            head.y -= 1;
            break;
        case 'down':
            head.y += 1;
            break;
        case 'left':
            head.x -= 1;
            break;
        case 'right':
            head.x += 1;
            break;
    }
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
        gameOver();
        return;
    }
    
    // 检查是否撞到自己
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    // 将新的蛇头添加到数组开头
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 增加分数
        score++;
        updateScoreDisplay();
        
        // 生成新食物
        generateFood();
        
        // 播放吃食物音效（可选）
        playEatSound();
    } else {
        // 没吃到食物，移除蛇尾（保持长度不变）
        snake.pop();
    }
    
    // 重绘游戏画面
    drawGame();
}

/**
 * 游戏结束处理
 */
function gameOver() {
    // 停止游戏循环
    stopGame();
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        updateScoreDisplay();
    }
    
    // 显示游戏结束模态框
    showGameOverModal();
}

/**
 * 开始游戏
 */
function startGame() {
    if (isGameRunning) return;
    
    // 初始化游戏
    initGame();
    
    // 设置游戏状态
    isGameRunning = true;
    isPaused = false;
    
    // 启动游戏循环
    gameLoop = setInterval(updateGame, 1000 / currentSpeed);
    
    // 更新按钮状态
    updateButtonStates();
    
    // 隐藏游戏结束模态框
    hideGameOverModal();
}

/**
 * 暂停/恢复游戏
 */
function togglePause() {
    if (!isGameRunning) return;
    
    isPaused = !isPaused;
    
    // 更新按钮文字
    document.getElementById('pause-btn').textContent = isPaused ? '继续' : '暂停';
    
    // 如果暂停，在画布上显示提示
    if (isPaused) {
        drawPauseScreen();
    } else {
        drawGame();
    }
}

/**
 * 停止游戏
 */
function stopGame() {
    isGameRunning = false;
    isPaused = false;
    
    if (gameLoop) {
        clearInterval(gameLoop);
        gameLoop = null;
    }
    
    updateButtonStates();
}

/**
 * 重新开始游戏
 */
function restartGame() {
    stopGame();
    startGame();
}

// ==================== 绘制函数 ====================

/**
 * 绘制游戏画面
 */
function drawGame() {
    // 清空画布
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 绘制网格（可选）
    drawGrid();
    
    // 绘制食物
    drawFood();
    
    // 绘制蛇
    drawSnake();
}

/**
 * 绘制网格
 */
function drawGrid() {
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.5;
    
    // 绘制垂直线
    for (let x = 0; x <= CANVAS_WIDTH; x += BLOCK_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
        ctx.stroke();
    }
    
    // 绘制水平线
    for (let y = 0; y <= CANVAS_HEIGHT; y += BLOCK_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
    }
}

/**
 * 绘制蛇
 */
function drawSnake() {
    snake.forEach((segment, index) => {
        // 蛇头使用不同颜色
        ctx.fillStyle = index === 0 ? COLORS.snakeHead : COLORS.snakeBody;
        
        // 绘制方块
        ctx.fillRect(
            segment.x * BLOCK_SIZE + 1,
            segment.y * BLOCK_SIZE + 1,
            BLOCK_SIZE - 2,
            BLOCK_SIZE - 2
        );
        
        // 蛇头添加眼睛
        if (index === 0) {
            ctx.fillStyle = '#000000';
            const eyeSize = 3;
            const eyeOffset = 6;
            
            // 根据方向调整眼睛位置
            if (direction === 'right' || direction === 'left') {
                const eyeX = segment.x * BLOCK_SIZE + (direction === 'right' ? BLOCK_SIZE - eyeOffset : eyeOffset);
                ctx.fillRect(eyeX, segment.y * BLOCK_SIZE + 5, eyeSize, eyeSize);
                ctx.fillRect(eyeX, segment.y * BLOCK_SIZE + 12, eyeSize, eyeSize);
            } else {
                const eyeY = segment.y * BLOCK_SIZE + (direction === 'down' ? BLOCK_SIZE - eyeOffset : eyeOffset);
                ctx.fillRect(segment.x * BLOCK_SIZE + 5, eyeY, eyeSize, eyeSize);
                ctx.fillRect(segment.x * BLOCK_SIZE + 12, eyeY, eyeSize, eyeSize);
            }
        }
    });
}

/**
 * 绘制食物
 */
function drawFood() {
    ctx.fillStyle = COLORS.food;
    
    // 绘制圆形食物
    ctx.beginPath();
    ctx.arc(
        food.x * BLOCK_SIZE + BLOCK_SIZE / 2,
        food.y * BLOCK_SIZE + BLOCK_SIZE / 2,
        BLOCK_SIZE / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // 添加高光效果
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(
        food.x * BLOCK_SIZE + BLOCK_SIZE / 2 - 3,
        food.y * BLOCK_SIZE + BLOCK_SIZE / 2 - 3,
        3,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

/**
 * 绘制暂停画面
 */
function drawPauseScreen() {
    // 半透明遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 暂停文字
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('游戏暂停', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    
    ctx.font = '24px Arial';
    ctx.fillText('按空格键或点击"继续"按钮恢复游戏', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
}

// ==================== 界面更新函数 ====================

/**
 * 更新分数显示
 */
function updateScoreDisplay() {
    document.getElementById('current-score').textContent = score;
    document.getElementById('high-score').textContent = highScore;
}

/**
 * 更新按钮状态
 */
function updateButtonStates() {
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const restartBtn = document.getElementById('restart-btn');
    
    if (isGameRunning) {
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        pauseBtn.textContent = isPaused ? '继续' : '暂停';
    } else {
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        pauseBtn.textContent = '暂停';
    }
}

/**
 * 显示游戏结束模态框
 */
function showGameOverModal() {
    const modal = document.getElementById('game-over-modal');
    const finalScoreSpan = document.getElementById('final-score');
    const encouragementText = document.getElementById('encouragement-text');
    
    finalScoreSpan.textContent = score;
    
    // 根据分数显示不同的鼓励语
    let encouragement = '';
    if (score === 0) {
        encouragement = '加油！下次一定能吃到食物的！';
    } else if (score < 5) {
        encouragement = '不错的开始！继续努力！';
    } else if (score < 10) {
        encouragement = '做得很好！你在进步！';
    } else if (score < 20) {
        encouragement = '厉害！你很有天赋！';
    } else if (score < 30) {
        encouragement = '太棒了！你是贪吃蛇高手！';
    } else {
        encouragement = '天哪！你简直是传说中的蛇王！👑';
    }
    
    if (score === highScore && score > 0) {
        encouragement += ' 🎉 恭喜创造新纪录！';
    }
    
    encouragementText.textContent = encouragement;
    modal.classList.remove('hidden');
}

/**
 * 隐藏游戏结束模态框
 */
function hideGameOverModal() {
    document.getElementById('game-over-modal').classList.add('hidden');
}

// ==================== 输入处理函数 ====================

/**
 * 改变蛇的移动方向
 * @param {string} newDirection - 新方向
 */
function changeDirection(newDirection) {
    // 防止反向移动
    if (
        (newDirection === 'up' && direction !== 'down') ||
        (newDirection === 'down' && direction !== 'up') ||
        (newDirection === 'left' && direction !== 'right') ||
        (newDirection === 'right' && direction !== 'left')
    ) {
        nextDirection = newDirection;
    }
}

/**
 * 键盘事件处理
 */
document.addEventListener('keydown', (event) => {
    // 防止方向键滚动页面
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
        event.preventDefault();
    }
    
    // 方向键控制
    switch (event.code) {
        case 'ArrowUp':
            changeDirection('up');
            break;
        case 'ArrowDown':
            changeDirection('down');
            break;
        case 'ArrowLeft':
            changeDirection('left');
            break;
        case 'ArrowRight':
            changeDirection('right');
            break;
        case 'Space':
            // 空格键暂停/继续
            togglePause();
            break;
    }
});

// ==================== 事件监听器 ====================

// 开始按钮
document.getElementById('start-btn').addEventListener('click', startGame);

// 暂停按钮
document.getElementById('pause-btn').addEventListener('click', togglePause);

// 重新开始按钮
document.getElementById('restart-btn').addEventListener('click', restartGame);

// 模态框重新开始按钮
document.getElementById('modal-restart-btn').addEventListener('click', () => {
    hideGameOverModal();
    restartGame();
});

// 速度选择
document.getElementById('speed-select').addEventListener('change', (event) => {
    const speedKey = event.target.value;
    currentSpeed = SPEEDS[speedKey];
    
    // 更新速度显示
    const speedNames = {
        slow: '简单',
        normal: '普通',
        fast: '困难',
        extreme: '极限'
    };
    document.getElementById('speed-level').textContent = speedNames[speedKey];
    
    // 如果游戏正在运行，重新设置定时器
    if (isGameRunning && !isPaused) {
        clearInterval(gameLoop);
        gameLoop = setInterval(updateGame, 1000 / currentSpeed);
    }
});

// 移动端控制按钮
document.getElementById('up-btn').addEventListener('click', () => changeDirection('up'));
document.getElementById('down-btn').addEventListener('click', () => changeDirection('down'));
document.getElementById('left-btn').addEventListener('click', () => changeDirection('left'));
document.getElementById('right-btn').addEventListener('click', () => changeDirection('right'));

// 点击模态框外部关闭
document.getElementById('game-over-modal').addEventListener('click', (event) => {
    if (event.target.id === 'game-over-modal') {
        hideGameOverModal();
    }
});

// ==================== 音效函数（可选）====================

/**
 * 播放吃食物音效
 */
function playEatSound() {
    // 使用 Web Audio API 生成简单的音效
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
        // 如果音效播放失败，静默忽略
        console.log('Audio not supported');
    }
}

// ==================== 初始化 ====================

// 页面加载完成后的初始化
window.addEventListener('load', () => {
    // 从本地存储读取最高分
    highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
    updateScoreDisplay();
    
    // 绘制初始画面
    initGame();
    
    console.log('贪吃蛇游戏已加载！');
    console.log('使用方向键控制蛇的移动');
    console.log('按空格键暂停/继续游戏');
});

