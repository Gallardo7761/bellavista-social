import { registerHooks } from "node:module";

const src = new URL("../src/", import.meta.url).href;

registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? src + specifier.slice(2) : specifier, context),
});
