import { fromBase64 } from "../formats/base64.js";
import { ENGINE_WASM } from "../generated/engine.js";
import { bytesOf, keep } from "./snapshot.js";
import { CELLS, LEVEL_BYTES, WIDTH } from "./constants.js";
/** Size of the bundled WebAssembly module, in bytes. */
export const ENGINE_BYTES = Math.floor((ENGINE_WASM.replace(/=+$/, "").length * 3) / 4);
let compiled = null;
/** One game of Supaplex, in a WebAssembly instance of its own. */
export class Engine {
    api;
    buffer = null;
    views;
    constructor(api) {
        this.api = api;
    }
    /** The bundled module is compiled once, on the first call. */
    static async load() {
        compiled ??= WebAssembly.compile(fromBase64(ENGINE_WASM));
        return Engine.fromModule(await compiled);
    }
    /**
     * For runtimes that cannot compile WebAssembly from bytes, such as
     * Cloudflare Workers: pass `@zeybek/supaplex/engine.wasm`, imported.
     */
    static async fromModule(module) {
        const instance = await WebAssembly.instantiate(module, {});
        return new Engine(instance.exports);
    }
    // Made again whenever the module's memory grows and moves.
    get v() {
        const memory = this.api.memory.buffer;
        if (memory !== this.buffer) {
            this.buffer = memory;
            const bytes = (at) => new Uint8Array(memory, at, CELLS);
            this.views = {
                kinds: bytes(this.api.kinds()),
                looks: bytes(this.api.looks()),
                dirs: bytes(this.api.dirs()),
                progs: bytes(this.api.progs()),
                flags: bytes(this.api.cell_flags()),
                phases: bytes(this.api.phases()),
                timers: new Uint16Array(memory, this.api.timers(), CELLS),
            };
        }
        return this.views;
    }
    /**
     * @param seed - Decides when bugs spark; only its low 16 bits are used.
     * @returns `false` when the level has no Murphy; the old game stays.
     */
    start(level, seed = 1) {
        new Uint8Array(this.api.memory.buffer, this.api.level_buffer(), LEVEL_BYTES).set(level.subarray(0, LEVEL_BYTES));
        return this.api.start(seed >>> 0) === 1;
    }
    /** Plays one tick with the keys from {@link input}; returns its {@link Event} bits. */
    step(key) {
        return this.api.step(key);
    }
    /**
     * One tick per key in a single call, stopping when the game ends. No
     * events. Returns the ticks played.
     */
    run(keys) {
        const size = this.api.keys_len();
        const buffer = new Uint8Array(this.api.memory.buffer, this.api.keys_buffer(), size);
        let played = 0;
        for (let at = 0; at < keys.length; at += size) {
            const chunk = keys.subarray(at, at + size);
            buffer.set(chunk);
            const ticks = this.api.run(chunk.length);
            played += ticks;
            if (ticks < chunk.length)
                break;
        }
        return played;
    }
    /** The whole game now; it can be restored into this engine or another. */
    save() {
        const bytes = new Uint8Array(this.api.memory.buffer, this.api.state(), this.api.state_len()).slice();
        return keep(bytes);
    }
    /** @throws TypeError when `saved` did not come from `save`. */
    restore(saved) {
        const bytes = bytesOf(saved);
        new Uint8Array(this.api.memory.buffer, this.api.state(), bytes.length).set(bytes);
    }
    /**
     * Each cell's {@link Kind}. This and the other per-cell arrays are live
     * views: `slice()` one to keep it.
     */
    get kinds() {
        return this.v.kinds;
    }
    /** Each cell's code in the level file: a {@link Look} for decorations. */
    get looks() {
        return this.v.looks;
    }
    /**
     * A {@link Dir} per cell, except for Snik Snaks and Electrons: theirs is
     * in eighths of a turn, so halve it.
     */
    get dirs() {
        return this.v.dirs;
    }
    /** Ticks into each cell's move, out of {@link STEP}, or {@link SLIDE} when rolling. */
    get progs() {
        return this.v.progs;
    }
    get flags() {
        return this.v.flags;
    }
    /** A {@link Phase} per cell. */
    get phases() {
        return this.v.phases;
    }
    /** Ticks each cell's explosion still burns. */
    get timers() {
        return this.v.timers;
    }
    get tick() {
        return this.api.stat(0);
    }
    /** A {@link Status}. */
    get status() {
        return this.api.stat(1);
    }
    /** Infotrons the exit needs. */
    get needed() {
        return this.api.stat(2);
    }
    /** Infotrons still to collect. */
    get remaining() {
        return this.api.stat(3);
    }
    get redDisks() {
        return this.api.stat(4);
    }
    // These three can change during play, through special ports.
    get gravity() {
        return this.api.stat(5) === 1;
    }
    get frozenZonks() {
        return this.api.stat(6) === 1;
    }
    get frozenEnemies() {
        return this.api.stat(7) === 1;
    }
    /** The red disk Murphy set down, and the ticks before it goes off. */
    get planted() {
        const cell = this.api.stat(13);
        return cell < 0 ? null : { cell, fuse: this.api.stat(14) };
    }
    /** {@link Cause.None} while Murphy lives. */
    get death() {
        return { cause: this.api.stat(15), cell: this.api.stat(16) };
    }
    get murphy() {
        const cell = this.api.stat(8);
        return {
            cell,
            x: cell % WIDTH,
            y: Math.floor(cell / WIDTH),
            dir: this.api.stat(9),
            action: this.api.stat(10),
            tick: this.api.stat(11),
            length: this.api.stat(12),
        };
    }
}
