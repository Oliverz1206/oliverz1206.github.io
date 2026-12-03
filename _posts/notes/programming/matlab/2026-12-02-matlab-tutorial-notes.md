---
title: MATLAB Basics | MATLAB 计算与绘图
date: 2026-12-01 00:01:00 +0800
note_order: 10
slug: matlab-tutorial
categories: [Notes, "Programming", "MATLAB"]
tags: [notes, eeee1037, engineering-mathematics, MATLAB, visualization, calculus]
description: 从数组索引、矩阵运算和复数入手，用 MATLAB 绘制信号与曲面，求解方程并检查闭区间的极值。
math: true
---

这篇笔记整理自我在 UNNC 二年级修读的 **EEEE1037 Engineering Mathematics** 课程中的 MATLAB 部分，从数组运算和绘图练到解方程与求极值。界面、数据导入和实时脚本见 [MATLAB 入门 1]({% link _posts/notes/programming/matlab/2021-06-30-MatlabTraining1.md %})。信号和微积分的推导见[信号、微积分与傅里叶级数]({% link _posts/notes/mathematics/algebra-calculus-transforms/2026-12-01-signals-and-systems.md %})，复数和频率响应的推导见[网络分析与无源滤波器]({% link _posts/notes/circuits-electronics/circuit-analysis/2026-12-01-network-analysis-and-filters.md %})。

## 1. 数值、数组与脚本

### 从命令行开始

可在 Command Window 里逐条试算，再把用到的步骤保存成 `.m` 脚本。赋值用 `=`，比较相等用 `==`，行尾分号抑制结果显示。变量名以字母开头，区分大小写。未指定输出变量的求值结果通常保存在 `ans`，下一次这样的求值会覆盖它。用 `whos` 检查工作区变量的尺寸和类型，用 `help plot` 查看命令语法。

试算 `2 + 2/2` 得到 3，而 `(2 + 2)/2` 得到 2。`format long` 和 `format short` 只改变显示的位数，计算精度取决于数据类型。浮点运算会有舍入误差，例如 `cos(pi/2)` 可能显示为 `6.1232e-17`，即约 $$6.12\times 10^{-17}$$。在本例的量级下，可以用 `abs(cos(pi/2)) < 1e-12` 判断结果接近零。

```matlab
sqrt(107)
10^(1/5)
cos(pi/10)^2
asin(-0.8)           % result in radians
factorial(9)         % 362880
cosh(2)^2 * (1 - tanh(2)^2)   % approximately 1
log(3)               % natural logarithm
log10(13)            % base-10 logarithm
log(-4)              % principal value: log(4) + 1i*pi
```

三角函数默认用弧度，角度制可用 `sind`、`cosd`。做复数练习时，用 `1i` 明确表示虚数单位。向量和矩阵里若曾用 `i` 作下标，这种写法仍能正确计算。

```matlab
z = 1 + 1i;
w = 3 + 4*1i;
abs(z)               % sqrt(2)
angle(z)             % pi/4 rad
z/w                  % 0.28 - 0.04i
z^16                 % 256
real(z*w)            % -1
imag(z^2)            % 2
conj(w^2)            % -7 - 24i
```

### 创建数组与读取子矩阵

`start:step:stop` 按步长取点，`linspace(a,b,n)` 给出包含两端的 $$n$$ 个等距点（$$n\ge2$$）。方括号中空格或逗号分隔列，分号分隔行。下标从 1 开始，单独的冒号取该维上的全部元素，`end` 表示对应维度的最后一个下标。

```matlab
C = [1:4; 2:2:8; -3:-1:-6];
C(1:2, 2:3)          % [2 3; 4 6]
C(:, end)            % [4; 8; -6]
C.'                  % ordinary transpose, including for complex arrays

d1 = [1 3 4 -3 1 1 5 6 8 7];
d1(end-4:end)        % [1 5 6 8 7]
d2 = [1 3 4 -3];
d2(2:4)             % [3 4 -3]

B1 = zeros(5);
B2 = 6*eye(5);
B3 = -6*(ones(5) - eye(5));
B1 - B3              % diagonal: 0, off-diagonal: 6
B1 + B3              % diagonal: 0, off-diagonal: -6
```

