import { defineConfig } from "tsdown";

export default defineConfig([
  {
    entry: ["./src/index.ts"],
    format: ["esm"],
    sourcemap: true,
    clean: true,
    unbundle: true
  },
  {
    entry: ["./src/index.ts"],
    format: ["cjs"],
    sourcemap: true,
    dts: false,
    clean: true,
    unbundle: true,
  },
]);