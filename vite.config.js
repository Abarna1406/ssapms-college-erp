import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
export default defineConfig({
    base: process.env.VITE_BASE_PATH || "/",
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    server: {
        port: 5173,
        open: true,
        proxy: {
            "/eval-api": {
                target: "http://localhost:5000",
                changeOrigin: true,
                rewrite: function (p) { return p.replace(/^\/eval-api/, "/api"); },
            },
        },
    },
});
