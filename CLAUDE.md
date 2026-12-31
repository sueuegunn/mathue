# mathue

WebGL / WebGPU 向けの TypeScript 数学ライブラリ。毎フレーム呼ばれる描画ループで GC を起こさないことが存在理由。
何を約束しているかは README.md の Key Features が正。README と実装が食い違ったら、黙って片方に合わせず報告する。

## 守ること

1. **Zero-Allocation**: インスタンスメソッドは呼び出しごとにメモリを確保しない。新しいインスタンスを返してよいのは `clone()` と static のファクトリだけ
   - 途中計算はローカル変数の数値か、static の一時オブジェクトで行う
   - ホットパスで `new`、配列・オブジェクトの生成、`range()`、`elements` の分割代入（イテレーターが作られる）を使わない。`elements` は添字で読む
   - 計算した小数を別のメソッドに引数で渡すと、数値ごとに確保されることがある。計算はメソッドの中に直接書く
   - 判断は推測でなく `npm run check:alloc` の計測で行う。公開用ビルドでだけ起きる確保もある
   - static の一時オブジェクトを使うメソッドから、同じ一時オブジェクトを使う別のメソッドを呼ばない
2. **自分を書き換えて `this` を返す**: 変更系メソッドはチェーンできるようにする。計算できない場合だけ `null` を返す（`invert()`、`divide()`、`setNormalMatrix()`）
3. **引数を書き換えない**: 例外は、結果の書き込み先として渡すものだけ（`crossTo()` の `out`、`decompose()` の 3 つなど）。`a.multiply(a)` のように自分自身を渡されても正しく動くこと
4. **依存ゼロ**: `dependencies` と `peerDependencies` は空のまま。devDependencies は可
5. **規約**: 行列は列優先。角度はラジアン。クォータニオンは `(a, b, c, d)` で `a` が実部（`elements` も同じ順。glTF やシェーダーの `xyzw` は `b, c, d, a`）。投影行列の既定の奥行きは WebGL の -1..1 で、WebGPU の 0..1 は `depthZeroToOne: true`
6. **互換性**: 公開 API の削除・改名・挙動の変更は、先にユーザーに確認する

## メソッドを追加・変更するとき

- 公開するものは TSDoc（英語、`@param` / `@returns` / `@example`）を書き、型やクラスは `src/index.ts` から export する
- `test/<クラス名>.test.ts` に値のテスト（期待値は、テスト対象と別の式か手計算で出す。回転は X・Y・Z 以外の斜めの軸も試す）、`test/methodCases.mjs` に 1 行を追加する（ないとテストが落ちる）
- README の `ts` コードは型チェックされる。1 ブロックだけで動くように import から書く

## 確認

`npm run check` がビルド、テスト、メモリ確保の計測をまとめて行う。完了と報告する前に必ず通す。

- `test/contract.test.ts` が 2 と 3 と 4 を、`scripts/check-allocation.mjs` が 1 を検査する。例外の一覧は作らず、落ちたら実装を直す
- 検査を緩める、しきい値を上げる、テストを消す変更は、先にユーザーに確認する

## リリース

`master` 以外のブランチで `npm run version:minor` などで版を上げ、`CHANGELOG.md` に変更点を書き、`npm run docs` で `docs/` を更新する。`master` にマージしてから、`package.json` と同じ版のタグ（`v` なし、例 `0.2.0`）を push すると npm に公開される。続けて `CHANGELOG.md` のその版の節（見出しは `## 0.2.0` の形）から GitHub のリリースが自動で作られる。
push、マージ、タグ付けは、毎回ユーザーの確認を取ってから行う。公開した版は取り消せない。

`docs/` は `npm run docs` の生成物なので手で編集しない。
