# Spatial Forge

一个适合部署到 GitHub Pages 的三维互动训练应用，使用 React、TypeScript、Vite、Three.js、React Three Fiber 和 Drei 构建。

Live site: <https://wannaqueen66-create.github.io/spatial-forge/>

## 功能

- 空间拼装实验室：通过体素网格、投影提示和 3D 旋转训练心智旋转与空间组合。
- 星际导航谜题：通过 X/Y/Z 三维移动指令训练坐标理解、障碍规避和路径规划。
- 建筑透视工坊：通过视角切换和投影卡片训练俯视、正视、侧视判断。
- 共 15 个关卡，支持提示、重试、计分、星级、最高分和本地进度保存。
- 使用 hash 路由和 `base: './'`，适配 GitHub Pages 项目页部署。

## 本地开发

```bash
npm install
npm run dev
```

## 验证

```bash
npm run lint
npm run build
npm run preview
```

## GitHub Pages 部署

仓库已包含 `.github/workflows/deploy.yml`。推送到 `main` 后，在 GitHub 仓库设置中把 Pages 来源选择为 `GitHub Actions`，之后每次 push 都会自动构建并发布 `dist`。

## License

This project is licensed under the PolyForm Noncommercial License 1.0.0. Commercial use is not permitted without separate written permission.
