// GamepadDemo.tsx - Xbox Controller Layout
import React, { useState, useEffect } from 'react';
import './pad.css';

// Xbox 标准按钮映射
const XBOX_BUTTONS = [
  { index: 0, name: 'A', color: '#2ecc40' },
  { index: 1, name: 'B', color: '#ff4136' },
  { index: 2, name: 'X', color: '#0074d9' },
  { index: 3, name: 'Y', color: '#ffdc00' },
  { index: 4, name: 'LB', color: '#aaa' },
  { index: 5, name: 'RB', color: '#aaa' },
  { index: 6, name: 'LT', color: '#aaa' },
  { index: 7, name: 'RT', color: '#aaa' },
  { index: 8, name: 'Back', color: '#aaa' },
  { index: 9, name: 'Start', color: '#aaa' },
  { index: 10, name: 'LS', color: '#aaa' },
  { index: 11, name: 'RS', color: '#aaa' },
  { index: 12, name: 'Up', color: '#aaa' },
  { index: 13, name: 'Down', color: '#aaa' },
  { index: 14, name: 'Left', color: '#aaa' },
  { index: 15, name: 'Right', color: '#aaa' },
  { index: 16, name: 'Xbox', color: '#107c10' },
];

interface GamepadState {
  buttons: boolean[];
  axes: number[];
}

const getGamepadState = (): GamepadState | null => {
  const gamepads = navigator.getGamepads();
  const gamepad = gamepads[0];
  if (!gamepad) return null;

  return {
    buttons: Array.from(gamepad.buttons).map(button => button.pressed),
    axes: Array.from(gamepad.axes),
  };
};

// 摇杆组件
interface JoystickProps {
  label: 'L' | 'R';
  x: number;
  y: number;
  pressed: boolean;
}

const Joystick: React.FC<JoystickProps> = ({ label, x, y, pressed }) => {
  const size = 120;
  const center = size / 2;
  const maxOffset = 30;

  // 计算摇杆位置
  const stickX = center + x * maxOffset;
  const stickY = center + y * maxOffset;

  // 计算箭头角度和长度
  const magnitude = Math.sqrt(x * x + y * y);
  const angle = Math.atan2(y, x) * (180 / Math.PI);
  const showArrow = magnitude > 0.15;

  return (
    <div className="joystick-container">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* 外框 */}
        <rect
          x="10"
          y="10"
          width={size - 20}
          height={size - 20}
          rx="8"
          ry="8"
          fill="#2a2a2a"
          stroke="#444"
          strokeWidth="2"
        />

        {/* 十字参考线 */}
        <line x1={center} y1="20" x2={center} y2={size - 20} stroke="#444" strokeWidth="1" />
        <line x1="20" y1={center} x2={size - 20} y2={center} stroke="#444" strokeWidth="1" />

        {/* 方向箭头 */}
        {showArrow && (
          <g transform={`translate(${center}, ${center}) rotate(${angle})`}>
            <line
              x1="0"
              y1="0"
              x2={magnitude * maxOffset}
              y2="0"
              stroke="#00ff00"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <polygon
              points={`${magnitude * maxOffset + 8},0 ${magnitude * maxOffset - 4},-6 ${magnitude * maxOffset - 4},6`}
              fill="#00ff00"
            />
          </g>
        )}

        {/* 摇杆圆形 */}
        <circle
          cx={stickX}
          cy={stickY}
          r="20"
          fill={pressed ? '#ff4136' : '#666'}
          stroke="#888"
          strokeWidth="2"
        />

        {/* L/R 标签 */}
        <text
          x={stickX}
          y={stickY + 5}
          textAnchor="middle"
          fill="white"
          fontSize="14"
          fontWeight="bold"
        >
          {label}
        </text>
      </svg>
      <div className="joystick-values">
        <span>X: {x.toFixed(2)}</span>
        <span>Y: {y.toFixed(2)}</span>
      </div>
    </div>
  );
};


// 按钮组件
interface ButtonProps {
  name: string;
  color: string;
  pressed: boolean;
  isSpecial?: boolean;
}

const GameButton: React.FC<ButtonProps> = ({ name, color, pressed, isSpecial }) => {
  const baseClass = isSpecial ? 'xbox-button special' : 'xbox-button';
  return (
    <div
      className={`${baseClass} ${pressed ? 'active' : ''}`}
      style={{
        '--btn-color': color,
        '--btn-active': pressed ? color : '#333',
      } as React.CSSProperties}
    >
      {name}
    </div>
  );
};