矩阵乘法 `A*B` 的内维必须相等。逐元素运算 `A.*B`、`A./B`、`A.^2` 用于逐点求值。两个数组逐元素运算时，先检查它们的形状。例如，行向量和列向量可能通过隐式扩展得到一个矩阵。对复数矩阵，`A'` 会转置并取共轭。参见 [MathWorks 的数组与矩阵运算说明](https://www.mathworks.com/help/matlab/matlab_prog/array-vs-matrix-operations.html)。

```matlab
A1 = [1 -3 0; 0 2 -1; 1 0 2];
A2 = [3 1 0; 0 -1 2];
A3 = [-2 1; 0 -1; 1 2];
A2 * A3              % [-6 2; 2 5], size 2-by-2

a = [1 0 3];
b = [2 3 7];
a .* b               % [2 0 21]
a * b.'              % 23
```

### 脚本、函数与流程控制

脚本可以把一组计算和绘图命令按顺序运行。在命令窗口中运行脚本时，变量留在基础工作区。函数有自己的工作区，通过参数和返回值传递数据。例如把只含 `disp('Hello World!')` 的函数保存为 `helloworld.m`，在当前文件夹或 MATLAB 搜索路径中放好该文件，再在命令窗口输入 `helloworld`，会显示 `Hello World!`。

```matlab
function helloworld
    disp('Hello World!')
end
```

需要参数和返回值时，可以把下面的 RL 低通频率响应保存为 `rlLowpass.m`。第一个输入可传入一组角频率。

```matlab
function H = rlLowpass(omega, R, L)
    % omega is in rad/s. R and L are positive scalars.
    H = 1 ./ (1 + 1i*omega*L/R);
end
```

调用 `rlLowpass([0 1000], 100, 0.1)`，应得到 `[1, 0.5 - 0.5i]`。

循环次数已知时，用 `for` 遍历下标，写入数组前可用 `zeros` 分配尺寸。停止条件取决于当前计算结果时，用 `while` 并在循环内更新条件依赖的变量。

```matlab
squares = zeros(1, 4);
for k = 1:numel(squares)
    squares(k) = k^2;
end
disp(squares)         % [1 4 9 16]

residual = 1;
tolerance = 0.01;
steps = 0;
while residual > tolerance
    residual = residual / 2;
    steps = steps + 1;
end
disp(steps)           % 7
```

`if`、`elseif`、`else` 按顺序检查条件，执行第一个满足条件的分支。`&&` 和 `||` 用于标量条件，`&`、`|` 和 `~` 可对逻辑数组逐元素运算。比较不等用 `~=`。

```matlab
k = 10;
if k < 0
    disp('Negative')
elseif k == 10 || k >= 20
    disp('Equal to 10 or at least 20')
else
    disp('Other value')
end

data = [-2 0 3 5];
data(data >= 0 & data < 5)    % [0 3]
```

## 2. 绘图

### 从数据点到函数曲线

`plot(x,y)` 将等长向量里的坐标逐对连线。Part II 先用已知数据作图，`'-.r+'` 指定红色点划线，并给每个数据点加上 `+` 标记。

```matlab
x = [1 2 3 5 7 7.5 8 10];
y = [2 6.5 7 7 5.5 4 6 8];

figure
plot(x, y, '-.r+')
xlabel('x')
ylabel('y')
grid on
```

有函数表达式时，可以自行取样，或用 `fplot` 在给定区间里选点。以下是 Part II 的两个例子。第一个例子中，可以把采样步长从 `0.01` 改成 `0.3`，观察同一个振荡函数在采样点变少后如何失去平滑的形状。第二个例子将匿名函数 `@(x) ...` 交给 `fplot`，用 `.^` 处理它传入的向量。参见 [MathWorks 的 fplot 说明](https://www.mathworks.com/help/matlab/ref/fplot.html)。

```matlab
x = -2:0.01:4;
y = 3.5.^(-0.5*x) .* cos(6*x);
figure
plot(x, y)

figure
fplot(@(x) x.^2 + 4*sin(2*x) - 1, [-3 3])
```

### 在同一个坐标轴上比较曲线

`hold on` 保留已有曲线，`hold off` 恢复后续绘图替换当前坐标轴内容的默认行为。给曲线设置 `DisplayName` 后，`legend` 会用它作标签。`axis([xmin xmax ymin ymax])` 同时设置横纵轴的显示范围。

```matlab
x = linspace(0, 2*pi, 401);

figure
plot(x, sin(x), '--r', 'DisplayName', 'sin(x)')
hold on
plot(x, cos(x), 'b', 'DisplayName', 'cos(x)')
hold off
title('Sine and cosine')
xlabel('x (rad)')
ylabel('Amplitude')
axis([0 2*pi -1.1 1.1])
legend('Location', 'best')
grid on
```

### 用子图分别显示三个函数

要在一张 Figure 里把几条曲线分开画，用子图。`subplot(3,1,k)` 选中三行一列布局的第 $$k$$ 个坐标轴。

```matlab
x = linspace(0, 2*pi, 401);
curves = [sin(x); cos(x); sin(x).*cos(x)];
labels = {'sin(x)', 'cos(x)', 'sin(x) cos(x)'};

figure
for k = 1:3
    subplot(3, 1, k)
    plot(x, curves(k, :))
    ylabel(labels{k})
    xlim([0 2*pi])
    grid on
end
xlabel('x (rad)')
```

### 从波形读出正弦参数

判断 $$v(t)=10\cos(2\pi\cdot100t+\pi/6)$$ 对应哪条波形时，逐个读参数：振幅 10 V；频率 100 Hz，所以 30 ms 内正好三个周期；初值 $$10\cos(\pi/6)\approx8.66$$ V；导数 $$-10\cdot2\pi\cdot100\sin(\pi/6)<0$$，起始斜率为负。相位取 $$-\pi/6$$ 时初值相同但斜率为正，所以只看初值不足以确定相位的符号。下面把振幅、频率、相位不同的四条曲线画在一起比较。

```matlab
t = 0:1e-4:0.03;
amplitudes = [10 10 10 15];       % V
frequencies = [100 50 100 100];   % Hz
phases = [1 1 -1 1] * pi/6;      % rad
verticalLimits = [10 10 10 20];  % V
panelLabels = 'ABCD';

figure
for k = 1:4
    v = amplitudes(k) * cos(2*pi*frequencies(k)*t + phases(k));
    subplot(2, 2, k)
    plot(t, v)
    title(panelLabels(k))
    xlabel('Time (s)')
    ylabel('Voltage (V)')
    axis([0 0.03 -verticalLimits(k) verticalLimits(k)])
end
```

### 用坐标网格计算曲面

画曲面要从坐标网格开始。`meshgrid` 将两个坐标向量变成同尺寸的坐标矩阵。每一对 `X(r,c)`、`Y(r,c)` 确定一个采样点，再用逐元素运算算出高度 `Z(r,c)`。参见 [MathWorks 的 meshgrid 说明](https://www.mathworks.com/help/matlab/ref/meshgrid.html)。

```matlab
[X, Y] = meshgrid(-3:0.2:3, -3:0.2:3);
Z = X .* exp(-X.^2 - Y.^2);

figure
surf(X, Y, Z)
xlabel('x')
ylabel('y')
zlabel('z')
```

第二道曲面题要求 $$-1<x<1$$、$$-1<y<1$$，因此去掉坐标向量的端点。`mesh` 用网格线呈现表面，`surfc` 绘制填色曲面，并在下方投影等高线，便于从底面看哪里具有相同的高度。参见 [MathWorks 的 surfc 说明](https://www.mathworks.com/help/matlab/ref/surfc.html)。

```matlab
points = linspace(-1, 1, 41);
points = points(2:end-1);
[X, Y] = meshgrid(points, points);
XY = X .* Y;
Z = XY + sin(10*XY);

figure
subplot(1, 2, 1)
mesh(X, Y, Z)
title('Mesh')
subplot(1, 2, 2)
surfc(X, Y, Z)
title('Surface and contours')
```

## 3. 解方程、求导与判定极值

数值线性方程组可直接用反斜杠，例如 `[5 9; 3 -6] \ [5; 4]`。需要保留分数、符号参数或解析导数时，可用 Symbolic Math Toolbox。先声明变量，再显式指定未知量或求导变量。下面的方程组应得到 $$x=22/19$$、$$y=-5/57$$。参见 [MathWorks 的 solve 说明](https://www.mathworks.com/help/symbolic/sym.solve.html)和 [符号 diff 说明](https://www.mathworks.com/help/symbolic/sym.diff.html)。

```matlab
syms x y
solution = solve([5*x + 9*y == 5, 3*x - 6*y == 4], [x y]);
solution.x
solution.y

f = x*exp(-3*x);
firstDerivative = diff(f, x)
secondDerivative = diff(f, x, 2)
```

如果手头只有采样数据 `y`，数值数组上的 `diff(y)` 给出相邻采样值的差。可用 `diff(y)./diff(t)` 估计各采样区间的平均斜率。对采样数据积分可用 `trapz(t,y)`，其中 `t` 给出实际的采样位置。

### 在闭区间内比较端点和驻点

以 $$f(x)=2x^3+3x^2-12x+17$$ 在 $$[-2,2]$$ 上为例。先解 $$f'(x)=0$$，再将区间内部的驻点和两个端点合并成候选点。若处理分段函数，还要检查区间内不可导的点。

```matlab
syms x real
f = 2*x^3 + 3*x^2 - 12*x + 17;
left = -2;
right = 2;

stationary = double(solve(diff(f, x) == 0, x));
inside = stationary(stationary > left & stationary < right);
candidates = [left; inside(:); right];
values = double(subs(f, x, candidates));

[minValue, minIndex] = min(values);
[maxValue, maxIndex] = max(values);
[candidates(minIndex), minValue]       % [1 10]
[candidates(maxIndex), maxValue]       % [-2 37]
```

这题求得驻点 $$-2$$ 和 $$1$$，其中 $$-2$$ 已是端点。比较 $$f(-2)=37$$、$$f(1)=10$$、$$f(2)=21$$ 后，得到闭区间上的最小值 10 和最大值 37。
