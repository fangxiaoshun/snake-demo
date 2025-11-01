"""
贪吃蛇游戏
使用 Pygame 实现的经典贪吃蛇小游戏
"""

import pygame
import random
import sys

# 初始化 Pygame
pygame.init()

# 定义颜色常量 (R, G, B)
BLACK = (0, 0, 0)           # 黑色 - 背景色
WHITE = (255, 255, 255)     # 白色 - 文字颜色
RED = (213, 50, 80)         # 红色 - 游戏结束提示
GREEN = (0, 255, 0)         # 绿色 - 蛇身
LIGHT_GREEN = (144, 238, 144)  # 浅绿色 - 蛇头
YELLOW = (255, 255, 102)    # 黄色 - 食物

# 游戏窗口设置
WINDOW_WIDTH = 800          # 窗口宽度
WINDOW_HEIGHT = 600         # 窗口高度
BLOCK_SIZE = 20             # 每个方块的大小（蛇身和食物）

# 创建游戏窗口
screen = pygame.display.set_mode((WINDOW_WIDTH, WINDOW_HEIGHT))
pygame.display.set_caption('贪吃蛇游戏')

# 设置游戏时钟（控制游戏速度）
clock = pygame.time.Clock()

# 设置字体
font_style = pygame.font.SysFont("simhei", 25)      # 普通文字字体
score_font = pygame.font.SysFont("simhei", 35)      # 分数字体


def display_score(score):
    """
    显示当前分数
    
    参数:
        score: 当前游戏分数
    """
    value = score_font.render(f"分数: {score}", True, WHITE)
    screen.blit(value, [10, 10])


def draw_snake(snake_list):
    """
    绘制蛇的身体
    
    参数:
        snake_list: 包含蛇身所有方块坐标的列表
    """
    # 绘制蛇头（使用浅绿色）
    pygame.draw.rect(screen, LIGHT_GREEN, 
                     [snake_list[-1][0], snake_list[-1][1], BLOCK_SIZE, BLOCK_SIZE])
    
    # 绘制蛇身（使用绿色）
    for segment in snake_list[:-1]:
        pygame.draw.rect(screen, GREEN, 
                         [segment[0], segment[1], BLOCK_SIZE, BLOCK_SIZE])


def display_message(msg, color, y_offset=0):
    """
    在屏幕中央显示消息
    
    参数:
        msg: 要显示的消息文本
        color: 文字颜色
        y_offset: 垂直偏移量（用于多行显示）
    """
    message = font_style.render(msg, True, color)
    text_rect = message.get_rect(center=(WINDOW_WIDTH / 2, WINDOW_HEIGHT / 2 + y_offset))
    screen.blit(message, text_rect)


def game_loop():
    """
    游戏主循环函数
    控制游戏的核心逻辑
    """
    # 游戏状态标志
    game_over = False       # 游戏是否结束
    game_close = False      # 游戏是否显示结束画面
    
    # 蛇的初始位置（屏幕中央）
    snake_x = WINDOW_WIDTH // 2
    snake_y = WINDOW_HEIGHT // 2
    
    # 蛇的移动变化量
    snake_x_change = 0
    snake_y_change = 0
    
    # 蛇的身体列表（存储每个方块的坐标）
    snake_list = []
    snake_length = 1        # 蛇的初始长度
    
    # 随机生成食物位置（必须对齐网格）
    food_x = round(random.randrange(0, WINDOW_WIDTH - BLOCK_SIZE) / BLOCK_SIZE) * BLOCK_SIZE
    food_y = round(random.randrange(0, WINDOW_HEIGHT - BLOCK_SIZE) / BLOCK_SIZE) * BLOCK_SIZE
    
    # 游戏主循环
    while not game_over:
        
        # 游戏结束画面循环
        while game_close:
            screen.fill(BLACK)
            display_message("游戏结束!", RED, -50)
            display_message(f"你的分数: {snake_length - 1}", WHITE, 0)
            display_message("按 Q-退出 或 C-重新开始", WHITE, 50)
            display_score(snake_length - 1)
            pygame.display.update()
            
            # 处理游戏结束后的按键事件
            for event in pygame.event.get():
                if event.type == pygame.KEYDOWN:
                    if event.key == pygame.K_q:         # 按 Q 退出游戏
                        game_over = True
                        game_close = False
                    if event.key == pygame.K_c:         # 按 C 重新开始
                        game_loop()                     # 递归调用重新开始游戏
                        return
                if event.type == pygame.QUIT:           # 点击关闭按钮
                    game_over = True
                    game_close = False
        
        # 事件处理循环
        for event in pygame.event.get():
            if event.type == pygame.QUIT:               # 点击关闭按钮
                game_over = True
            
            # 键盘按键事件处理
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_LEFT and snake_x_change == 0:     # 左方向键
                    snake_x_change = -BLOCK_SIZE
                    snake_y_change = 0
                elif event.key == pygame.K_RIGHT and snake_x_change == 0:  # 右方向键
                    snake_x_change = BLOCK_SIZE
                    snake_y_change = 0
                elif event.key == pygame.K_UP and snake_y_change == 0:     # 上方向键
                    snake_x_change = 0
                    snake_y_change = -BLOCK_SIZE
                elif event.key == pygame.K_DOWN and snake_y_change == 0:   # 下方向键
                    snake_x_change = 0
                    snake_y_change = BLOCK_SIZE
        
        # 检测是否撞墙（边界检测）
        if snake_x >= WINDOW_WIDTH or snake_x < 0 or snake_y >= WINDOW_HEIGHT or snake_y < 0:
            game_close = True
        
        # 更新蛇头位置
        snake_x += snake_x_change
        snake_y += snake_y_change
        
        # 填充背景色
        screen.fill(BLACK)
        
        # 绘制食物
        pygame.draw.rect(screen, YELLOW, [food_x, food_y, BLOCK_SIZE, BLOCK_SIZE])
        
        # 更新蛇的身体列表
        snake_head = [snake_x, snake_y]
        snake_list.append(snake_head)
        
        # 如果蛇的长度超过限制，删除最后一节
        if len(snake_list) > snake_length:
            del snake_list[0]
        
        # 检测是否撞到自己（自碰撞检测）
        for segment in snake_list[:-1]:
            if segment == snake_head:
                game_close = True
        
        # 绘制蛇
        draw_snake(snake_list)
        
        # 显示分数
        display_score(snake_length - 1)
        
        # 刷新屏幕显示
        pygame.display.update()
        
        # 检测是否吃到食物
        if snake_x == food_x and snake_y == food_y:
            # 重新生成食物位置
            food_x = round(random.randrange(0, WINDOW_WIDTH - BLOCK_SIZE) / BLOCK_SIZE) * BLOCK_SIZE
            food_y = round(random.randrange(0, WINDOW_HEIGHT - BLOCK_SIZE) / BLOCK_SIZE) * BLOCK_SIZE
            # 蛇的长度增加
            snake_length += 1
        
        # 控制游戏速度（每秒10帧）
        clock.tick(8)
    
    # 退出游戏
    pygame.quit()
    sys.exit()


# 主程序入口
if __name__ == "__main__":
    print("=" * 50)
    print("贪吃蛇游戏启动")
    print("=" * 50)
    print("游戏说明:")
    print("- 使用方向键控制蛇的移动")
    print("- 吃到黄色食物可以增加长度和分数")
    print("- 不要撞墙，不要咬到自己")
    print("- 按 Q 退出，按 C 重新开始")
    print("=" * 50)
    print("\n游戏开始！祝你好运！\n")
    
    # 启动游戏主循环
    game_loop()