// 十字键组件
interface DPadProps {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

const DPad: React.FC<DPadProps> = ({ up, down, left, right }) => {
  return (
    <div className="dpad">
      <div className={`dpad-btn up ${up ? 'active' : ''}`}>▲</div>
      <div className="dpad-middle">
        <div className={`dpad-btn left ${left ? 'active' : ''}`}>◀</div>
        <div className="dpad-center"></div>
        <div className={`dpad-btn right ${right ? 'active' : ''}`}>▶</div>
      </div>
      <div className={`dpad-btn down ${down ? 'active' : ''}`}>▼</div>
    </div>
  );
};

// 扳机键组件
interface TriggerProps {
  label: string;
  pressed: boolean;
}

const Trigger: React.FC<TriggerProps> = ({ label, pressed }) => {
  return (
    <div className={`trigger ${pressed ? 'active' : ''}`}>
      {label}
    </div>
  );
};

// 主组件
const GamepadDemo: React.FC = () => {
  const [state, setState] = useState<GamepadState | null>(null);

  useEffect(() => {
    const updateGamepad = () => {
      setState(getGamepadState());
    };

    const intervalId = setInterval(updateGamepad, 16); // ~60fps

    const handleConnect = () => updateGamepad();
    window.addEventListener('gamepadconnected', handleConnect);
    window.addEventListener('gamepaddisconnected', handleConnect);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('gamepadconnected', handleConnect);
      window.removeEventListener('gamepaddisconnected', handleConnect);
    };
  }, []);

  if (!state) {
    return (
      <div className="gamepad-container">
        <div className="no-gamepad">
          <h2>🎮 未检测到手柄</h2>
          <p>请连接 Xbox 手柄并按任意键激活</p>
        </div>
      </div>
    );
  }

  const btn = (index: number) => state.buttons[index] || false;

  return (
    <div className="gamepad-container">
      <h1>🎮 Xbox Controller</h1>

      {/* 肩键和扳机 */}
      <div className="shoulder-section">
        <div className="shoulder-group">
          <Trigger label="LT" pressed={btn(6)} />
          <Trigger label="LB" pressed={btn(4)} />
        </div>
        <div className="shoulder-group">
          <Trigger label="RT" pressed={btn(7)} />
          <Trigger label="RB" pressed={btn(5)} />
        </div>
      </div>

      {/* 主体区域 */}
      <div className="main-section">
        {/* 左摇杆 */}
        <div className="stick-area">
          <Joystick
            label="L"
            x={state.axes[0] || 0}
            y={state.axes[1] || 0}
            pressed={btn(10)}
          />
        </div>

        {/* 中间区域 */}
        <div className="center-area">
          {/* 功能键 */}
          <div className="function-buttons">
            <GameButton name="Back" color="#666" pressed={btn(8)} isSpecial />
            <GameButton name="Xbox" color="#107c10" pressed={btn(16)} isSpecial />
            <GameButton name="Start" color="#666" pressed={btn(9)} isSpecial />
          </div>

          {/* 十字键和 ABXY */}
          <div className="control-area">
            <DPad
              up={btn(12)}
              down={btn(13)}
              left={btn(14)}
              right={btn(15)}
            />

            <div className="abxy-buttons">
              <div className="abxy-row">
                <GameButton name="Y" color="#ffdc00" pressed={btn(3)} />
              </div>
              <div className="abxy-row">
                <GameButton name="X" color="#0074d9" pressed={btn(2)} />
                <GameButton name="B" color="#ff4136" pressed={btn(1)} />
              </div>
              <div className="abxy-row">
                <GameButton name="A" color="#2ecc40" pressed={btn(0)} />
              </div>
            </div>
          </div>
        </div>

        {/* 右摇杆 */}
        <div className="stick-area">
          <Joystick
            label="R"
            x={state.axes[2] || 0}
            y={state.axes[3] || 0}
            pressed={btn(11)}
          />
        </div>
      </div>

      {/* 状态信息 */}
      <div className="status-section">
        <div className="button-status">
          {XBOX_BUTTONS.slice(0, 12).map(({ index, name }) => (
            <span key={index} className={btn(index) ? 'active' : ''}>
              {name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GamepadDemo;
