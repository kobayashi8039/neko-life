# ねこと暮らす / NEKO LIFE

雨の夜のピクセルアートと、実際の時間で生活するロシアンブルーの育成ゲーム。3Dモデルや生成AI APIは使わない。初期版 v0.1 は Canvas 2D で描画し、Three.js は次段階で描画アダプターとして導入する（現時点では未導入）。

## 起動
- ローカル: `python -m http.server 8000` をこのフォルダで実行し http://localhost:8000/ を開く。
- GitHub Pages: Settings → Pages → Deploy from a branch → main / (root) → Save。
- `node --test tests/life.test.mjs` で生命エンジンのテストを実行。

## 構成
- `index.html` / `style.css`: モバイル対応UI
- `src/life.mjs`: 自律神経、欲求、Utility AI、交流、時間遡及計算
- `src/room.mjs`: 低解像度ピクセル描画・呼吸、まばたき、尻尾、雨
- `src/main.mjs`: UI、保存、操作の統合
- `docs/DESIGN.md`: ユーザーが選んだデザインの仕様。原本PNGは初期配布ZIPの docs/design-reference.png に収録、リポジトリへの画像登録は未完了。
- `docs/ROADMAP.md`: 開発計画と受入条件
- `AGENTS.md`: 開発エージェント向けルール

## 制限
初期版のアートはコード描画による仮素材であり、参考画像と同じ品質ではない。雨の夜を固定表示。猫の実際の部屋内移動、スプライト差分、音、PWA、Three.js、IndexedDB は未実装。localStorage のみ。端末間同期なし。7日を上限に15分刻みで生活を再計算し、未起動中の処理は行わない。数値はゲーム用の仮モデルで獣医学モデルではない。猫の死亡ペナルティなし。
GitHub Pages公開開始
